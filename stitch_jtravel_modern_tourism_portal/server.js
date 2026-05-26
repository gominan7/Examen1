/**
 * JTravel Tourism System - Backend Server
 * Stack: Node.js + Express + SQLite (better-sqlite3)
 * 
 * API Endpoints:
 *   GET  /api/origenes          - List all unique origins
 *   GET  /api/destinos/:origen  - List destinations from a given origin
 *   GET  /api/viajes            - Search trips (query: origen, destino, fecha)
 *   GET  /api/viaje/:id         - Get trip details with seat map
 *   POST /api/asientos/bloquear - Block seats for 10 minutes
 *   POST /api/asientos/liberar  - Release blocked seats
 *   POST /api/checkout          - Process payment and create ticket
 *   GET  /api/boleto/:codigo    - Get ticket details
 */

const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

// Initialize database if not exists
const { DB_PATH } = require('./db/init');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database connection helper
function getDb() {
    const db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    return db;
}

// ==========================================
// CLEANUP: Release expired seat blocks
// ==========================================
function cleanupExpiredBlocks() {
    const db = getDb();
    try {
        const now = new Date().toISOString();
        db.prepare(`
            UPDATE Estado_Asientos_Viaje 
            SET estado = 'disponible', bloqueado_hasta = NULL, bloqueado_session = NULL 
            WHERE estado = 'bloqueado' AND bloqueado_hasta < ?
        `).run(now);
    } finally {
        db.close();
    }
}

// Run cleanup every 30 seconds
setInterval(cleanupExpiredBlocks, 30000);

// ==========================================
// API ROUTES
// ==========================================

/**
 * GET /api/origenes
 * Returns all unique origin cities
 */
app.get('/api/origenes', (req, res) => {
    const db = getDb();
    try {
        const origenes = db.prepare(`
            SELECT DISTINCT origen FROM Rutas ORDER BY origen
        `).all();
        res.json(origenes.map(r => r.origen));
    } finally {
        db.close();
    }
});

/**
 * GET /api/destinos/:origen
 * Returns available destinations from a given origin
 */
app.get('/api/destinos/:origen', (req, res) => {
    const db = getDb();
    try {
        const destinos = db.prepare(`
            SELECT DISTINCT destino FROM Rutas WHERE origen = ? ORDER BY destino
        `).all(req.params.origen);
        res.json(destinos.map(r => r.destino));
    } finally {
        db.close();
    }
});

/**
 * GET /api/viajes
 * Search trips by origin, destination, and date
 * Query params: origen, destino, fecha
 */
app.get('/api/viajes', (req, res) => {
    const db = getDb();
    try {
        cleanupExpiredBlocks();

        const { origen, destino, fecha } = req.query;

        if (!origen || !destino || !fecha) {
            return res.status(400).json({ error: 'Se requieren origen, destino y fecha' });
        }

        const viajes = db.prepare(`
            SELECT 
                v.id,
                v.fecha,
                v.hora_salida,
                v.hora_llegada,
                v.precio,
                v.tipo_servicio,
                v.es_recomendado,
                r.origen,
                r.destino,
                r.duracion_minutos,
                r.terminal_origen,
                r.terminal_destino,
                veh.nombre as vehiculo_nombre,
                veh.tipo as vehiculo_tipo,
                veh.capacidad,
                (SELECT COUNT(*) FROM Estado_Asientos_Viaje eav 
                 WHERE eav.viaje_id = v.id AND eav.estado = 'disponible') as asientos_disponibles
            FROM Viajes v
            JOIN Rutas r ON v.ruta_id = r.id
            JOIN Vehiculos veh ON v.vehiculo_id = veh.id
            WHERE r.origen = ? AND r.destino = ? AND v.fecha = ? AND v.activo = 1
            ORDER BY v.hora_salida ASC
        `).all(origen, destino, fecha);

        // Format duration to hours and minutes
        const formatted = viajes.map(v => ({
            ...v,
            duracion_display: `${Math.floor(v.duracion_minutos / 60)}h ${v.duracion_minutos % 60}m`,
            precio_display: v.precio.toFixed(2).replace('.', ',') + ' €'
        }));

        res.json(formatted);
    } finally {
        db.close();
    }
});

