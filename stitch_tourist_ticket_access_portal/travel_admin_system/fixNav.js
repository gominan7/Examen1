const fs = require('fs');
const files = ['public/login.html', 'public/dashboard.html', 'public/pos.html', 'public/routes.html'];

files.forEach(f => {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/href="#"/g, 'href="javascript:void(0)"');
    
    // Using string matching for navs
    content = content.replace(/>Inicio<\/span>/g, ' onclick="window.location.href=\'/dashboard.html\'">Inicio</span>');
    content = content.replace(/>Punto de Venta<\/span>/g, ' onclick="window.location.href=\'/pos.html\'">Punto de Venta</span>');
    content = content.replace(/>Rutas y Viajes<\/span>/g, ' onclick="window.location.href=\'/routes.html\'">Rutas y Viajes</span>');
    content = content.replace(/>Cerrar Sesión<\/span>/g, ' onclick="localStorage.removeItem(\'adminToken\'); window.location.href=\'/login.html\'">Cerrar Sesión</span>');

    fs.writeFileSync(f, content);
});
console.log('Nav fixed');
