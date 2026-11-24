// KaffeNexus — calificar un pedido entregado (calificar.html?id=...)
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral('pedidos');

  const $ = id => document.getElementById(id);
  const ETIQUETAS = ['Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente'];
  const pedido = Pedidos.obtener(new URLSearchParams(location.search).get('id'));

  // ---------- Casos en los que no se puede calificar ----------
  function mostrarMensaje(texto, href, textoEnlace){
    $('cal-contenido').hidden = true;
    $('cal-mensaje').hidden = false;
    $('cal-mensaje-texto').textContent = texto;
    $('cal-mensaje-enlace').href = href;
    $('cal-mensaje-enlace').textContent = textoEnlace;
  }

  if(!pedido){ mostrarMensaje('No encontramos ese pedido.', 'pedidos.html', 'Ir a Pedidos'); return; }
  Estados.actualizar(pedido);   // por si se entregó mientras estaba fuera de la pantalla
  if(pedido.estado === 'Cancelado'){
    mostrarMensaje('Los pedidos cancelados no se pueden calificar.', 'pedidos.html', 'Ir a Pedidos'); return;
  }
  if(pedido.estado !== 'Entregado'){
    mostrarMensaje('Solo puedes calificar pedidos que ya fueron entregados.',
      'seguimiento.html?id=' + encodeURIComponent(pedido.id), 'Ver seguimiento'); return;
  }

  // ---------- Datos del pedido ----------
  $('cal-numero').textContent = pedido.numero;
  $('cal-cafeteria').textContent = pedido.cafeteriaNombre;
  $('cal-items').innerHTML = pedido.items.map(i =>
    '<li><span>' + i.cantidad + ' × ' + KN.esc(i.nombre) + '</span><span>' +
    Componentes.moneda(i.precioUnit * i.cantidad) + '</span></li>').join('');

  // ---------- Resultado (después de calificar o si ya estaba calificado) ----------
  function mostrarResultado(titulo){
    $('cal-formulario').hidden = true;
    $('cal-resumen').hidden = true;
    $('cal-resultado').hidden = false;
    $('cal-resultado-titulo').textContent = titulo;
    const n = pedido.calificacion || 0;
    $('cal-resultado-estrellas').textContent = '★'.repeat(n) + '☆'.repeat(5 - n);
    $('cal-resultado-estrellas').setAttribute('aria-label', n + ' de 5 estrellas');
    $('cal-resultado-texto').textContent = n ? n + ' de 5 — ' + ETIQUETAS[n - 1] : 'Sin calificación';
    $('cal-resultado-comentario').textContent = pedido.comentario || '';
    $('cal-resultado-comentario').hidden = !pedido.comentario;
    $('cal-resultado-titulo').focus();
  }

  if(pedido.calificado){ mostrarResultado('Ya calificaste este pedido'); return; }

  // ---------- Estrellas ----------
  const lista = $('lista-estrellas'), campo = $('estrellas');
  lista.innerHTML = [1, 2, 3, 4, 5].map(n =>
    '<input type="radio" name="calificacion" id="estrella-' + n + '" value="' + n + '">' +
    '<label for="estrella-' + n + '"><span aria-hidden="true">☆</span>' +
    '<span class="solo-lector">' + n + (n === 1 ? ' estrella' : ' estrellas') + ' — ' + ETIQUETAS[n - 1] + '</span></label>'
  ).join('');

  const etiquetas = Array.from(lista.querySelectorAll('label'));
  const elegida = () => { const r = lista.querySelector('input:checked'); return r ? Number(r.value) : 0; };

  // Rellena las estrellas hasta "n" (la elegida, o la que se señala con el mouse)
  function pintarEstrellas(n){
    etiquetas.forEach(function(label, i){
      label.classList.toggle('llena', i < n);
      label.firstChild.textContent = i < n ? '★' : '☆';
    });
  }
  function pintarEtiqueta(){
    const n = elegida();
    $('cal-etiqueta').textContent = n ? n + ' de 5 — ' + ETIQUETAS[n - 1] : '';
  }

  lista.addEventListener('change', function(){
    KN.limpiarError(campo);
    pintarEstrellas(elegida());
    pintarEtiqueta();
  });
  lista.addEventListener('mouseover', function(e){
    const label = e.target.closest('label');
    if(label) pintarEstrellas(etiquetas.indexOf(label) + 1);
  });
  lista.addEventListener('mouseleave', () => pintarEstrellas(elegida()));
  pintarEstrellas(0);

  // ---------- Enviar ----------
  $('cal-formulario').addEventListener('submit', function(e){
    e.preventDefault();
    const n = elegida();
    if(!n){
      KN.mostrarError(campo, 'Favor de elegir una calificación');
      lista.querySelector('input').focus();
      return;
    }
    pedido.calificado = true;
    pedido.calificacion = n;
    pedido.comentario = $('comentario').value.trim();
    pedido.fechaCalificacion = new Date().toISOString();
    KN.guardar(Pedidos.CLAVE, KN.leer(Pedidos.CLAVE, []).map(p => p.id === pedido.id ? pedido : p));
    mostrarResultado('¡Gracias por tu calificación!');
  });
})();