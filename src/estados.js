// KaffeNexus — estados del pedido (simulados en el navegador)
// Flujo: Recibido → En preparación → En camino → Entregado. También existe "Cancelado".
// El estado se calcula con el tiempo transcurrido desde que se creó el pedido.
const Estados = {
  FLUJO: ['Recibido', 'En preparación', 'En camino', 'Entregado'],
  EN_CURSO: ['Recibido', 'En preparación', 'En camino'],

  // Segundos que dura cada estado en la demostración (en un sistema real lo decide la cafetería)
  DURACION: { 'Recibido': 30, 'En preparación': 45, 'En camino': 60 },
  // Distancia inicial y tiempo estimado de la entrega simulada
  DISTANCIA_KM: 3,
  MINUTOS_ENTREGA: 15,

  _segundosTranscurridos(pedido){
    return (Date.now() - new Date(pedido.creado).getTime()) / 1000;
  },

  // Estado que corresponde al tiempo transcurrido
  porTiempo(pedido){
    let restante = Estados._segundosTranscurridos(pedido);
    for(const estado of Estados.EN_CURSO){
      if(restante < Estados.DURACION[estado]) return estado;
      restante -= Estados.DURACION[estado];
    }
    return 'Entregado';
  },

  // Avance (de 0 a 1) del tramo "En camino"
  avanceEntrega(pedido){
    const enCamino = Estados._segundosTranscurridos(pedido) -
      (Estados.DURACION['Recibido'] + Estados.DURACION['En preparación']);
    return Math.min(1, Math.max(0, enCamino / Estados.DURACION['En camino']));
  },

  guardar(pedido){
    const lista = KN.leer('kn-pedidos', []).map(p => p.id === pedido.id ? pedido : p);
    KN.guardar('kn-pedidos', lista);
  },

  // Pone al día el pedido. Devuelve la lista de estados nuevos (cada uno genera una notificación)
  actualizar(pedido){
    if(!Estados.EN_CURSO.includes(pedido.estado)) return [];
    const objetivo = Estados.FLUJO.indexOf(Estados.porTiempo(pedido));
    const actual = Estados.FLUJO.indexOf(pedido.estado);
    const nuevos = [];
    const inicio = new Date(pedido.creado).getTime();
    for(let i = actual + 1; i <= objetivo; i++){
      const estado = Estados.FLUJO[i];
      const acumulado = Estados.FLUJO.slice(0, i).reduce((suma, e) => suma + Estados.DURACION[e], 0);
      pedido.cambios.push({ estado: estado, hora: new Date(inicio + acumulado * 1000).toISOString() });
      pedido.estado = estado;
      nuevos.push(estado);
    }
    if(nuevos.length) Estados.guardar(pedido);
    return nuevos;
  },

  // Solo se puede cancelar mientras el estado sea "Recibido"
  puedeCancelarse(pedido){ return pedido.estado === 'Recibido'; },

  cancelar(pedido){
    pedido.estado = 'Cancelado';
    pedido.cambios.push({ estado: 'Cancelado', hora: new Date().toISOString() });
    Estados.guardar(pedido);
  },

  // ¿El usuario tiene activados los avisos de estado de pedido? (se configuran en Perfil)
  avisosActivados(){
    const usuario = Auth.usuarioActual();
    const preferencias = usuario ? KN.leer('kn-notif-' + usuario.id, {}) : {};
    return preferencias.estadoPedido !== false;
  }
};