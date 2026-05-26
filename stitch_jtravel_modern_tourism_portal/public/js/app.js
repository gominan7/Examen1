const AppState = {
    search: { origen: '', destino: '', fecha: '' },
    selectedTrip: null,
    selectedSeats: [],
    passenger: null,
    payment: null,
    ticket: null,
    sessionId: Math.random().toString(36).substring(2, 15)
};

const Router = {
    routes: {
        '/': 'views/inicio.html',
        '/resultados': 'views/resultados.html',
        '/asientos': 'views/asientos.html',
        '/checkout': 'views/checkout.html',
        '/confirmacion': 'views/confirmacion.html'
    },
    
    async navigate(path) {
        if (!this.routes[path]) path = '/';
        
        const app = document.getElementById('app');
        app.classList.add('fade-out');
        
        // Wait for fade out
        await new Promise(r => setTimeout(r, 300));
        
        try {
            const response = await fetch(this.routes[path]);
            const html = await response.text();
            
            // Extract body content if it's a full HTML file, otherwise just use it
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const newContent = doc.body ? doc.body.innerHTML : html;
            
            app.innerHTML = newContent;
            
            // Update URL without page reload
            window.history.pushState({}, '', path);
            
            // Initialize view specific logic
            this.initView(path);
            
        } catch (error) {
            console.error('Failed to load view:', error);
            app.innerHTML = '<div class="p-8 text-center text-error">Error cargando la vista.</div>';
        }
        
        app.classList.remove('fade-out');
        window.scrollTo(0, 0);
    },

    initView(path) {
        // Run scripts that were in the HTML
        const scripts = document.getElementById('app').querySelectorAll('script');
        scripts.forEach(oldScript => {
            const newScript = document.createElement('script');
            Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
            newScript.appendChild(document.createTextNode(oldScript.innerHTML));
            oldScript.parentNode.replaceChild(newScript, oldScript);
        });

        // Setup specific view logic
        if (path === '/') initInicio();
        else if (path === '/resultados') initResultados();
        else if (path === '/asientos') initAsientos();
        else if (path === '/checkout') initCheckout();
        else if (path === '/confirmacion') initConfirmacion();
    }
};

// Global Event Listeners
window.addEventListener('popstate', () => {
    Router.navigate(window.location.pathname);
});

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Initial route
    Router.navigate(window.location.pathname === '/' ? '/' : window.location.pathname);
});

// ==========================================
// VIEW CONTROLLERS
// ==========================================

async function initInicio() {
    // Populate locations
    try {
        const origenesRes = await fetch('/api/origenes');
        const origenes = await origenesRes.json();
        
        const origenSelect = document.getElementById('origen');
        const destinoSelect = document.getElementById('destino');
        
        if (origenSelect) {
            origenSelect.innerHTML = '<option value="">Selecciona origen</option>' + 
                origenes.map(o => `<option value="${o}">${o}</option>`).join('');
            
            origenSelect.addEventListener('change', async (e) => {
                const destinosRes = await fetch(`/api/destinos/${e.target.value}`);
                const destinos = await destinosRes.json();
                destinoSelect.innerHTML = '<option value="">Selecciona destino</option>' + 
                    destinos.map(d => `<option value="${d}">${d}</option>`).join('');
                destinoSelect.disabled = false;
            });
        }
    } catch (e) {
        console.error('Error loading locations', e);
    }

    // Set today as min date
    const fechaInput = document.getElementById('fecha');
    if (fechaInput) {
        const today = new Date().toISOString().split('T')[0];
        fechaInput.min = today;
        fechaInput.value = today;
    }

    const searchBtn = document.getElementById('btn-buscar');
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const origen = document.getElementById('origen').value;
            const destino = document.getElementById('destino').value;
            const fecha = document.getElementById('fecha').value;
            
            if (!origen || !destino || !fecha) {
                alert('Por favor completa todos los campos de búsqueda.');
                return;
            }
            
            AppState.search = { origen, destino, fecha };
            Router.navigate('/resultados');
        });
    }
}

