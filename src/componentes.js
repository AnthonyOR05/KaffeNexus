// KaffeNexus — piezas de interfaz compartidas (barra lateral, tarjetas y formato de moneda)
const Componentes = {
  moneda(monto){
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(monto);
  },

  _icono(trazos){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' + trazos + '</svg>';
  },

  // Dibuja la barra de navegación lateral. "activa" = inicio | buscar | pedidos | perfil | null
  barraLateral(activa){
    const aside = document.getElementById('barra-lateral');
    if(!aside) return;
    const enlaces = [
      ['inicio', 'app.html', 'Inicio', '<path d="M3 11l9-7 9 7"/><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"/>'],
      ['buscar', 'buscar.html', 'Buscar', '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'],
      ['pedidos', 'pedidos.html', 'Pedidos', '<path d="M6 8V6a3 3 0 0 1 6 0v2M4 8h10l1 12H3z"/>'],
      ['perfil', 'perfil.html', 'Perfil', '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>']
    ];
    aside.innerHTML =
      '<div class="brand-mark">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" width="26" height="26" aria-hidden="true"><path d="M4 8h13a3 3 0 0 1 0 6h-1"/><path d="M4 8v7a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V8"/></svg>' +
        '<span>KaffeNexus</span></div>' +
      '<nav class="nav-list" aria-label="Navegación principal">' +
      enlaces.map(function(e){
        return '<a class="nav-item" href="' + e[1] + '" aria-label="' + e[2] + '"' +
          (e[0] === activa ? ' aria-current="page"' : '') + '>' + Componentes._icono(e[3]) +
          '<span>' + e[2] + '</span></a>';
      }).join('') +
      '</nav>' +
      '<button type="button" class="nav-item sidebar-exit" id="btn-salir">← Cerrar sesión</button>';

    document.getElementById('btn-salir').addEventListener('click', function(){
      Auth.cerrarSesion();
      location.href = 'index.html';
    });
  },

  // Une cada cafetería con sus sucursales (una fila por sucursal)
  todasLasSucursales(){
    return DATOS.cafeterias.flatMap(function(c){
      return c.sucursales.map(function(s){
        return Object.assign({}, s, { cafeteriaId: c.id, nombre: c.nombre, tipos: c.tipos });
      });
    });
  },

  // Tarjeta de una sucursal: lleva a la pantalla de la cafetería con su menú
  tarjetaSucursal(s){
    return '<a class="branch-card" href="cafeteria.html?id=' + s.cafeteriaId + '&amp;sucursal=' + s.id + '">' +
      '<div class="branch-photo" aria-hidden="true"><span class="rating-chip">★ ' + s.calificacion.toFixed(1) + '</span></div>' +
      '<div class="branch-info"><h3>' + KN.esc(s.nombre) + '</h3>' +
      '<div class="meta">' + KN.esc(s.colonia) + ' · ' + s.tipos.join(' · ') + ' · ' + s.distanciaKm.toFixed(1) + ' km</div></div></a>';
  }
};