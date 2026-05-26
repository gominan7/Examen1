const fs = require('fs');
let html = fs.readFileSync('public/dashboard.html', 'utf8');

// replace values with ids
html = html.replace('>S/. 12,450.00<', ' id="ventas_dia">S/. --<');
html = html.replace('>85<', ' id="boletos_emitidos">--<');
html = html.replace('>142<', ' id="asientos_disponibles">--<');
html = html.replace('<tbody class="divide-y divide-outline-variant">', '<tbody class="divide-y divide-outline-variant" id="monitor_vivo">');

const script = `
<script>
    const token = localStorage.getItem('adminToken');
    if (!token) window.location.href = '/login.html';

    async function loadDashboard() {
        try {
            const res = await fetch('/api/dashboard/stats', {
                headers: { 'Authorization': 'Bearer ' + token }
            });
            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('adminToken');
                window.location.href = '/login.html';
                return;
            }
            const data = await res.json();
            document.getElementById('ventas_dia').innerText = 'S/. ' + parseFloat(data.ventasDia).toFixed(2);
            document.getElementById('boletos_emitidos').innerText = data.boletosEmitidos;
            document.getElementById('asientos_disponibles').innerText = data.asientosDisponibles;

            const tbody = document.getElementById('monitor_vivo');
            tbody.innerHTML = '';
            data.monitorVivo.forEach(m => {
                tbody.innerHTML += \`
                    <tr class="hover:bg-surface-container-low transition-colors group">
                        <td class="px-lg py-md font-label-md text-on-surface">#\${m.id_boleto}</td>
                        <td class="px-lg py-md">\${m.cliente}</td>
                        <td class="px-lg py-md">\${m.origen} &rarr; \${m.destino}</td>
                        <td class="px-lg py-md">\${m.hora}</td>
                        <td class="px-lg py-md">\${m.estado}</td>
                        <td class="px-lg py-md text-right"><span class="material-symbols-outlined">more_vert</span></td>
                    </tr>
                \`;
            });
        } catch(e) { console.error(e); }
    }
    loadDashboard();
    setInterval(loadDashboard, 5000); // Live monitor polling
</script>
</body></html>
`;

html = html.replace('</body></html>', script);
fs.writeFileSync('public/dashboard.html', html);
console.log('Dashboard modified');
