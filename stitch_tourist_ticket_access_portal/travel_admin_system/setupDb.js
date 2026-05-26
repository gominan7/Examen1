const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcrypt');

const DB_PATH = 'C:/IS-400/Prueba de Calidad de SW/LABORATORIO_SW/stitch_jtravel_modern_tourism_portal (1)/stitch_jtravel_modern_tourism_portal/db/jtravel.db';

const db = new Database(DB_PATH);

db.exec(`
    CREATE TABLE IF NOT EXISTS Usuarios_Admin (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        nombre TEXT NOT NULL,
        rol TEXT DEFAULT 'admin'
    )
`);

const count = db.prepare('SELECT COUNT(*) as c FROM Usuarios_Admin').get();
if (count.c === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO Usuarios_Admin (username, password, nombre, rol) VALUES (?, ?, ?, ?)').run('admin', hash, 'Admin Global', 'Superusuario');
    console.log('Admin user created: admin / admin123');
} else {
    console.log('Usuarios_Admin table already has users.');
}

db.close();