/**
 * GET /api/viaje/:id
 * Get trip details with full seat map
 */
app.get('/api/viaje/:id', (req, res) => {
    const db = getDb();
    try {
        cleanupExpiredBlocks();

        const viaje = db.prepare(`
            SELECT 
                v.id,
                v.fecha,
                v.hora_salida,
                v.hora_llegada,
                v.precio,
                v.tipo_servicio,
                r.origen,
                r.destino,
                r.terminal_origen,
                r.terminal_destino,
                veh.nombre as vehiculo_nombre,
                veh.tipo as vehiculo_tipo,
                veh.capacidad,
                veh.filas,
                veh.columnas
            FROM Viajes v
            JOIN Rutas r ON v.ruta_id = r.id
            JOIN Vehiculos veh ON v.vehiculo_id = veh.id
            WHERE v.id = ?
        `).get(req.params.id);

        if (!viaje) {
            return res.status(404).json({ error: 'Viaje no encontrado' });
        }

        // Get seat states
        const asientos = db.prepare(`
            SELECT 
                eav.id,
                eav.numero_asiento,
                eav.estado,
                eav.bloqueado_hasta,
                av.fila,
                av.columna,
                av.tipo
            FROM Estado_Asientos_Viaje eav
            JOIN Asientos_Vehiculo av ON eav.asiento_vehiculo_id = av.id
            WHERE eav.viaje_id = ?
            ORDER BY eav.numero_asiento ASC
        `).all(req.params.id);

        res.json({ viaje, asientos });
    } finally {
        db.close();
    }
});

/**
 * POST /api/asientos/bloquear
 * Block seats for 10 minutes to prevent overselling
 * Body: { viaje_id, asiento_ids: [number], session_id }
 */
app.post('/api/asientos/bloquear', (req, res) => {
    const db = getDb();
    try {
        cleanupExpiredBlocks();

        const { viaje_id, asiento_ids, session_id } = req.body;

        if (!viaje_id || !asiento_ids || !session_id) {
            return res.status(400).json({ error: 'Se requieren viaje_id, asiento_ids y session_id' });
        }

        // Check all seats are available
        const placeholders = asiento_ids.map(() => '?').join(',');
        const seats = db.prepare(`
            SELECT * FROM Estado_Asientos_Viaje 
            WHERE viaje_id = ? AND numero_asiento IN (${placeholders})
        `).all(viaje_id, ...asiento_ids);

        const unavailable = seats.filter(s => 
            s.estado !== 'disponible' && 
            !(s.estado === 'bloqueado' && s.bloqueado_session === session_id)
        );

        if (unavailable.length > 0) {
            return res.status(409).json({ 
                error: 'Algunos asientos ya no están disponibles',
                asientos_no_disponibles: unavailable.map(s => s.numero_asiento)
            });
        }

        // Block seats for 10 minutes
        const bloqueadoHasta = new Date(Date.now() + 10 * 60 * 1000).toISOString();

        const blockSeat = db.prepare(`
            UPDATE Estado_Asientos_Viaje 
            SET estado = 'bloqueado', bloqueado_hasta = ?, bloqueado_session = ?
            WHERE viaje_id = ? AND numero_asiento = ? AND (estado = 'disponible' OR (estado = 'bloqueado' AND bloqueado_session = ?))
        `);

        const blockAll = db.transaction(() => {
            for (const asientoNum of asiento_ids) {
                blockSeat.run(bloqueadoHasta, session_id, viaje_id, asientoNum, session_id);
            }
        });

        blockAll();

        res.json({ 
            success: true, 
            bloqueado_hasta: bloqueadoHasta,
            mensaje: 'Asientos bloqueados por 10 minutos'
        });
    } finally {
        db.close();
    }
});