async function initResultados() {
    if (!AppState.search.origen) {
        Router.navigate('/');
        return;
    }

    const { origen, destino, fecha } = AppState.search;
    
    // Update header texts
    document.getElementById('search-route').textContent = `${origen} a ${destino}`;
    document.getElementById('search-title').textContent = `Viajes disponibles de ${origen} a ${destino}`;
    
    const resultsContainer = document.getElementById('results-list');
    resultsContainer.innerHTML = '<div class="p-8 text-center"><span class="material-symbols-outlined animate-spin">refresh</span> Cargando viajes...</div>';
    
    try {
        const res = await fetch(`/api/viajes?origen=${encodeURIComponent(origen)}&destino=${encodeURIComponent(destino)}&fecha=${fecha}`);
        const viajes = await res.json();
        
        document.getElementById('search-subtitle').textContent = `Encontramos ${viajes.length} opciones para tu viaje`;
        
        if (viajes.length === 0) {
            resultsContainer.innerHTML = '<div class="p-8 text-center text-secondary">No hay viajes disponibles para esta fecha.</div>';
            return;
        }

        resultsContainer.innerHTML = viajes.map(v => `
            <div class="bg-surface-container-lowest rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-8 border ${v.es_recomendado ? 'border-2 border-primary-container relative overflow-hidden' : 'border-outline-variant'} search-card-hover transition-all duration-300">
                ${v.es_recomendado ? '<div class="absolute top-0 right-0 bg-primary-container text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-bl-lg">Recomendado</div>' : ''}
                
                <div class="flex flex-1 items-center justify-between w-full">
                    <div class="flex flex-col">
                        <span class="text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider mb-1">Salida</span>
                        <span class="font-headline-md text-headline-md text-primary">${v.hora_salida.substring(0,5)}</span>
                        <span class="font-label-md text-label-md text-on-surface-variant">${v.terminal_origen}</span>
                    </div>
                    
                    <div class="flex flex-col items-center px-4 flex-1">
                        <span class="text-on-surface-variant font-label-sm text-label-sm mb-2">${v.duracion_display}</span>
                        <div class="relative w-full h-[2px] bg-outline-variant flex items-center justify-center">
                            <span class="material-symbols-outlined text-primary bg-surface-container-lowest px-2 text-[20px]">directions_bus</span>
                        </div>
                        <span class="font-label-md text-label-md text-on-surface-variant mt-2">${v.tipo_servicio}</span>
                    </div>
                    
                    <div class="flex flex-col text-right">
                        <span class="text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider mb-1">Llegada</span>
                        <span class="font-headline-md text-headline-md text-primary">${v.hora_llegada.substring(0,5)}</span>
                        <span class="font-label-md text-label-md text-on-surface-variant">${v.terminal_destino}</span>
                    </div>
                </div>
                
                <div class="w-px h-16 bg-outline-variant hidden md:block mx-4"></div>
                
                <div class="flex flex-col md:w-48">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="material-symbols-outlined text-on-primary-fixed-variant text-[18px]">verified</span>
                        <span class="font-label-md text-label-md text-secondary">${v.vehiculo_nombre}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="material-symbols-outlined ${v.asientos_disponibles < 10 ? 'text-error' : 'text-on-surface-variant'} text-[18px]">event_seat</span>
                        <span class="font-label-sm text-label-sm ${v.asientos_disponibles < 10 ? 'text-error' : 'text-on-surface-variant'}">${v.asientos_disponibles} asientos disponibles</span>
                    </div>
                </div>
                
                <div class="flex flex-col items-center md:items-end gap-2 w-full md:w-auto">
                    <span class="font-headline-md text-headline-md text-primary">${v.precio_display}</span>
                    <button onclick="selectTrip(${v.id})" class="w-full md:w-auto bg-primary-container text-white px-8 py-3 rounded-lg font-label-md text-label-md hover:bg-primary transition-colors shadow-sm">
                        Ver Asientos
                    </button>
                </div>
            </div>
        `).join('');

    } catch (e) {
        console.error(e);
        resultsContainer.innerHTML = '<div class="p-8 text-center text-error">Error al cargar resultados.</div>';
    }
}

window.selectTrip = function(id) {
    AppState.selectedTrip = { id };
    AppState.selectedSeats = [];
    Router.navigate('/asientos');
};

