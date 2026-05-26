const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ruta a la base de datos compartida
const DB_PATH = 'C:/IS-400/Prueba de Calidad de SW/LABORATORIO_SW/stitch_jtravel_modern_tourism_portal (1)/stitch_jtravel_modern_tourism_portal/db/jtravel.db';
const JWT_SECRET = 'super-secret-admin-key-jtravel';

function getDb() {
    const db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    return db;
}

// Middleware de autenticación
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.status(401).json({ error: 'Acceso denegado' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Token inválido' });
        req.user = user;
        next();
    });
}

// ==========================================
// SEGURIDAD Y ENRUTAMIENTO (Login)
// ==========================================

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const db = getDb();
    try {
        const user = db.prepare('SELECT * FROM Usuarios_Admin WHERE username = ?').get(username);
        if (!user) {
            return res.status(401).json({ error: 'Usuario no encontrado' });
        }

        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Contraseña incorrecta' });
        }

        const token = jwt.sign({ id: user.id, username: user.username, rol: user.rol, nombre: user.nombre }, JWT_SECRET, { expiresIn: '8h' });
        res.json({ success: true, token, user: { nombre: user.nombre, rol: user.rol } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        db.close();
    }
});

// ==========================================
// LÓGICA DE NEGOCIO DEL DASHBOARD
// ==========================================

app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
    const db = getDb();
    try {
        const today = new Date().toISOString().split('T')[0];

        // Ventas del Día
        const ventasResult = db.prepare(`SELECT SUM(total) as total_ventas FROM Boletos WHERE date(created_at) = ?`).get(today);
        const ventasDia = ventasResult.total_ventas || 0;

        // Boletos Emitidos
        const boletosResult = db.prepare(`SELECT COUNT(*) as total_boletos FROM Boletos WHERE date(created_at) = ?`).get(today);
        const boletosEmitidos = boletosResult.total_boletos || 0;

        // Asientos Disponibles Hoy (para viajes de hoy)
        const asientosResult = db.prepare(`
            SELECT COUNT(*) as disponibles
            FROM Estado_Asientos_Viaje eav
            JOIN Viajes v ON eav.viaje_id = v.id
            WHERE v.fecha = ? AND eav.estado = 'disponible'
        `).get(today);
        const asientosDisponibles = asientosResult.disponibles || 0;

        // Monitor en Vivo (últimas 10 compras)
        const ultimasCompras = db.prepare(`
            SELECT 
                b.codigo as id_boleto,
                p.nombre_completo as cliente,
                r.origen,
                r.destino,
                v.hora_salida as hora,
                b.estado
            FROM Boletos b
            JOIN Pasajeros p ON b.pasajero_id = p.id
            JOIN Viajes v ON b.viaje_id = v.id
            JOIN Rutas r ON v.ruta_id = r.id
            ORDER BY b.created_at DESC
            LIMIT 10
        `).all();

        res.json({
            ventasDia,
            boletosEmitidos,
            asientosDisponibles,
            monitorVivo: ultimasCompras
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        db.close();
    }
});

// ==========================================
// LÓGICA DEL PUNTO DE VENTA (POS)
// ==========================================

