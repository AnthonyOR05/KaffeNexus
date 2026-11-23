// KaffeNexus — pantalla de Pago (pago.html)
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral(null);

  const $ = id => document.getElementById(id);
  const usuario = Auth.usuarioActual();
  const resumen = Carrito.resumen();
  if(resumen.items.length === 0){ location.replace('carrito.html'); return; }

  const direccion = KN.leer('kn-direccion-activa', null);
  const campoMetodo = $('metodo'), aviso = $('aviso-pago'), boton = $('btn-pagar');
  const metodos = MetodosPago.delUsuario(usuario.id).concat([MetodosPago.EFECTIVO]);

  // ---------- Dirección ----------
  $('direccion-texto').textContent = direccion ? direccion.texto : 'Aún no has elegido una dirección de entrega.';
  $('enlace-direccion').textContent = direccion ? 'Cambiar dirección' : 'Elegir dirección';

  // ---------- Métodos de pago ----------
  $('lista-metodos').innerHTML = metodos.map(m =>
    '<label class="dir-opcion"><input type="radio" name="metodo" value="' + KN.esc(m.id) + '">' +
    '<span>' + KN.esc(MetodosPago.etiqueta(m)) + '<small>' + MetodosPago.detalle(m) + '</small></span></label>'
  ).join('');
  $('lista-metodos').addEventListener('change', () => KN.limpiarError(campoMetodo));

  // ---------- Resumen ----------
  $('pago-cafeteria').textContent = 'Pedido de ' + resumen.items[0].cafeteriaNombre;
  $('pago-items').innerHTML = resumen.items.map(i =>
    '<li><span>' + i.cantidad + ' × ' + KN.esc(i.nombre) + '</span><span>' + Componentes.moneda(i.precioUnit * i.cantidad) + '</span></li>'
  ).join('');
  $('p-subtotal').textContent = Componentes.moneda(resumen.subtotal);
  $('fila-descuento').hidden = !(resumen.descuento > 0);
  $('p-descuento').textContent = '−' + Componentes.moneda(resumen.descuento);
  $('p-envio').textContent = Componentes.moneda(resumen.envio);
  $('p-total').textContent = Componentes.moneda(resumen.total);
  boton.textContent = 'Pagar ' + Componentes.moneda(resumen.total);

  // Pasarela de pago simulada: la tarjeta terminada en 0002 siempre es rechazada
  function pasarela(metodo){
    return new Promise(function(resolver){
      setTimeout(function(){
        if(metodo.tipo === 'Tarjeta' && metodo.terminacion === '0002'){
          resolver({ aprobado: false, mensaje: 'El banco rechazó el pago (fondos insuficientes). Elige otro método de pago.' });
        }else{
          resolver({ aprobado: true });
        }
      }, 1200);
    });
  }

  $('form-pago').addEventListener('submit', async function(e){
    e.preventDefault();
    aviso.textContent = '';

    const marcado = this.querySelector('input[name="metodo"]:checked');
    if(!marcado){
      KN.mostrarError(campoMetodo, 'Favor de elegir un método de pago');
      this.querySelector('input[name="metodo"]').focus();
      return;
    }
    if(!direccion){
      aviso.textContent = 'Favor de elegir una dirección de entrega antes de pagar.';
      return;
    }

    const metodo = metodos.find(m => m.id === marcado.value);
    boton.disabled = true;
    $('estado-pago').textContent = 'Procesando pago…';
    const respuesta = await pasarela(metodo);
    $('estado-pago').textContent = '';

    if(!respuesta.aprobado){
      aviso.textContent = respuesta.mensaje;
      boton.disabled = false;
      return;
    }

    // Pago aprobado: se crea el pedido y se vacía el carrito
    const pedido = Pedidos.crear({
      usuarioId: usuario.id,
      cafeteriaId: resumen.items[0].cafeteriaId,
      cafeteriaNombre: resumen.items[0].cafeteriaNombre,
      items: resumen.items,
      subtotal: resumen.subtotal, descuento: resumen.descuento, envio: resumen.envio, total: resumen.total,
      codigo: resumen.codigo,
      direccion: direccion.texto,
      metodoPago: MetodosPago.etiqueta(metodo)
    });
    Carrito.registrarUso(resumen.codigo);
    Carrito.vaciar();
    location.href = 'confirmacion.html?id=' + encodeURIComponent(pedido.id);
  });
})();