async function initAsientos() {
    if (!AppState.selectedTrip) {
        Router.navigate('/');
        return;
    }

    try {
        const res = await fetch(`/api/viaje/${AppState.selectedTrip.id}`);
        const data = await res.json();
        
        const { viaje, asientos } = data;
        AppState.selectedTrip = { ...AppState.selectedTrip, ...viaje };
        
        // Update texts
        document.getElementById('route-text').textContent = `${viaje.origen} — ${viaje.destino}`;
        document.getElementById('date-text').textContent = viaje.fecha;
        
        // Render Bus Layout
        const busLayout = document.getElementById('bus-layout');
        let html = '';
        
        let currentSeatIdx = 0;
        for (let i = 1; i <= viaje.filas * 5; i++) {
            const isAisle = (i % 5 === 3);
            if (isAisle) {
                html += '<div class="h-12 flex items-center justify-center text-outline-variant opacity-30 select-none"><span class="material-symbols-outlined text-xs">more_vert</span></div>';
            } else {
                if (currentSeatIdx < asientos.length) {
                    const seat = asientos[currentSeatIdx];
                    const isOccupied = seat.estado !== 'disponible';
                    
                    html += `
                        <button 
                            class="seat relative w-12 h-12 rounded-lg border-2 flex items-center justify-center font-bold text-xs shadow-sm ${isOccupied ? 'occupied bg-surface-container-highest border-outline-variant text-outline cursor-not-allowed' : 'bg-[#22C55E]/10 border-[#22C55E] text-[#166534] hover:bg-[#22C55E] hover:text-white'}"
                            data-id="${seat.numero_asiento}"
                            data-price="${viaje.precio}"
                            ${isOccupied ? 'disabled' : `onclick="toggleSeatSelection(this)"`}
                        >
                            ${seat.numero_asiento}
                        </button>
                    `;
                    currentSeatIdx++;
                }
            }
        }
        
        busLayout.innerHTML = html;
        
        // Setup checkout button
        const checkoutBtn = document.getElementById('checkout-btn');
        checkoutBtn.addEventListener('click', async () => {
            if (AppState.selectedSeats.length === 0) return;
            
            checkoutBtn.disabled = true;
            checkoutBtn.innerHTML = '<span class="material-symbols-outlined animate-spin">refresh</span> Procesando...';
            
            try {
                // Block seats via API
                const res = await fetch('/api/asientos/bloquear', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        viaje_id: viaje.id,
                        asiento_ids: AppState.selectedSeats,
                        session_id: AppState.sessionId
                    })
                });
                
                const result = await res.json();
                if (res.ok) {
                    Router.navigate('/checkout');
                } else {
                    alert(result.error || 'Algunos asientos ya no están disponibles.');
                    initAsientos(); // Refresh
                }
            } catch (e) {
                console.error(e);
                alert('Error de conexión');
                checkoutBtn.disabled = false;
                checkoutBtn.innerHTML = 'Continuar al Pago <span class="material-symbols-outlined">arrow_forward</span>';
            }
        });

    } catch (e) {
        console.error(e);
        alert("Error cargando mapa de asientos.");
    }
}

window.toggleSeatSelection = function(seatElement) {
    const seatId = parseInt(seatElement.dataset.id);
    const index = AppState.selectedSeats.indexOf(seatId);

    if (index > -1) {
        AppState.selectedSeats.splice(index, 1);
        seatElement.classList.remove('bg-primary-container', 'text-white', 'border-primary-container');
        seatElement.classList.add('bg-[#22C55E]/10', 'text-[#166534]', 'border-[#22C55E]');
    } else {
        AppState.selectedSeats.push(seatId);
        seatElement.classList.add('bg-primary-container', 'text-white', 'border-primary-container');
        seatElement.classList.remove('bg-[#22C55E]/10', 'text-[#166534]', 'border-[#22C55E]');
    }

    updateSeatSummary();
};

