// KaffeNexus — pantalla de la cafetería con su menú (cafeteria.html)
// Incluye el panel del producto (imagen, descripción, precio y personalización).
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral(null);

  const $ = id => document.getElementById(id);
  const MAX = Carrito.MAX_POR_PRODUCTO;

  // ---------- Cafetería elegida ----------
  const params = new URLSearchParams(location.search);
  const cafeteria = DATOS.cafeterias.find(c => String(c.id) === params.get('id'));
  if(!cafeteria){
    $('menu-contenido').hidden = true;
    $('sin-cafeteria').hidden = false;
    $('mensaje-cafeteria').textContent = 'Favor de elegir una cafetería';
    return;
  }
  const sucursal = cafeteria.sucursales.find(s => String(s.id) === params.get('sucursal')) || cafeteria.sucursales[0];
  document.title = cafeteria.nombre + ' — KaffeNexus';
  $('cafe-nombre').textContent = cafeteria.nombre;
  $('cafe-meta').textContent = sucursal.colonia + ' · ' + cafeteria.tipos.join(' · ') + ' · ' +
    sucursal.distanciaKm.toFixed(1) + ' km · ★ ' + sucursal.calificacion.toFixed(1);

  // ---------- Menú agrupado en secciones ----------
  const productos = DATOS.productos.filter(p => p.cafeteriaId === cafeteria.id);
  const seccionDe = p => !p.bebida ? 'Panadería' : (p.fria ? 'Bebidas frías' : 'Bebidas calientes');

  $('menu').innerHTML = ['Bebidas calientes', 'Bebidas frías', 'Panadería'].map(function(nombre){
    const lista = productos.filter(p => seccionDe(p) === nombre);
    if(!lista.length) return '';
    return '<section><h2 class="section-title">' + nombre + '</h2><div class="product-grid">' +
      lista.map(p =>
        '<button type="button" class="product-card" data-id="' + p.id + '">' +
        '<span class="pc-nombre">' + KN.esc(p.nombre) + '</span>' +
        '<span class="pc-desc">' + KN.esc(p.descripcion) + '</span>' +
        '<span class="pc-precio">' + Componentes.moneda(p.precio) + '</span></button>'
      ).join('') + '</div></section>';
  }).join('');

  $('menu').addEventListener('click', function(e){
    const tarjeta = e.target.closest('.product-card');
    if(tarjeta) abrirProducto(Number(tarjeta.dataset.id));
  });

  // ---------- Panel del producto ----------
  const dlg = $('dlg-producto'), form = $('form-producto');
  const campoTamano = $('tamano'), campoCantidad = $('cantidad');
  const O = DATOS.opciones;
  let sel = null;   // selección actual del cliente

  const buscar = (lista, id) => lista.find(o => o.id === id);
  const extraDe = (lista, id) => { const o = buscar(lista, id); return o ? o.extra : 0; };

  function radios(nombre, lista, marcado){
    return lista.map(o =>
      '<label class="opcion"><input type="radio" name="' + nombre + '" value="' + o.id + '"' +
      (o.id === marcado ? ' checked' : '') + '><span>' + KN.esc(o.nombre) +
      (o.extra ? '<small>+' + Componentes.moneda(o.extra) + '</small>' : '') + '</span></label>'
    ).join('');
  }

  function precioUnitario(){
    return sel.producto.precio + extraDe(O.tamanos, sel.tamano) +
      extraDe(O.leches, sel.leche) + extraDe(O.endulzantes, sel.endulzante);
  }

  function pintarTotal(){
    campoCantidad.textContent = sel.cantidad;
    $('menos').disabled = sel.cantidad <= 1;
    $('mas').disabled = sel.cantidad >= MAX;
    $('prod-total').textContent = Componentes.moneda(precioUnitario() * sel.cantidad);
  }

  function abrirProducto(id){
    const p = productos.find(x => x.id === id);
    if(!p) return;
    sel = { producto: p, tamano: null, leche: 'entera', endulzante: 'azucar', cantidad: 1 };
    $('prod-nombre').textContent = p.nombre;
    $('prod-descripcion').textContent = p.descripcion;
    $('prod-precio').textContent = Componentes.moneda(p.precio);
    $('prod-opciones').hidden = !p.bebida;
    $('op-tamano').innerHTML = radios('tamano', O.tamanos, null);
    $('op-leche').innerHTML = radios('leche', O.leches, sel.leche);
    $('op-endulzante').innerHTML = radios('endulzante', O.endulzantes, sel.endulzante);
    KN.limpiarError(campoTamano);
    KN.limpiarError(campoCantidad);
    pintarTotal();
    dlg.showModal();
  }

  form.addEventListener('change', function(e){
    if(e.target.name === 'tamano'){ sel.tamano = e.target.value; KN.limpiarError(campoTamano); }
    if(e.target.name === 'leche') sel.leche = e.target.value;
    if(e.target.name === 'endulzante') sel.endulzante = e.target.value;
    pintarTotal();
  });
  $('menos').addEventListener('click', () => { if(sel.cantidad > 1) sel.cantidad--; KN.limpiarError(campoCantidad); pintarTotal(); });
  $('mas').addEventListener('click', () => { if(sel.cantidad < MAX) sel.cantidad++; KN.limpiarError(campoCantidad); pintarTotal(); });
  $('prod-cerrar').addEventListener('click', () => dlg.close());

  // ---------- Agregar al carrito ----------
  const dlgConflicto = $('dlg-conflicto');
  let pendiente = null;   // línea que espera la confirmación de vaciar el carrito

  function avisar(texto){
    const aviso = $('estado-carrito');
    aviso.textContent = texto;
    clearTimeout(avisar.temporizador);
    avisar.temporizador = setTimeout(() => { aviso.textContent = ''; }, 6000);
  }

  function guardarLinea(linea){
    const r = Carrito.agregar(linea);
    if(!r.ok){ KN.mostrarError(campoCantidad, r.mensaje); return; }
    if(dlg.open) dlg.close();
    avisar('Se agregó ' + linea.cantidad + ' × ' + linea.nombre + ' al carrito.');
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    const p = sel.producto;
    if(p.bebida && !sel.tamano){
      KN.mostrarError(campoTamano, 'Favor de elegir el tamaño');
      form.querySelector('input[name="tamano"]').focus();
      return;
    }
    const linea = {
      productoId: p.id, cafeteriaId: cafeteria.id, cafeteriaNombre: cafeteria.nombre,
      nombre: p.nombre, categoria: p.categoria, fria: p.fria,
      tamano: p.bebida ? buscar(O.tamanos, sel.tamano).nombre : '',
      leche: p.bebida ? buscar(O.leches, sel.leche).nombre : '',
      endulzante: p.bebida ? buscar(O.endulzantes, sel.endulzante).nombre : '',
      cantidad: sel.cantidad, precioUnit: precioUnitario()
    };
    // Cada pedido es de una sola cafetería
    const enCarrito = Carrito.cafeteriaId();
    if(enCarrito !== null && enCarrito !== cafeteria.id){
      pendiente = linea;
      $('conf-texto').textContent = 'Tu carrito tiene productos de ' + Carrito.obtener()[0].cafeteriaNombre +
        '. Cada pedido solo puede ser de una cafetería. ¿Quieres vaciarlo para agregar este producto?';
      dlgConflicto.showModal();
      return;
    }
    guardarLinea(linea);
  });

  $('conf-cancelar').addEventListener('click', () => { pendiente = null; dlgConflicto.close(); });
  $('conf-vaciar').addEventListener('click', function(){
    Carrito.vaciar();
    dlgConflicto.close();
    guardarLinea(pendiente);
    pendiente = null;
  });
})();