app.get('/api/pos/viajes', authenticateToken, (req, res) => {
    const db = getDb();
    try {
        const { origen, destino, fecha } = req.query;
        let query = `
            SELECT 
                v.id, v.fecha, v.hora_salida, v.precio, v.tipo_servicio,
                r.origen, r.destino,
                veh.nombre as empresa,
                (SELECT COUNT(*) FROM Estado_Asientos_Viaje eav WHERE eav.viaje_id = v.id AND eav.estado = 'disponible') as asientos_libres
            FROM Viajes v
            JOIN Rutas r ON v.ruta_id = r.id
            JOIN Vehiculos veh ON v.vehiculo_id = veh.id
            WHERE v.activo = 1
        `;
        const params = [];
        if (origen) { query += ' AND r.origen LIKE ?'; params.push('%' + origen + '%'); }
        if (destino) { query += ' AND r.destino LIKE ?'; params.push('%' + destino + '%'); }
        if (fecha) { query += ' AND v.fecha = ?'; params.push(fecha); }
        query += ' ORDER BY v.fecha, v.hora_salida ASC LIMIT 20';

        const viajes = db.prepare(query).all(...params);
        res.json(viajes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        db.close();
    }
});

app.post('/api/pos/venta', authenticateToken, (req, res) => {
    const db = getDb();
    try {
        const { viaje_id, pasajero, pago } = req.body;

        if (!viaje_id || !pasajero.nombre || !pasajero.documento || !pago.metodo) {
            return res.status(400).json({ error: 'Datos incompletos' });
        }

        const processSale = db.transaction(() => {
            // Find 1 available seat
            const seat = db.prepare(`SELECT numero_asiento FROM Estado_Asientos_Viaje WHERE viaje_id = ? AND estado = 'disponible' LIMIT 1`).get(viaje_id);
            if (!seat) {
                throw new Error('No hay asientos disponibles en este viaje');
            }

            const viaje = db.prepare(`SELECT precio FROM Viajes WHERE id = ?`).get(viaje_id);
            const subtotal = viaje.precio;
            const impuestos = Math.round(subtotal * 0.07 * 100) / 100;
            const total = subtotal + impuestos;

            const pasajeroResult = db.prepare(`INSERT INTO Pasajeros (nombre_completo, documento_identidad, correo) VALUES (?, ?, ?)`).run(pasajero.nombre, pasajero.documento, pasajero.correo || 'presencial@agencia.com');

            const ticketCode = 'POS-' + crypto.randomBytes(4).toString('hex').toUpperCase();

            db.prepare(`INSERT INTO Boletos (codigo, viaje_id, pasajero_id, asientos, metodo_pago, subtotal, impuestos, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
                ticketCode, viaje_id, pasajeroResult.lastInsertRowid, JSON.stringify([seat.numero_asiento]), pago.metodo, subtotal, impuestos, total
            );

            db.prepare(`UPDATE Estado_Asientos_Viaje SET estado = 'ocupado' WHERE viaje_id = ? AND numero_asiento = ?`).run(viaje_id, seat.numero_asiento);

            return { ticketCode, total, asiento: seat.numero_asiento };
        });

        const result = processSale();
        res.json({ success: true, ...result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    } finally {
        db.close();
    }
});

// ==========================================
// GESTIÓN DE CATÁLOGO (CRUD Rutas y Viajes)
// ==========================================

app.get('/api/rutas_viajes', authenticateToken, (req, res) => {
    const db = getDb();
    try {
        const query = req.query.q;
        let sql = `
            SELECT v.id, v.fecha, v.hora_salida, v.precio, r.origen, r.destino, veh.nombre as vehiculo
            FROM Viajes v
            JOIN Rutas r ON v.ruta_id = r.id
            JOIN Vehiculos veh ON v.vehiculo_id = veh.id
            WHERE v.activo = 1
        `;
        let params = [];
        if (query) {
            sql += ` AND (r.origen LIKE ? OR r.destino LIKE ? OR veh.nombre LIKE ?)`;
            params = [`%${query}%`, `%${query}%`, `%${query}%`];
        }
        sql += ` ORDER BY v.fecha DESC, v.hora_salida DESC LIMIT 50`;
        const viajes = db.prepare(sql).all(...params);
        res.json(viajes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        db.close();
    }
});

app.post('/api/rutas_viajes', authenticateToken, (req, res) => {
    const db = getDb();
    try {
        const { origen, destino, fecha, hora_salida, precio } = req.body;

        const createTrip = db.transaction(() => {
            // Find or create ruta
            let ruta = db.prepare('SELECT id FROM Rutas WHERE origen = ? AND destino = ?').get(origen, destino);
            if (!ruta) {
                const r = db.prepare('INSERT INTO Rutas (origen, destino, duracion_minutos) VALUES (?, ?, ?)').run(origen, destino, 120);
                ruta = { id: r.lastInsertRowid };
            }

            // Create viaje (usamos vehiculo 1 por defecto para POS admin)
            const v = db.prepare('INSERT INTO Viajes (ruta_id, vehiculo_id, fecha, hora_salida, hora_llegada, precio) VALUES (?, ?, ?, ?, ?, ?)').run(
                ruta.id, 1, fecha, hora_salida, '23:59', precio
            );

            // Init seats
            const asientos = db.prepare('SELECT id, numero FROM Asientos_Vehiculo WHERE vehiculo_id = 1').all();
            const insertEstado = db.prepare(`INSERT INTO Estado_Asientos_Viaje (viaje_id, asiento_vehiculo_id, numero_asiento, estado) VALUES (?, ?, ?, 'disponible')`);
            for (const asiento of asientos) {
                insertEstado.run(v.lastInsertRowid, asiento.id, asiento.numero);
            }
            return v.lastInsertRowid;
        });

        const id = createTrip();
        res.json({ success: true, id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        db.close();
    }
});

app.delete('/api/rutas_viajes/:id', authenticateToken, (req, res) => {
    const db = getDb();
    try {
        // En lugar de borrar, lo desactivamos para no romper historial de ventas
        db.prepare('UPDATE Viajes SET activo = 0 WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        db.close();
    }
});

app.put('/api/rutas_viajes/:id', authenticateToken, (req, res) => {
    const db = getDb();
    try {
        const { precio, hora_salida } = req.body;
        db.prepare('UPDATE Viajes SET precio = ?, hora_salida = ? WHERE id = ?').run(precio, hora_salida, req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        db.close();
    }
});

// ==========================================
// SPA FALLBACK
// ==========================================
app.use((req, res) => {
    // Basic redirect map if HTML exists in the public folder
    const file = req.path;
    res.sendFile(path.join(__dirname, 'public', file), err => {
        if (err) res.redirect('/login.html');
    });
});

app.listen(PORT, () => {
    console.log("Servidor ejecutándose en: http://localhost:3001");
});
