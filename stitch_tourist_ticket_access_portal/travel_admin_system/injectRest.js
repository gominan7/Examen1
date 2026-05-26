const fs = require('fs');

// ==== POS ====
let posHtml = fs.readFileSync('public/pos.html', 'utf8');

posHtml = posHtml.replace(/<div class="space-y-sm overflow-y-auto pr-xs">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/, '<div id="pos_results" class="space-y-sm overflow-y-auto pr-xs"></div></div></section>');

posHtml = posHtml.replace('placeholder="Ingrese documento"', 'id="pos_doc" placeholder="Ingrese documento"');
posHtml = posHtml.replace('placeholder="Nombre y apellidos"', 'id="pos_nombre" placeholder="Nombre y apellidos"');

posHtml = posHtml.replace('placeholder="Ciudad de salida"', 'id="search_origen" placeholder="Ciudad de salida"');
posHtml = posHtml.replace('placeholder="Seleccione destino"', 'id="search_destino" placeholder="Seleccione destino"');
posHtml = posHtml.replace('type="date"', 'id="search_fecha" type="date"');

posHtml = posHtml.replace(/<div class="bg-surface-container-high rounded-lg p-md mb-auto">[\s\S]*?<\/div>\s*<!-- Final Total -->/, '<div id="selected_summary" class="bg-surface-container-high rounded-lg p-md mb-auto"></div><!-- Final Total -->');
posHtml = posHtml.replace(/<div class="py-lg border-y border-outline-variant border-dashed my-lg flex justify-between items-center">[\s\S]*?<\/div>/, '<div id="total_summary" class="py-lg border-y border-outline-variant border-dashed my-lg flex justify-between items-center"></div>');

posHtml = posHtml.replace('<button class="flex flex-col items-center justify-center gap-xs py-lg bg-tertiary-container', '<button id="btn_cash" class="flex flex-col items-center justify-center gap-xs py-lg bg-tertiary-container');
posHtml = posHtml.replace('<button class="flex flex-col items-center justify-center gap-xs py-lg bg-primary', '<button id="btn_card" class="flex flex-col items-center justify-center gap-xs py-lg bg-primary');

const posScript = `
<script>
    const token = localStorage.getItem('adminToken');
    if (!token) window.location.href = '/login.html';
    
    let selectedTrip = null;

    async function searchTrips() {
        const origen = document.getElementById('search_origen').value;
        const destino = document.getElementById('search_destino').value;
        const fecha = document.getElementById('search_fecha').value;
        
        try {
            const res = await fetch(\`/api/pos/viajes?origen=\${origen}&destino=\${destino}&fecha=\${fecha}\`, {
                headers: { 'Authorization': 'Bearer ' + token }
            });
            const data = await res.json();
            const container = document.getElementById('pos_results');
            container.innerHTML = '';
            
            data.forEach(trip => {
                const div = document.createElement('div');
                div.className = "group bg-surface-container-lowest border border-outline-variant rounded-lg p-md hover:border-primary hover:bg-primary-fixed/5 cursor-pointer transition-all flex items-center justify-between mb-sm";
                div.innerHTML = \`
                    <div class="flex items-center gap-lg">
                        <div class="text-center min-w-[80px]">
                            <p class="font-headline-sm text-headline-sm text-on-surface">\${trip.hora_salida}</p>
                            <p class="font-label-sm text-label-sm text-on-surface-variant uppercase">Salida</p>
                        </div>
                        <div class="flex flex-col">
                            <div class="flex items-center gap-xs">
                                <span class="font-body-lg text-body-lg font-bold">\${trip.origen}</span>
                                <span class="material-symbols-outlined text-outline">arrow_forward</span>
                                <span class="font-body-lg text-body-lg font-bold">\${trip.destino}</span>
                            </div>
                            <p class="font-label-md text-label-md text-on-surface-variant">Empresa: \${trip.empresa} • Servicio: \${trip.tipo_servicio}</p>
                        </div>
                    </div>
                    <div class="text-right flex items-center gap-lg">
                        <div>
                            <p class="font-headline-sm text-headline-sm text-tertiary">S/. \${parseFloat(trip.precio).toFixed(2)}</p>
                            <p class="font-label-sm text-label-sm text-on-surface-variant">\${trip.asientos_libres} libres</p>
                        </div>
                    </div>
                \`;
                div.onclick = () => {
                    selectedTrip = trip;
                    document.getElementById('selected_summary').innerHTML = \`
                        <div class="flex justify-between items-start mb-sm">
                            <div>
                                <p class="font-label-md text-label-md text-on-surface font-bold">\${trip.origen} &rarr; \${trip.destino}</p>
                                <p class="font-label-sm text-label-sm text-on-surface-variant">Salida: \${trip.fecha} \${trip.hora_salida}</p>
                            </div>
                            <span class="text-primary font-bold">S/. \${parseFloat(trip.precio).toFixed(2)}</span>
                        </div>
                        <div class="flex justify-between items-center pt-sm border-t border-outline-variant">
                            <span class="font-label-md text-label-md">Impuestos</span>
                            <span class="font-label-md text-label-md">S/. \${(trip.precio * 0.07).toFixed(2)}</span>
                        </div>
                    \`;
                    document.getElementById('total_summary').innerHTML = \`
                        <span class="font-headline-md text-headline-md text-on-surface">Total a Pagar</span>
                        <span class="font-display-lg text-display-lg text-primary">S/. \${(trip.precio * 1.07).toFixed(2)}</span>
                    \`;
                };
                container.appendChild(div);
            });
        } catch(e) { console.error(e); }
    }

    document.getElementById('search_origen').addEventListener('input', searchTrips);
    document.getElementById('search_destino').addEventListener('input', searchTrips);
    document.getElementById('search_fecha').addEventListener('change', searchTrips);
    
    // Initial fetch
    searchTrips();

    async function checkout(metodo) {
        if (!selectedTrip) return alert("Seleccione un viaje");
        const doc = document.getElementById('pos_doc').value;
        const nombre = document.getElementById('pos_nombre').value;
        if (!doc || !nombre) return alert("Ingrese datos del pasajero");

        try {
            const res = await fetch('/api/pos/venta', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    viaje_id: selectedTrip.id,
                    pasajero: { nombre, documento: doc, correo: '' },
                    pago: { metodo }
                })
            });
            const data = await res.json();
            if (data.success) {
                alert("Venta exitosa! Boleto: " + data.ticketCode + " Asiento: " + data.asiento);
                searchTrips();
                selectedTrip = null;
                document.getElementById('pos_doc').value = '';
                document.getElementById('pos_nombre').value = '';
                document.getElementById('selected_summary').innerHTML = '';
                document.getElementById('total_summary').innerHTML = '';
            } else {
                alert(data.error);
            }
        } catch(e) { console.error(e); }
    }

    document.getElementById('btn_cash').onclick = () => checkout('Efectivo');
    document.getElementById('btn_card').onclick = () => checkout('Tarjeta');

</script>
</body></html>
`;

