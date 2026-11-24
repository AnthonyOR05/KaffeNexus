// KaffeNexus — pantalla de Pedidos (pedidos.html): pedidos en curso y pedidos anteriores
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral('pedidos');

  const usuario = Auth.usuarioActual();
  const $ = id => document.getElementById(id);
  const esc = KN.esc;
  const O = DATOS.opciones;

  // =====================================================
  // DATOS DE DEMOSTRACIÓN: historial del usuario
  // Convierte el historial de data.js en pedidos anteriores (se hace una sola vez por usuario).
  // Se puede borrar este bloque sin afectar el resto de la pantalla.
  // =====================================================
  function sembrarHistorial(){
    const clave = 'kn-historial-sembrado-' + usuario.id;
    if(KN.leer(clave, false) || !usuario.historial.length) return;
    const dias = [3, 9, 16, 24, 40];
    const calificaciones = [0, 0, 5, 4, 5];   // los dos más recientes aún no se califican

    const nuevos = usuario.historial.map(function(h, i){
      const cafeteria = DATOS.cafeterias.find(c => c.id === h.cafeteriaId);
      const producto = DATOS.productos.find(p => p.cafeteriaId === h.cafeteriaId && p.bebida && !p.fria && p.categoria === h.tipo);
      if(!cafeteria || !producto) return null;
      const precioUnit = producto.precio + O.tamanos[1].extra;
      const cantidad = i === 0 ? 2 : 1;
      const subtotal = precioUnit * cantidad;
      const codigo = i === usuario.historial.length - 1 ? 'FIRST30' : null;   // su primera orden
      const descuento = codigo ? Math.round(subtotal * 30) / 100 : 0;
      const inicio = Date.now() - dias[i] * 86400000;
      const hora = minutos => new Date(inicio + minutos * 60000).toISOString();
      return {
        id: 'h' + (i + 1), numero: 'KN-2026-' + (900 + i), usuarioId: usuario.id, estado: 'Entregado',
        creado: hora(0),
        cambios: [{ estado: 'Recibido', hora: hora(0) }, { estado: 'En preparación', hora: hora(1) },
                  { estado: 'En camino', hora: hora(12) }, { estado: 'Entregado', hora: hora(28) }],
        calificado: calificaciones[i] > 0, calificacion: calificaciones[i] || null,
        cafeteriaId: cafeteria.id, cafeteriaNombre: cafeteria.nombre,
        items: [{ productoId: producto.id, cafeteriaId: cafeteria.id, cafeteriaNombre: cafeteria.nombre,
                  nombre: producto.nombre, categoria: producto.categoria, fria: producto.fria,
                  tamano: O.tamanos[1].nombre, leche: O.leches[0].nombre, endulzante: O.endulzantes[0].nombre,
                  cantidad: cantidad, precioUnit: precioUnit }],
        subtotal: subtotal, descuento: descuento, envio: DATOS.costoEnvio,
        total: subtotal - descuento + DATOS.costoEnvio, codigo: codigo,
        direccion: 'Calle Segunda 1234, Zona Centro, Tijuana, B.C.', metodoPago: 'Visa ···· 4242'
      };
    }).filter(Boolean);

    KN.guardar(Pedidos.CLAVE, KN.leer(Pedidos.CLAVE, []).concat(nuevos));
    KN.guardar(clave, true);
  }

  // =====================================================
  // LISTAS
  // =====================================================
  const misPedidos = () => Pedidos.delUsuario(usuario.id);
  const enCurso = p => Estados.EN_CURSO.includes(p.estado);
  const masReciente = (a, b) => new Date(b.creado) - new Date(a.creado);
  const fecha = iso => new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  const claseEstado = estado => 'estado-tag ' + ({ 'Entregado': 'ok', 'Cancelado': 'cancelado' }[estado] || 'curso');

  function tarjeta(p){
    const idTitulo = 'ped-' + p.id;
    let acciones;
    if(enCurso(p)){
      acciones = '<a class="btn btn-primary" data-foco="' + p.id + ':ver" href="seguimiento.html?id=' + encodeURIComponent(p.id) +
        '" aria-label="Ver seguimiento del pedido ' + esc(p.numero) + '">Ver seguimiento</a>';
    }else{
      acciones = '<button type="button" class="btn btn-outline" data-accion="repetir" data-id="' + p.id + '" data-foco="' + p.id +
        ':repetir" aria-label="Repetir el pedido ' + esc(p.numero) + ' de ' + esc(p.cafeteriaNombre) + '">Repetir pedido</button>';
      if(p.estado === 'Entregado'){
        acciones += p.calificado
          ? '<span class="calificado">Calificado' + (p.calificacion ? ' ★ ' + p.calificacion : '') + '</span>'
          : '<a class="btn btn-primary" data-foco="' + p.id + ':calificar" href="calificar.html?id=' + encodeURIComponent(p.id) +
            '" aria-label="Calificar a ' + esc(p.cafeteriaNombre) + ' por el pedido ' + esc(p.numero) + '">Calificar</a>';
      }
    }
    return '<article class="pedido" aria-labelledby="' + idTitulo + '">' +
      '<div class="pedido-cab"><h3 id="' + idTitulo + '">' + esc(p.cafeteriaNombre) + '</h3>' +
      '<span class="' + claseEstado(p.estado) + '">' + p.estado + '</span></div>' +
      '<p class="meta">' + esc(p.numero) + ' · ' + fecha(p.creado) + '</p>' +
      '<p class="pedido-items">' + esc(p.items.map(i => i.cantidad + ' × ' + i.nombre).join(', ')) + '</p>' +
      '<div class="pedido-pie"><strong>' + Componentes.moneda(p.total) + '</strong>' +
      '<div class="pedido-acciones">' + acciones + '</div></div></article>';
  }

  function pintar(){
    const foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.foco : null;
    const todos = misPedidos();
    const curso = todos.filter(enCurso).sort(masReciente);
    const anteriores = todos.filter(p => !enCurso(p)).sort(masReciente);
    $('lista-curso').innerHTML = curso.length ? curso.map(tarjeta).join('') : '<p class="vacio">No tienes pedidos en curso.</p>';
    $('lista-anteriores').innerHTML = anteriores.length ? anteriores.map(tarjeta).join('')
      : '<p class="vacio">Aún no tienes pedidos anteriores.</p>';
    if(foco){
      const elemento = Array.from(document.querySelectorAll('[data-foco]')).find(e => e.dataset.foco === foco);
      if(elemento) elemento.focus();
    }
  }

  // Pone al día los pedidos en curso (cambian de estado con el tiempo)
  let temporizador = null;
  function actualizarEnCurso(){
    let ultimo = null;
    misPedidos().filter(enCurso).forEach(function(p){
      const nuevos = Estados.actualizar(p);
      if(nuevos.length) ultimo = { pedido: p, estado: nuevos[nuevos.length - 1] };
    });
    if(ultimo){
      pintar();
      if(Estados.avisosActivados()){
        $('aviso-lista').textContent = 'Tu pedido ' + ultimo.pedido.numero + ' ahora está ' + ultimo.estado.toLowerCase() + '.';
      }
    }
    if(!misPedidos().some(enCurso)) clearInterval(temporizador);
  }

  // =====================================================
  // REPETIR PEDIDO
  // =====================================================
  const dlgVaciar = $('dlg-vaciar');
  function confirmarVaciar(nombreCafeteria){
    return new Promise(function(resolver){
      $('vaciar-texto').textContent = 'Tu carrito tiene productos de ' + nombreCafeteria +
        '. Cada pedido solo puede ser de una cafetería. ¿Quieres vaciarlo para repetir este pedido?';
      dlgVaciar.returnValue = '';
      dlgVaciar.addEventListener('close', () => resolver(dlgVaciar.returnValue === 'ok'), { once: true });
      dlgVaciar.showModal();
    });
  }

  // Precio vigente de una línea (el menú pudo cambiar desde la última compra)
  function precioActual(linea){
    const producto = DATOS.productos.find(p => p.id === linea.productoId);
    if(!producto) return null;
    const extra = (lista, nombre) => { const o = lista.find(x => x.nombre === nombre); return o ? o.extra : 0; };
    return producto.precio + extra(O.tamanos, linea.tamano) + extra(O.leches, linea.leche) + extra(O.endulzantes, linea.endulzante);
  }

  async function repetir(pedido){
    const error = $('aviso-repetir');
    error.textContent = '';
    const lineas = pedido.items.map(i => Object.assign({}, i, { precioUnit: precioActual(i) }));
    if(lineas.some(l => l.precioUnit === null)){
      error.textContent = 'Algunos productos de este pedido ya no están disponibles.';
      return;
    }

    // Una sola cafetería por pedido
    const enCarrito = Carrito.cafeteriaId();
    if(enCarrito !== null && enCarrito !== pedido.cafeteriaId){
      const si = await confirmarVaciar(Carrito.obtener()[0].cafeteriaNombre);
      if(!si) return;
      Carrito.vaciar();
    }

    // Máximo de unidades por producto
    const totales = {};
    lineas.forEach(l => { totales[l.productoId] = (totales[l.productoId] || 0) + l.cantidad; });
    const excedido = Object.keys(totales).find(id => Carrito.unidadesDe(Number(id)) + totales[id] > Carrito.MAX_POR_PRODUCTO);
    if(excedido){
      const nombre = lineas.find(l => String(l.productoId) === excedido).nombre;
      error.textContent = 'No se pudo repetir el pedido: «' + nombre + '» superaría el máximo de ' +
        Carrito.MAX_POR_PRODUCTO + ' unidades por producto en tu carrito.';
      return;
    }

    lineas.forEach(l => Carrito.agregar(l));
    location.href = 'carrito.html';
  }

  $('lista-anteriores').addEventListener('click', function(e){
    const boton = e.target.closest('[data-accion="repetir"]');
    if(!boton) return;
    const pedido = misPedidos().find(p => p.id === boton.dataset.id);
    if(pedido) repetir(pedido);
  });

  // ---------- Arranque ----------
  sembrarHistorial();
  misPedidos().filter(enCurso).forEach(p => Estados.actualizar(p));
  pintar();
  if(misPedidos().some(enCurso)) temporizador = setInterval(actualizarEnCurso, 1000);
})();