/**
 * POST /api/asientos/liberar
 * Release blocked seats (when user navigates away or timer expires)
 * Body: { viaje_id, asiento_ids: [number], session_id }
 */
app.post('/api/asientos/liberar', (req, res) => {
    const db = getDb();
    try {
        const { viaje_id, asiento_ids, session_id } = req.body;

        if (!viaje_id || !asiento_ids || !session_id) {
            return res.status(400).json({ error: 'Se requieren viaje_id, asiento_ids y session_id' });
        }

        const releaseSeat = db.prepare(`
            UPDATE Estado_Asientos_Viaje 
            SET estado = 'disponible', bloqueado_hasta = NULL, bloqueado_session = NULL
            WHERE viaje_id = ? AND numero_asiento = ? AND estado = 'bloqueado' AND bloqueado_session = ?
        `);

        const releaseAll = db.transaction(() => {
            for (const asientoNum of asiento_ids) {
                releaseSeat.run(viaje_id, asientoNum, session_id);
            }
        });

        releaseAll();

        res.json({ success: true, mensaje: 'Asientos liberados' });
    } finally {
        db.close();
    }
});

/**
 * POST /api/checkout
 * Process checkout: validate passenger data, simulate payment, create ticket
 * Body: { viaje_id, session_id, asientos: [number], pasajero: {nombre, documento, correo}, pago: {metodo, ...} }
 */
