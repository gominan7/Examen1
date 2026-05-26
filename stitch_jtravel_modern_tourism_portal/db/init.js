/**
 * Database Initialization Script
 * Creates the relational schema and seeds data for JTravel Tourism System
 * Based on the Analysis Document schema:
 * - Catalog Tables: Vehiculos, Asientos_Vehiculo, Rutas
 * - Operation Tables: Viajes, Estado_Asientos_Viaje
 * - Sales Tables: Pasajeros, Boletos
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'jtravel.db');

function initializeDatabase() {
    const db = new Database(DB_PATH);

    // Enable WAL mode for better concurrent reads
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // ==========================================
    // CATALOG TABLES
    // ==========================================

    // Vehiculos - Medios de transporte
    db.exec(`
        CREATE TABLE IF NOT EXISTS Vehiculos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            tipo TEXT NOT NULL,
            capacidad INTEGER NOT NULL,
            filas INTEGER NOT NULL,
            columnas INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Asientos_Vehiculo - Plantilla física de asientos por vehículo
    db.exec(`
        CREATE TABLE IF NOT EXISTS Asientos_Vehiculo (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vehiculo_id INTEGER NOT NULL,
            numero INTEGER NOT NULL,
            fila INTEGER NOT NULL,
            columna INTEGER NOT NULL,
            tipo TEXT DEFAULT 'normal',
            FOREIGN KEY (vehiculo_id) REFERENCES Vehiculos(id),
            UNIQUE(vehiculo_id, numero)
        )
    `);

    // Rutas - Trayectos generales
    db.exec(`
        CREATE TABLE IF NOT EXISTS Rutas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            origen TEXT NOT NULL,
            destino TEXT NOT NULL,
            duracion_minutos INTEGER NOT NULL,
            distancia_km REAL,
            terminal_origen TEXT,
            terminal_destino TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // ==========================================
    // OPERATION TABLES
    // ==========================================

    // Viajes - Une ruta y vehículo con horarios y precios
    db.exec(`
        CREATE TABLE IF NOT EXISTS Viajes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ruta_id INTEGER NOT NULL,
            vehiculo_id INTEGER NOT NULL,
            fecha DATE NOT NULL,
            hora_salida TIME NOT NULL,
            hora_llegada TIME NOT NULL,
            precio REAL NOT NULL,
            tipo_servicio TEXT DEFAULT 'Directo',
            es_recomendado INTEGER DEFAULT 0,
            activo INTEGER DEFAULT 1,
            FOREIGN KEY (ruta_id) REFERENCES Rutas(id),
            FOREIGN KEY (vehiculo_id) REFERENCES Vehiculos(id)
        )
    `);

    // Estado_Asientos_Viaje - Controla bloqueo y estado de cada asiento por viaje
    db.exec(`
        CREATE TABLE IF NOT EXISTS Estado_Asientos_Viaje (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            viaje_id INTEGER NOT NULL,
            asiento_vehiculo_id INTEGER NOT NULL,
            numero_asiento INTEGER NOT NULL,
            estado TEXT DEFAULT 'disponible' CHECK(estado IN ('disponible', 'bloqueado', 'ocupado')),
            bloqueado_hasta DATETIME,
            bloqueado_session TEXT,
            FOREIGN KEY (viaje_id) REFERENCES Viajes(id),
            FOREIGN KEY (asiento_vehiculo_id) REFERENCES Asientos_Vehiculo(id),
            UNIQUE(viaje_id, asiento_vehiculo_id)
        )
    `);

    // ==========================================
    // SALES TABLES
    // ==========================================

    // Pasajeros - Información del cliente
    db.exec(`
        CREATE TABLE IF NOT EXISTS Pasajeros (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre_completo TEXT NOT NULL,
            documento_identidad TEXT NOT NULL,
            correo TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Boletos - Registra la transacción final
    db.exec(`
        CREATE TABLE IF NOT EXISTS Boletos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo TEXT NOT NULL UNIQUE,
            viaje_id INTEGER NOT NULL,
            pasajero_id INTEGER NOT NULL,
            asientos TEXT NOT NULL,
            metodo_pago TEXT NOT NULL,
            subtotal REAL NOT NULL,
            impuestos REAL NOT NULL,
            total REAL NOT NULL,
            estado TEXT DEFAULT 'confirmado',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (viaje_id) REFERENCES Viajes(id),
            FOREIGN KEY (pasajero_id) REFERENCES Pasajeros(id)
        )
    `);

    // ==========================================
    // SEED DATA
    // ==========================================

    // Check if data already exists
    const count = db.prepare('SELECT COUNT(*) as c FROM Vehiculos').get();
    if (count.c > 0) {
        console.log('Database already seeded. Skipping seed.');
        db.close();
        return;
    }

    console.log('Seeding database...');

    // Insert Vehicles
    const insertVehiculo = db.prepare(`
        INSERT INTO Vehiculos (nombre, tipo, capacidad, filas, columnas)
        VALUES (?, ?, ?, ?, ?)
    `);

    const vehiculos = [
        { nombre: 'Bus Ejecutivo Premium', tipo: 'Bus Ejecutivo', capacidad: 32, filas: 8, columnas: 4 },
        { nombre: 'Bus Dos Pisos Comfort', tipo: 'Bus Dos Pisos', capacidad: 40, filas: 10, columnas: 4 },
        { nombre: 'Minibus VIP', tipo: 'Minibus VIP', capacidad: 20, filas: 5, columnas: 4 },
    ];

    const vehiculoIds = [];
    for (const v of vehiculos) {
        const result = insertVehiculo.run(v.nombre, v.tipo, v.capacidad, v.filas, v.columnas);
        vehiculoIds.push(result.lastInsertRowid);
    }

    // Insert Seats for each vehicle
    const insertAsiento = db.prepare(`
        INSERT INTO Asientos_Vehiculo (vehiculo_id, numero, fila, columna, tipo)
        VALUES (?, ?, ?, ?, ?)
    `);

    for (const vId of vehiculoIds) {
        const vehiculo = db.prepare('SELECT * FROM Vehiculos WHERE id = ?').get(vId);
        let seatNum = 1;
        for (let fila = 1; fila <= vehiculo.filas; fila++) {
            for (let col = 1; col <= vehiculo.columnas; col++) {
                insertAsiento.run(vId, seatNum, fila, col, 'normal');
                seatNum++;
            }
        }
    }

    // Insert Routes
    const insertRuta = db.prepare(`
        INSERT INTO Rutas (origen, destino, duracion_minutos, distancia_km, terminal_origen, terminal_destino)
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    const rutas = [
        { origen: 'Madrid, ES', destino: 'Barcelona, ES', duracion: 435, dist: 620, t_orig: 'Est. Sur Madrid', t_dest: 'Barcelona Sants' },
        { origen: 'Madrid, ES', destino: 'Barcelona, ES', duracion: 410, dist: 620, t_orig: 'Est. Sur Madrid', t_dest: 'Barcelona Nord' },
        { origen: 'Madrid, ES', destino: 'Barcelona, ES', duracion: 450, dist: 635, t_orig: 'Avda. de América', t_dest: 'Barcelona Nord' },
        { origen: 'Barcelona, ES', destino: 'Madrid, ES', duracion: 430, dist: 620, t_orig: 'Barcelona Sants', t_dest: 'Est. Sur Madrid' },
        { origen: 'Buenos Aires, AR', destino: 'Ciudad de México, MX', duracion: 600, dist: 7400, t_orig: 'Terminal Retiro', t_dest: 'Terminal Norte' },
        { origen: 'Madrid, ES', destino: 'Tokio, JP', duracion: 780, dist: 10500, t_orig: 'Est. Sur Madrid', t_dest: 'Tokyo Station' },
        { origen: 'Madrid, ES', destino: 'París, FR', duracion: 390, dist: 1050, t_orig: 'Est. Sur Madrid', t_dest: 'Gare du Nord' },
        { origen: 'Madrid, ES', destino: 'Nueva York, US', duracion: 520, dist: 5770, t_orig: 'Est. Sur Madrid', t_dest: 'Port Authority' },
        { origen: 'Madrid, ES', destino: 'Roma, IT', duracion: 420, dist: 1365, t_orig: 'Est. Sur Madrid', t_dest: 'Roma Termini' },
        { origen: 'Barcelona, ES', destino: 'París, FR', duracion: 360, dist: 830, t_orig: 'Barcelona Sants', t_dest: 'Gare du Nord' },
        { origen: 'Ciudad de México, MX', destino: 'Buenos Aires, AR', duracion: 600, dist: 7400, t_orig: 'Terminal Norte', t_dest: 'Terminal Retiro' },
    ];

    const rutaIds = [];
    for (const r of rutas) {
        const result = insertRuta.run(r.origen, r.destino, r.duracion, r.dist, r.t_orig, r.t_dest);
        rutaIds.push(result.lastInsertRowid);
    }

    // Insert Trips (Viajes) - multiple trips per route on different dates
    const insertViaje = db.prepare(`
        INSERT INTO Viajes (ruta_id, vehiculo_id, fecha, hora_salida, hora_llegada, precio, tipo_servicio, es_recomendado)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Generate trips for the next 30 days
    const today = new Date();
    const trips = [];

    // Madrid -> Barcelona routes (ruta 1, 2, 3) on various dates
    for (let dayOffset = 0; dayOffset <= 30; dayOffset++) {
        const date = new Date(today);
        date.setDate(date.getDate() + dayOffset);
        const dateStr = date.toISOString().split('T')[0];

        // Route 1: Madrid Est. Sur -> Barcelona Sants (Multiple trips per day)
        trips.push({ ruta: 1, vehiculo: 2, fecha: dateStr, salida: '08:30', llegada: '15:45', precio: 35.50, tipo: 'Directo', recomendado: 0 });
        trips.push({ ruta: 1, vehiculo: 1, fecha: dateStr, salida: '10:00', llegada: '16:50', precio: 48.90, tipo: 'Express', recomendado: 1 });
        trips.push({ ruta: 1, vehiculo: 2, fecha: dateStr, salida: '14:00', llegada: '21:30', precio: 32.00, tipo: 'Directo', recomendado: 0 });
        trips.push({ ruta: 1, vehiculo: 3, fecha: dateStr, salida: '18:00', llegada: '01:00', precio: 55.00, tipo: 'Nocturno VIP', recomendado: 0 });

        // Route 3: Madrid Avda. América -> Barcelona Nord
        trips.push({ ruta: 3, vehiculo: 2, fecha: dateStr, salida: '12:15', llegada: '19:45', precio: 29.00, tipo: '1 Parada', recomendado: 0 });
        trips.push({ ruta: 3, vehiculo: 1, fecha: dateStr, salida: '16:30', llegada: '23:30', precio: 42.00, tipo: 'Directo', recomendado: 0 });

        // Barcelona -> Madrid (route 4)
        trips.push({ ruta: 4, vehiculo: 1, fecha: dateStr, salida: '09:00', llegada: '16:10', precio: 38.00, tipo: 'Express', recomendado: 1 });
        trips.push({ ruta: 4, vehiculo: 2, fecha: dateStr, salida: '13:00', llegada: '20:15', precio: 33.00, tipo: 'Directo', recomendado: 0 });

        // Other routes (less frequent)
        if (dayOffset % 3 === 0) {
            trips.push({ ruta: 5, vehiculo: 1, fecha: dateStr, salida: '07:00', llegada: '17:00', precio: 120.00, tipo: 'Directo', recomendado: 0 });
            trips.push({ ruta: 7, vehiculo: 1, fecha: dateStr, salida: '08:00', llegada: '14:30', precio: 65.00, tipo: 'Express', recomendado: 1 });
            trips.push({ ruta: 9, vehiculo: 2, fecha: dateStr, salida: '09:30', llegada: '16:30', precio: 58.00, tipo: 'Directo', recomendado: 0 });
            trips.push({ ruta: 10, vehiculo: 3, fecha: dateStr, salida: '11:00', llegada: '17:00', precio: 52.00, tipo: 'Express', recomendado: 0 });
        }
    }

    const insertTrips = db.transaction(() => {
        for (const t of trips) {
            insertViaje.run(t.ruta, t.vehiculo, t.fecha, t.salida, t.llegada, t.precio, t.tipo, t.recomendado);
        }
    });
    insertTrips();

    // Initialize seat states for all trips
    const allTrips = db.prepare('SELECT id, vehiculo_id FROM Viajes').all();
    const insertEstado = db.prepare(`
        INSERT INTO Estado_Asientos_Viaje (viaje_id, asiento_vehiculo_id, numero_asiento, estado)
        VALUES (?, ?, ?, ?)
    `);

    const initSeatStates = db.transaction(() => {
        for (const trip of allTrips) {
            const asientos = db.prepare('SELECT id, numero FROM Asientos_Vehiculo WHERE vehiculo_id = ?').all(trip.vehiculo_id);
            for (const asiento of asientos) {
                // Randomly mark some seats as occupied (simulate existing sales)
                const estado = Math.random() < 0.2 ? 'ocupado' : 'disponible';
                insertEstado.run(trip.id, asiento.id, asiento.numero, estado);
            }
        }
    });
    initSeatStates();

    console.log(`Database seeded successfully!`);
    console.log(`- ${vehiculos.length} vehicles`);
    console.log(`- ${rutas.length} routes`);
    console.log(`- ${trips.length} trips`);

    db.close();
}

initializeDatabase();
module.exports = { DB_PATH };