posHtml = posHtml.replace('</body></html>', posScript);
fs.writeFileSync('public/pos.html', posHtml);


// ==== ROUTES ====
let routesHtml = fs.readFileSync('public/routes.html', 'utf8');

routesHtml = routesHtml.replace(/<tbody class="divide-y divide-outline-variant">[\s\S]*?<\/tbody>/, '<tbody id="routes_list" class="divide-y divide-outline-variant"></tbody>');

const routesScript = `
<script>
    const token = localStorage.getItem('adminToken');
    if (!token) window.location.href = '/login.html';

    async function loadRoutes(query = '') {
        try {
            const res = await fetch('/api/rutas_viajes?q=' + query, {
                headers: { 'Authorization': 'Bearer ' + token }
            });
            const data = await res.json();
            const tbody = document.getElementById('routes_list');
            tbody.innerHTML = '';
            data.forEach(trip => {
                tbody.innerHTML += \`
                    <tr class="hover:bg-surface-container-low transition-colors">
                        <td class="px-md py-sm">
                            <p class="font-label-md text-on-surface font-bold">\${trip.origen} &rarr; \${trip.destino}</p>
                            <p class="text-[11px] text-on-surface-variant">\${trip.vehiculo}</p>
                        </td>
                        <td class="px-md py-sm">\${trip.fecha} \${trip.hora_salida}</td>
                        <td class="px-md py-sm">S/. \${trip.precio}</td>
                        <td class="px-md py-sm text-right">
                            <button onclick="deleteTrip(\${trip.id})" class="text-error hover:bg-error/10 p-xs rounded-lg transition-colors">
                                <span class="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                        </td>
                    </tr>
                \`;
            });
        } catch(e) { console.error(e); }
    }
    loadRoutes();
    
    const searchInput = document.querySelector('input[placeholder="Buscar ruta o viaje..."]');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => loadRoutes(e.target.value));
    }

    async function deleteTrip(id) {
        if (!confirm('Eliminar viaje?')) return;
        await fetch('/api/rutas_viajes/' + id, { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
        loadRoutes();
    }

    // Bind add button
    const btnNew = document.querySelector('button.bg-primary-container');
    if (btnNew) {
        btnNew.onclick = async () => {
            const origen = prompt('Origen');
            const destino = prompt('Destino');
            const fecha = prompt('Fecha (YYYY-MM-DD)');
            const hora = prompt('Hora de Salida (HH:MM)');
            const precio = prompt('Precio');
            if (origen && destino && fecha && hora && precio) {
                await fetch('/api/rutas_viajes', {
                    method: 'POST',
                    headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ origen, destino, fecha, hora_salida: hora, precio })
                });
                loadRoutes();
            }
        };
    }
</script>
</body></html>
`;

routesHtml = routesHtml.replace('</body></html>', routesScript);
fs.writeFileSync('public/routes.html', routesHtml);

console.log('Done modifying POS and Routes.');
