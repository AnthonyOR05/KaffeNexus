// KaffeNexus — confirmación del pedido (confirmacion.html)
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral(null);

  const $ = id => document.getElementById(id);
  const pedido = Pedidos.obtener(new URLSearchParams(location.search).get('id'));

  if(!pedido){
    $('conf-contenido').hidden = true;
    $('conf-nada').hidden = false;
    return;
  }
  $('conf-numero').textContent = pedido.numero;
  $('d-cafeteria').textContent = pedido.cafeteriaNombre;
  $('d-direccion').textContent = pedido.direccion;
  $('d-metodo').textContent = pedido.metodoPago;
  $('d-total').textContent = Componentes.moneda(pedido.total);
  $('d-estado').textContent = pedido.estado;
  $('ver-seguimiento').href = 'seguimiento.html?id=' + encodeURIComponent(pedido.id);
  $('conf-titulo').focus();
})();