function updateSeatSummary() {
    const listContainer = document.getElementById('selected-list');
    const totalDisplay = document.getElementById('total-price');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (AppState.selectedSeats.length === 0) {
        listContainer.innerHTML = '<p class="text-body-md italic text-on-surface-variant">Ningún asiento seleccionado</p>';
        checkoutBtn.disabled = true;
    } else {
        listContainer.innerHTML = AppState.selectedSeats.map(id => `
            <div class="px-4 py-2 bg-secondary-container rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-1">
                <span class="text-body-md font-bold text-primary">#${id}</span>
                <span class="material-symbols-outlined text-sm text-secondary">airline_seat_recline_extra</span>
            </div>
        `).join('');
        checkoutBtn.disabled = false;
    }

    const total = AppState.selectedSeats.length * (AppState.selectedTrip ? AppState.selectedTrip.precio : 0);
    totalDisplay.textContent = total.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €';
}

function initCheckout() {
    if (!AppState.selectedTrip || AppState.selectedSeats.length === 0) {
        Router.navigate('/');
        return;
    }

    const viaje = AppState.selectedTrip;
    const subtotal = viaje.precio * AppState.selectedSeats.length;
    const taxes = subtotal * 0.07;
    const total = subtotal + taxes;

    // Update order summary
    document.getElementById('checkout-route').textContent = `Viaje: ${viaje.origen} a ${viaje.destino}`;
    document.getElementById('checkout-details').textContent = `${AppState.selectedSeats.length} Asientos, ${viaje.fecha}`;
    
    document.getElementById('summary-subtotal').textContent = subtotal.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €';
    document.getElementById('summary-taxes').textContent = taxes.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €';
    document.getElementById('summary-total').textContent = total.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €';

    // Set up pay button
    const payBtn = document.getElementById('btn-pay');
    payBtn.addEventListener('click', async () => {
        const nombre = document.getElementById('pasajero-nombre').value;
        const documento = document.getElementById('pasajero-doc').value;
        const correo = document.getElementById('pasajero-email').value;

        if (!nombre || !documento || !correo) {
            alert("Por favor completa los datos del pasajero.");
            return;
        }

        payBtn.disabled = true;
        payBtn.innerHTML = '<span class="material-symbols-outlined animate-spin">refresh</span> Procesando...';

        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    viaje_id: viaje.id,
                    session_id: AppState.sessionId,
                    asientos: AppState.selectedSeats,
                    pasajero: { nombre, documento, correo },
                    pago: { metodo: 'tarjeta' }
                })
            });

            const result = await res.json();
            
            if (res.ok) {
                AppState.ticket = result.boleto;
                Router.navigate('/confirmacion');
            } else {
                alert(result.error || 'Error procesando el pago. Intente de nuevo.');
                payBtn.disabled = false;
                payBtn.innerHTML = 'Pagar y Confirmar';
                if (result.asientos_invalidos) {
                    Router.navigate('/asientos');
                }
            }
        } catch (e) {
            console.error(e);
            alert('Error de conexión');
            payBtn.disabled = false;
            payBtn.innerHTML = 'Pagar y Confirmar';
        }
    });

    // Handle back button / unload to release seats
    window.addEventListener('beforeunload', releaseSeats);
}

async function releaseSeats() {
    if (AppState.selectedTrip && AppState.selectedSeats.length > 0 && !AppState.ticket) {
        navigator.sendBeacon('/api/asientos/liberar', JSON.stringify({
            viaje_id: AppState.selectedTrip.id,
            asiento_ids: AppState.selectedSeats,
            session_id: AppState.sessionId
        }));
    }
}

function initConfirmacion() {
    if (!AppState.ticket) {
        Router.navigate('/');
        return;
    }

    const t = AppState.ticket;
    document.getElementById('ticket-route').textContent = t.ruta;
    document.getElementById('ticket-date').textContent = t.fecha;
    document.getElementById('ticket-passenger').textContent = t.pasajero;
    document.getElementById('ticket-seats').innerHTML = t.asientos.map(s => 
        `<span class="bg-secondary-container text-on-secondary-fixed-variant px-3 py-1 rounded-full text-label-sm font-label-sm">Asiento ${s}</span>`
    ).join(' ');

    document.getElementById('btn-home').addEventListener('click', () => {
        // Reset state
        AppState.selectedTrip = null;
        AppState.selectedSeats = [];
        AppState.ticket = null;
        Router.navigate('/');
    });
}