app.post('/api/checkout', (req, res) => {
    const db = getDb();
    try {
        cleanupExpiredBlocks();

        const { viaje_id, session_id, asientos, pasajero, pago } = req.body;

        // Validate required fields
        if (!viaje_id || !session_id || !asientos || !pasajero || !pago) {
            return res.status(400).json({ error: 'Datos incompletos para el checkout' });
        }

        if (!pasajero.nombre || !pasajero.documento || !pasajero.correo) {
            return res.status(400).json({ error: 'Datos del pasajero incompletos' });
        }

        // Verify seats are still blocked by this session
        const placeholders = asientos.map(() => '?').join(',');
        const seatStates = db.prepare(`
            SELECT * FROM Estado_Asientos_Viaje 
            WHERE viaje_id = ? AND numero_asiento IN (${placeholders})
        `).all(viaje_id, ...asientos);

        const invalidSeats = seatStates.filter(s => 
            s.estado !== 'bloqueado' || s.bloqueado_session !== session_id
        );

        if (invalidSeats.length > 0) {
            return res.status(409).json({ 
                error: 'Los asientos han expirado o ya no están disponibles. Por favor, vuelve a seleccionar tus asientos.',
                asientos_invalidos: invalidSeats.map(s => s.numero_asiento)
            });
        }

        // Get trip info for pricing
        const viaje = db.prepare(`
            SELECT v.precio, r.origen, r.destino, r.terminal_origen, r.terminal_destino,
                   v.hora_salida, v.hora_llegada, v.fecha, v.tipo_servicio,
                   veh.tipo as vehiculo_tipo
            FROM Viajes v
            JOIN Rutas r ON v.ruta_id = r.id
            JOIN Vehiculos veh ON v.vehiculo_id = veh.id
            WHERE v.id = ?
        `).get(viaje_id);

        if (!viaje) {
            return res.status(404).json({ error: 'Viaje no encontrado' });
        }

        // Calculate pricing
        const subtotal = viaje.precio * asientos.length;
        const impuestos = Math.round(subtotal * 0.07 * 100) / 100; // 7% taxes
        const total = Math.round((subtotal + impuestos) * 100) / 100;

        // Simulate payment processing (2 second delay simulated here conceptually)
        // In production, this would call a payment gateway

        // Generate ticket code
        const ticketCode = 'JT-' + crypto.randomBytes(4).toString('hex').toUpperCase();

        // Create transaction
        const processCheckout = db.transaction(() => {
            // 1. Insert passenger
            const pasajeroResult = db.prepare(`
                INSERT INTO Pasajeros (nombre_completo, documento_identidad, correo)
                VALUES (?, ?, ?)
            `).run(pasajero.nombre, pasajero.documento, pasajero.correo);

            // 2. Create ticket
            db.prepare(`
                INSERT INTO Boletos (codigo, viaje_id, pasajero_id, asientos, metodo_pago, subtotal, impuestos, total)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                ticketCode,
                viaje_id,
                pasajeroResult.lastInsertRowid,
                JSON.stringify(asientos),
                pago.metodo || 'tarjeta',
                subtotal,
                impuestos,
                total
            );

            // 3. Mark seats as occupied
            const occupySeat = db.prepare(`
                UPDATE Estado_Asientos_Viaje 
                SET estado = 'ocupado', bloqueado_hasta = NULL, bloqueado_session = NULL
                WHERE viaje_id = ? AND numero_asiento = ? AND estado = 'bloqueado' AND bloqueado_session = ?
            `);

            for (const asientoNum of asientos) {
                occupySeat.run(viaje_id, asientoNum, session_id);
            }
        });

        processCheckout();

        // Return confirmation
        res.json({
            success: true,
            boleto: {
                codigo: ticketCode,
                ruta: `${viaje.origen} — ${viaje.destino}`,
                terminal_origen: viaje.terminal_origen,
                terminal_destino: viaje.terminal_destino,
                fecha: viaje.fecha,
                hora_salida: viaje.hora_salida,
                hora_llegada: viaje.hora_llegada,
                tipo_servicio: viaje.tipo_servicio,
                vehiculo_tipo: viaje.vehiculo_tipo,
                pasajero: pasajero.nombre,
                correo: pasajero.correo,
                asientos: asientos,
                subtotal,
                impuestos,
                total,
                metodo_pago: pago.metodo || 'tarjeta'
            }
        });
    } finally {
        db.close();
    }
});

/**
 * GET /api/boleto/:codigo
 * Get ticket details by code
 */
app.get('/api/boleto/:codigo', (req, res) => {
    const db = getDb();
    try {
        const boleto = db.prepare(`
            SELECT 
                b.*,
                p.nombre_completo,
                p.documento_identidad,
                p.correo,
                v.fecha,
                v.hora_salida,
                v.hora_llegada,
                v.tipo_servicio,
                r.origen,
                r.destino,
                r.terminal_origen,
                r.terminal_destino,
                veh.tipo as vehiculo_tipo
            FROM Boletos b
            JOIN Pasajeros p ON b.pasajero_id = p.id
            JOIN Viajes v ON b.viaje_id = v.id
            JOIN Rutas r ON v.ruta_id = r.id
            JOIN Vehiculos veh ON v.vehiculo_id = veh.id
            WHERE b.codigo = ?
        `).get(req.params.codigo);

        if (!boleto) {
            return res.status(404).json({ error: 'Boleto no encontrado' });
        }

        res.json(boleto);
    } finally {
        db.close();
    }
});

// ==========================================
// SPA FALLBACK - Serve index.html for all routes
// ==========================================
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ==========================================
// START SERVER
// ==========================================
app.listen(PORT, () => {
    console.log(`\n🚀 JTravel Server running at http://localhost:${PORT}\n`);
    console.log(`API endpoints:`);
    console.log(`  GET  /api/origenes`);
    console.log(`  GET  /api/destinos/:origen`);
    console.log(`  GET  /api/viajes?origen=...&destino=...&fecha=...`);
    console.log(`  GET  /api/viaje/:id`);
    console.log(`  POST /api/asientos/bloquear`);
    console.log(`  POST /api/asientos/liberar`);
    console.log(`  POST /api/checkout`);
    console.log(`  GET  /api/boleto/:codigo\n`);
});
