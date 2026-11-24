// KaffeNexus — seguimiento del pedido (seguimiento.html?id=...)
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral('pedidos');

  const $ = id => document.getElementById(id);
  const pedido = Pedidos.obtener(new URLSearchParams(location.search).get('id'));

  if(!pedido){
    $('seg-contenido').hidden = true;
    $('seg-nada').hidden = false;
    return;
  }

  // ---------- Datos fijos del pedido ----------
  $('seg-numero').textContent = pedido.numero;
  $('seg-cafeteria').textContent = pedido.cafeteriaNombre;
  $('seg-items').innerHTML = pedido.items.map(i =>
    '<li><span>' + i.cantidad + ' × ' + KN.esc(i.nombre) + '</span><span>' +
    Componentes.moneda(i.precioUnit * i.cantidad) + '</span></li>').join('');
  $('seg-direccion').textContent = pedido.direccion;
  $('seg-metodo').textContent = pedido.metodoPago;
  $('seg-total').textContent = Componentes.moneda(pedido.total);

  const horaDe = iso => new Date(iso).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  let temporizador = null;

  // ---------- Pintar el estado ----------
  function pintarAvance(){
    const avance = Estados.avanceEntrega(pedido);
    const km = (Estados.DISTANCIA_KM * (1 - avance)).toFixed(1);
    const minutos = Math.max(1, Math.ceil(Estados.MINUTOS_ENTREGA * (1 - avance)));
    $('avance').value = Math.round(avance * 100);
    $('avance-texto').textContent = avance >= 1
      ? 'Tu repartidor está llegando a tu dirección.'
      : 'Tu repartidor está a ' + km + ' km de tu dirección. Llega en aproximadamente ' + minutos + ' min.';
  }

  function pintar(){
    const cancelado = pedido.estado === 'Cancelado';
    const indice = Estados.FLUJO.indexOf(pedido.estado);
    $('estado-actual').textContent = pedido.estado;

    $('lista-pasos').hidden = cancelado;
    $('lista-pasos').innerHTML = Estados.FLUJO.map(function(estado, i){
      const cambio = pedido.cambios.find(c => c.estado === estado);
      const clases = 'paso' + (i <= indice ? ' hecho' : ' pendiente') + (i === indice ? ' actual' : '');
      return '<li class="' + clases + '"' + (i === indice ? ' aria-current="step"' : '') + '>' +
        '<span class="marca" aria-hidden="true">' + (i <= indice ? '✓' : i + 1) + '</span>' +
        '<div><strong>' + estado + '</strong><small>' + (cambio ? horaDe(cambio.hora) : 'Pendiente') + '</small></div></li>';
    }).join('');

    const enCamino = pedido.estado === 'En camino';
    $('bloque-entrega').hidden = !enCamino;
    if(enCamino) pintarAvance();

    $('btn-cancelar').hidden = !Estados.EN_CURSO.includes(pedido.estado);
    $('mensaje-final').textContent =
      pedido.estado === 'Entregado' ? '¡Tu pedido fue entregado! Disfruta tu café.' :
      cancelado ? 'Este pedido fue cancelado.' : '';
  }

  // ---------- Notificaciones de cambio de estado ----------
  let ocultarAviso = null;
  function notificar(nuevos){
    if(!nuevos.length || !Estados.avisosActivados()) return;
    const aviso = $('toast');
    aviso.textContent = 'Notificación: tu pedido ' + pedido.numero + ' ahora está ' +
      nuevos[nuevos.length - 1].toLowerCase() + '.';
    aviso.hidden = false;
    clearTimeout(ocultarAviso);
    ocultarAviso = setTimeout(() => { aviso.hidden = true; }, 8000);
  }

  function actualizar(){
    const nuevos = Estados.actualizar(pedido);
    if(nuevos.length){ pintar(); notificar(nuevos); }
    else if(pedido.estado === 'En camino') pintarAvance();
    if(!Estados.EN_CURSO.includes(pedido.estado)) clearInterval(temporizador);
  }

  // ---------- Cancelar pedido ----------
  const dlgCancelar = $('dlg-cancelar');
  const mensajeNoCancelable = () =>
    'El pedido ya no se puede cancelar: ya está ' + pedido.estado.toLowerCase() + '.';

  $('btn-cancelar').addEventListener('click', function(){
    $('aviso-cancelar').textContent = '';
    actualizar();
    if(!Estados.puedeCancelarse(pedido)){
      $('aviso-cancelar').textContent = mensajeNoCancelable();
      return;
    }
    dlgCancelar.returnValue = '';
    dlgCancelar.showModal();
  });

  dlgCancelar.addEventListener('close', function(){
    if(dlgCancelar.returnValue !== 'ok') return;
    actualizar();   // el estado pudo cambiar mientras el cuadro estaba abierto
    if(!Estados.puedeCancelarse(pedido)){
      pintar();
      $('aviso-cancelar').textContent = mensajeNoCancelable();
      return;
    }
    Estados.cancelar(pedido);
    clearInterval(temporizador);
    pintar();
  });

  // ---------- Arranque ----------
  const pendientes = Estados.actualizar(pedido);   // cambios ocurridos mientras no estaba en la pantalla
  pintar();
  notificar(pendientes);
  if(Estados.EN_CURSO.includes(pedido.estado)) temporizador = setInterval(actualizar, 1000);
})();