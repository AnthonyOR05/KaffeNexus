// KaffeNexus — lógica del carrito y de los códigos promocionales
// El carrito es una lista de líneas guardada en localStorage. Cada pedido es de una sola cafetería.
const Carrito = {
  CLAVE: 'kn-carrito',
  CLAVE_PROMO: 'kn-promo',
  MAX_POR_PRODUCTO: 10,

  obtener(){ return KN.leer(Carrito.CLAVE, []); },

  guardar(items){
    KN.guardar(Carrito.CLAVE, items);
    if(items.length === 0) KN.borrar(Carrito.CLAVE_PROMO);
    KN.actualizarContador();
  },

  vaciar(){ Carrito.guardar([]); },

  cafeteriaId(){
    const items = Carrito.obtener();
    return items.length ? items[0].cafeteriaId : null;
  },

  // Unidades de un producto sumando todas sus variantes (tamaño, leche, endulzante)
  unidadesDe(productoId){
    return Carrito.obtener()
      .filter(i => i.productoId === productoId)
      .reduce((suma, i) => suma + i.cantidad, 0);
  },

  _llave(linea){
    return [linea.productoId, linea.tamano, linea.leche, linea.endulzante].join('|');
  },

  // Agrega una línea. Devuelve { ok, mensaje }
  agregar(linea){
    const yaTiene = Carrito.unidadesDe(linea.productoId);
    if(yaTiene + linea.cantidad > Carrito.MAX_POR_PRODUCTO){
      return { ok: false, mensaje: yaTiene > 0
        ? 'Máximo ' + Carrito.MAX_POR_PRODUCTO + ' unidades por producto. Ya tienes ' + yaTiene + ' en el carrito.'
        : 'Máximo ' + Carrito.MAX_POR_PRODUCTO + ' unidades por producto.' };
    }
    const items = Carrito.obtener();
    linea.llave = Carrito._llave(linea);
    const existente = items.find(i => i.llave === linea.llave);
    if(existente) existente.cantidad += linea.cantidad;
    else items.push(linea);
    Carrito.guardar(items);
    return { ok: true };
  },

  cambiarCantidad(llave, cantidad){
    const items = Carrito.obtener();
    const linea = items.find(i => i.llave === llave);
    if(!linea) return { ok: false, mensaje: '' };
    const otras = Carrito.unidadesDe(linea.productoId) - linea.cantidad;
    if(cantidad < 1) return { ok: false, mensaje: 'La cantidad mínima es 1. Usa Eliminar para quitar el producto.' };
    if(otras + cantidad > Carrito.MAX_POR_PRODUCTO){
      return { ok: false, mensaje: 'Máximo ' + Carrito.MAX_POR_PRODUCTO + ' unidades por producto.' };
    }
    linea.cantidad = cantidad;
    Carrito.guardar(items);
    return { ok: true };
  },

  eliminar(llave){
    Carrito.guardar(Carrito.obtener().filter(i => i.llave !== llave));
  },

  // ---------- Códigos promocionales ----------
  _redondear(n){ return Math.round(n * 100) / 100; },

  _descuentoDe(promo, items){
    if(!promo) return 0;
    if(promo.tipo === 'porcentaje'){
      const base = items
        .filter(i => !promo.soloFria || i.fria)
        .reduce((suma, i) => suma + i.precioUnit * i.cantidad, 0);
      return Carrito._redondear(base * promo.valor / 100);
    }
    if(promo.tipo === 'dosPorUno'){
      // Por cada par de unidades de la categoría, la más barata sale gratis
      const precios = [];
      items.filter(i => i.categoria === promo.categoria)
        .forEach(i => { for(let k = 0; k < i.cantidad; k++) precios.push(i.precioUnit); });
      precios.sort((a, b) => a - b);
      return precios.slice(0, Math.floor(precios.length / 2)).reduce((suma, p) => suma + p, 0);
    }
    return 0;
  },

  // Valida y guarda un código. Devuelve { ok, mensaje }
  aplicarCodigo(texto){
    const codigo = texto.trim().toUpperCase();
    const promo = DATOS.promociones.find(p => p.codigo === codigo);
    if(!promo) return { ok: false, mensaje: 'El código no es válido.' };

    const usuario = Auth.usuarioActual();
    if(usuario && Carrito.codigosUsados(usuario).includes(promo.codigo)){
      return { ok: false, mensaje: 'Este código ya se usó.' };
    }
    if(promo.dias && !promo.dias.includes(new Date().getDay())){
      return { ok: false, mensaje: 'Este código solo es válido ' + promo.textoDias + '.' };
    }
    const items = Carrito.obtener();
    if(promo.soloFria && !items.some(i => i.fria)){
      return { ok: false, mensaje: 'Este código aplica solo a bebidas frías y tu carrito no tiene ninguna.' };
    }
    if(promo.tipo === 'dosPorUno'){
      const unidades = items.filter(i => i.categoria === promo.categoria).reduce((s, i) => s + i.cantidad, 0);
      if(unidades < 2) return { ok: false, mensaje: 'Este código necesita al menos 2 ' + promo.categoria + ' en el carrito.' };
    }
    KN.guardar(Carrito.CLAVE_PROMO, promo.codigo);
    return { ok: true };
  },

  quitarCodigo(){ KN.borrar(Carrito.CLAVE_PROMO); },

  // Códigos de un solo uso (como FIRST30) que el usuario ya ocupó
  codigosUsados(usuario){
    return usuario.codigosUsados.concat(KN.leer('kn-usados-' + usuario.id, []));
  },
  registrarUso(codigo){
    const usuario = Auth.usuarioActual();
    const promo = DATOS.promociones.find(p => p.codigo === codigo);
    if(!usuario || !promo || !promo.unUso) return;
    const usados = KN.leer('kn-usados-' + usuario.id, []);
    if(!usados.includes(codigo)){ usados.push(codigo); KN.guardar('kn-usados-' + usuario.id, usados); }
  },

  // Totales del pedido
  resumen(){
    const items = Carrito.obtener();
    const subtotal = items.reduce((suma, i) => suma + i.precioUnit * i.cantidad, 0);
    const codigo = KN.leer(Carrito.CLAVE_PROMO, null);
    const promo = DATOS.promociones.find(p => p.codigo === codigo) || null;
    const descuento = Carrito._descuentoDe(promo, items);
    const envio = items.length ? DATOS.costoEnvio : 0;
    return { items, subtotal, codigo, promo, descuento, envio, total: subtotal - descuento + envio };
  }
};