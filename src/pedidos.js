// KaffeNexus — pedidos y métodos de pago (guardados en localStorage)
const Pedidos = {
  CLAVE: 'kn-pedidos',
  CLAVE_SECUENCIA: 'kn-secuencia-pedido',

  _todos(){ return KN.leer(Pedidos.CLAVE, []); },

  delUsuario(usuarioId){
    return Pedidos._todos().filter(p => p.usuarioId === usuarioId);
  },

  // Devuelve el pedido solo si pertenece al usuario con sesión
  obtener(id){
    const usuario = Auth.usuarioActual();
    return Pedidos._todos().find(p => p.id === id && usuario && p.usuarioId === usuario.id) || null;
  },

  // Crea un pedido nuevo con estado "Recibido" y número consecutivo
  crear(datos){
    const secuencia = KN.leer(Pedidos.CLAVE_SECUENCIA, 1000) + 1;
    KN.guardar(Pedidos.CLAVE_SECUENCIA, secuencia);
    const ahora = new Date().toISOString();
    const pedido = Object.assign({
      id: 'p' + secuencia,
      numero: 'KN-' + new Date().getFullYear() + '-' + secuencia,
      estado: 'Recibido',
      creado: ahora,
      cambios: [{ estado: 'Recibido', hora: ahora }],
      calificado: false
    }, datos);
    const lista = Pedidos._todos();
    lista.push(pedido);
    KN.guardar(Pedidos.CLAVE, lista);
    return pedido;
  }
};

const MetodosPago = {
  CLAVE: 'kn-metodos',
  EFECTIVO: { id: 'efectivo', tipo: 'Efectivo' },

  // Métodos guardados del usuario (la lista inicial sale de data.js)
  delUsuario(usuarioId){
    let lista = KN.leer(MetodosPago.CLAVE, null);
    if(!lista){
      lista = DATOS.metodosPago.slice();
      KN.guardar(MetodosPago.CLAVE, lista);
    }
    return lista.filter(m => m.usuarioId === usuarioId);
  },

  etiqueta(metodo){
    return metodo.tipo === 'Efectivo' ? 'Efectivo al recibir' : metodo.marca + ' ···· ' + metodo.terminacion;
  },
  detalle(metodo){
    return metodo.tipo === 'Efectivo' ? 'Pagas al repartidor cuando llegue tu pedido' : 'Tarjeta de crédito o débito';
  }
};