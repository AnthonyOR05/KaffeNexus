// KaffeNexus — pantalla del carrito (carrito.html)
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral(null);

  const $ = id => document.getElementById(id);
  const moneda = Componentes.moneda;
  const campoCodigo = $('codigo');
  let foco = null;   // { llave, accion } para devolver el foco tras repintar

  function pintar(){
    const r = Carrito.resumen();
    const hayProductos = r.items.length > 0;
    $('carrito-vacio').hidden = hayProductos;
    $('carrito-contenido').hidden = !hayProductos;
    if(!hayProductos) return;

    $('carrito-cafeteria').textContent = 'Pedido de ' + r.items[0].cafeteriaNombre;
    $('enlace-menu').href = 'cafeteria.html?id=' + r.items[0].cafeteriaId;

    $('lista-carrito').innerHTML = r.items.map(function(i){
      const detalle = [i.tamano, i.leche, i.endulzante].filter(Boolean).join(' · ');
      const alLimite = Carrito.unidadesDe(i.productoId) >= Carrito.MAX_POR_PRODUCTO;
      return '<li class="cart-item" data-llave="' + KN.esc(i.llave) + '">' +
        '<div class="ci-info"><h3>' + KN.esc(i.nombre) + '</h3>' +
        (detalle ? '<p class="meta">' + KN.esc(detalle) + '</p>' : '') +
        '<p class="meta">' + moneda(i.precioUnit) + ' c/u</p></div>' +
        '<div class="stepper">' +
          '<button type="button" data-accion="menos" aria-label="Quitar una unidad de ' + KN.esc(i.nombre) + '"' + (i.cantidad <= 1 ? ' disabled' : '') + '>−</button>' +
          '<output aria-label="Cantidad">' + i.cantidad + '</output>' +
          '<button type="button" data-accion="mas" aria-label="Agregar una unidad de ' + KN.esc(i.nombre) + '"' + (alLimite ? ' disabled' : '') + '>+</button>' +
        '</div>' +
        '<div class="ci-total">' + moneda(i.precioUnit * i.cantidad) + '</div>' +
        '<button type="button" class="link-btn" data-accion="eliminar" aria-label="Eliminar ' + KN.esc(i.nombre) + ' del carrito">Eliminar</button>' +
        '</li>';
    }).join('');

    // Resumen
    $('r-subtotal').textContent = moneda(r.subtotal);
    $('fila-descuento').hidden = !(r.descuento > 0);
    $('r-descuento').textContent = '−' + moneda(r.descuento);
    $('r-envio').textContent = moneda(r.envio);
    $('r-total').textContent = moneda(r.total);

    // Estado del código promocional
    const aplicado = Boolean(r.codigo);
    campoCodigo.readOnly = aplicado;
    if(aplicado) campoCodigo.value = r.codigo;
    $('btn-aplicar').hidden = aplicado;
    $('btn-quitar-codigo').hidden = !aplicado;
    KN.limpiarError(campoCodigo);
    if(aplicado && r.descuento > 0){
      const detallePromo = r.promo.descripcion.charAt(0).toLowerCase() + r.promo.descripcion.slice(1);
      $('codigo-ok').textContent = 'Código ' + r.codigo + ' aplicado: ' + detallePromo + '.';
    }else if(aplicado){
      $('codigo-ok').textContent = '';
      KN.mostrarError(campoCodigo, 'El código ya no aplica a los productos de tu carrito.');
    }else{
      $('codigo-ok').textContent = '';
    }

    // Devuelve el foco al botón que se usó
    if(foco){
      const fila = Array.from(document.querySelectorAll('.cart-item')).find(li => li.dataset.llave === foco.llave);
      const boton = fila && fila.querySelector('[data-accion="' + foco.accion + '"]:not(:disabled)');
      if(boton) boton.focus();
      foco = null;
    }
  }

  $('lista-carrito').addEventListener('click', function(e){
    const boton = e.target.closest('[data-accion]');
    if(!boton) return;
    const llave = boton.closest('.cart-item').dataset.llave;
    const linea = Carrito.obtener().find(i => i.llave === llave);
    $('aviso-carrito').textContent = '';
    foco = { llave: llave, accion: boton.dataset.accion };

    if(boton.dataset.accion === 'eliminar'){
      foco = null;
      Carrito.eliminar(llave);
    }else{
      const nueva = linea.cantidad + (boton.dataset.accion === 'mas' ? 1 : -1);
      const r = Carrito.cambiarCantidad(llave, nueva);
      if(!r.ok) $('aviso-carrito').textContent = r.mensaje;
    }
    pintar();
  });

  $('form-codigo').addEventListener('submit', function(e){
    e.preventDefault();
    $('codigo-ok').textContent = '';
    if(campoCodigo.value.trim() === ''){
      KN.mostrarError(campoCodigo, KN.MENSAJE_VACIO);
      campoCodigo.focus();
      return;
    }
    const r = Carrito.aplicarCodigo(campoCodigo.value);
    if(!r.ok){ KN.mostrarError(campoCodigo, r.mensaje); campoCodigo.focus(); return; }
    pintar();
  });
  campoCodigo.addEventListener('input', () => KN.limpiarError(campoCodigo));

  $('btn-quitar-codigo').addEventListener('click', function(){
    Carrito.quitarCodigo();
    campoCodigo.value = '';
    pintar();
    campoCodigo.focus();
  });

  pintar();
})();