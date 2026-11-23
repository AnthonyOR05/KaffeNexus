// KaffeNexus — pantalla de Perfil (perfil.html)
// Secciones: datos personales, direcciones, métodos de pago, notificaciones y ayuda.
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral('perfil');

  const usuario = Auth.usuarioActual();
  const $ = id => document.getElementById(id);
  const esc = KN.esc;
  const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // ---------- Utilidades ----------
  function noVacio(campo){
    if(campo.value.trim() === ''){ KN.mostrarError(campo, KN.MENSAJE_VACIO); return false; }
    KN.limpiarError(campo);
    return true;
  }
  function limpiarAlEscribir(campos){
    campos.forEach(c => c.addEventListener('input', () => KN.limpiarError(c)));
  }
  const aviso = (id, texto) => { $(id).textContent = texto; };

  // Cuadro de confirmación reutilizable: devuelve una promesa con true/false
  const dlgConfirmar = $('dlg-confirmar');
  function confirmar(titulo, texto, textoBoton){
    return new Promise(function(resolver){
      $('conf-titulo').textContent = titulo;
      $('conf-texto').textContent = texto;
      $('conf-ok').textContent = textoBoton;
      dlgConfirmar.returnValue = '';
      dlgConfirmar.addEventListener('close', () => resolver(dlgConfirmar.returnValue === 'ok'), { once: true });
      dlgConfirmar.showModal();
    });
  }

  // =====================================================
  // 1. DATOS PERSONALES
  // =====================================================
  const CLAVE_PERFIL = 'kn-perfil-' + usuario.id;
  const nombre = $('nombre'), correo = $('correo');
  const guardado = Object.assign({ nombre: usuario.nombre, correo: usuario.correo }, KN.leer(CLAVE_PERFIL, {}));
  nombre.value = guardado.nombre;
  correo.value = guardado.correo;
  limpiarAlEscribir([nombre, correo]);

  $('form-datos').addEventListener('submit', function(e){
    e.preventDefault();
    aviso('ok-datos', '');
    const nombreOk = noVacio(nombre);
    let correoOk = noVacio(correo);
    if(correoOk && !FORMATO_CORREO.test(correo.value.trim())){
      KN.mostrarError(correo, 'Escribe un correo válido, por ejemplo tu@correo.com');
      correoOk = false;
    }
    if(!nombreOk || !correoOk){ (nombreOk ? correo : nombre).focus(); return; }   // no se guarda
    KN.guardar(CLAVE_PERFIL, { nombre: nombre.value.trim(), correo: correo.value.trim() });
    aviso('ok-datos', 'Tus datos se guardaron correctamente.');
  });

  // =====================================================
  // 2. DIRECCIONES (misma clave que usa la pantalla de Inicio)
  // =====================================================
  const CLAVE_DIRS = 'kn-direcciones', CLAVE_ACTIVA = 'kn-direccion-activa';
  const formDir = $('form-dir'), dirEtiqueta = $('dir-etiqueta'), dirTexto = $('dir-texto'), btnAgregarDir = $('btn-agregar-dir');
  let editandoDir = null;

  function direcciones(){
    let lista = KN.leer(CLAVE_DIRS, null);
    if(!lista){
      lista = DATOS.direcciones.filter(d => d.usuarioId === usuario.id);
      KN.guardar(CLAVE_DIRS, lista);
    }
    return lista;
  }

  function pintarDirecciones(){
    const lista = direcciones();
    $('lista-dirs').innerHTML = lista.length ? lista.map(d =>
      '<li class="item" data-id="' + d.id + '"><div class="item-info"><strong>' + esc(d.etiqueta) + '</strong>' +
      (d.predeterminada ? '<span class="etiqueta">Predeterminada</span>' : '') +
      '<p>' + esc(d.texto) + '</p></div><div class="item-acciones">' +
      (d.predeterminada ? '' : '<button type="button" class="link-btn" data-accion="predeterminar" aria-label="Hacer predeterminada la dirección ' + esc(d.etiqueta) + '">Hacer predeterminada</button>') +
      '<button type="button" class="link-btn" data-accion="editar" aria-label="Editar la dirección ' + esc(d.etiqueta) + '">Editar</button>' +
      '<button type="button" class="link-btn" data-accion="eliminar" aria-label="Eliminar la dirección ' + esc(d.etiqueta) + '">Eliminar</button>' +
      '</div></li>'
    ).join('') : '<li class="item"><div class="item-info"><p>Aún no tienes direcciones guardadas.</p></div></li>';
  }

  function abrirFormDir(d){
    editandoDir = d ? d.id : null;
    $('t-form-dir').textContent = d ? 'Editar dirección' : 'Nueva dirección';
    dirEtiqueta.value = d ? d.etiqueta : '';
    dirTexto.value = d ? d.texto : '';
    KN.limpiarError(dirEtiqueta);
    KN.limpiarError(dirTexto);
    formDir.hidden = false;
    btnAgregarDir.hidden = true;
    dirEtiqueta.focus();
  }
  function cerrarFormDir(){
    formDir.hidden = true;
    btnAgregarDir.hidden = false;
    editandoDir = null;
    btnAgregarDir.focus();
  }
  limpiarAlEscribir([dirEtiqueta, dirTexto]);
  btnAgregarDir.addEventListener('click', () => { aviso('ok-dirs', ''); abrirFormDir(null); });
  $('dir-cancelar').addEventListener('click', cerrarFormDir);

  formDir.addEventListener('submit', function(e){
    e.preventDefault();
    const etiquetaOk = noVacio(dirEtiqueta);
    let textoOk = noVacio(dirTexto);
    if(textoOk && dirTexto.value.trim().length < 10){
      KN.mostrarError(dirTexto, 'Escribe la dirección completa: calle, número y colonia.');
      textoOk = false;
    }
    if(!etiquetaOk || !textoOk){ (etiquetaOk ? dirTexto : dirEtiqueta).focus(); return; }

    const lista = direcciones();
    if(editandoDir){
      const d = lista.find(x => x.id === editandoDir);
      d.etiqueta = dirEtiqueta.value.trim();
      d.texto = dirTexto.value.trim();
      const activa = KN.leer(CLAVE_ACTIVA, null);
      if(activa && activa.id === d.id) KN.guardar(CLAVE_ACTIVA, d);   // mantiene la dirección de entrega al día
    }else{
      lista.push({ id: Date.now(), usuarioId: usuario.id, etiqueta: dirEtiqueta.value.trim(),
                   texto: dirTexto.value.trim(), predeterminada: lista.length === 0 });
    }
    KN.guardar(CLAVE_DIRS, lista);
    pintarDirecciones();
    cerrarFormDir();
    aviso('ok-dirs', 'La dirección se guardó correctamente.');
  });

  $('lista-dirs').addEventListener('click', async function(e){
    const boton = e.target.closest('[data-accion]');
    if(!boton) return;
    const id = Number(boton.closest('.item').dataset.id);
    const lista = direcciones();
    const d = lista.find(x => x.id === id);
    if(!d) return;
    aviso('ok-dirs', '');

    if(boton.dataset.accion === 'editar') abrirFormDir(d);

    if(boton.dataset.accion === 'predeterminar'){
      lista.forEach(x => { x.predeterminada = (x.id === id); });
      KN.guardar(CLAVE_DIRS, lista);
      KN.guardar(CLAVE_ACTIVA, d);   // la predeterminada también queda como dirección de entrega
      pintarDirecciones();
      aviso('ok-dirs', '«' + d.etiqueta + '» es ahora tu dirección predeterminada.');
      btnAgregarDir.focus();
    }

    if(boton.dataset.accion === 'eliminar'){
      const si = await confirmar('¿Eliminar dirección?', '«' + d.etiqueta + '»: ' + d.texto, 'Eliminar');
      if(!si) return;
      const resto = lista.filter(x => x.id !== id);
      if(d.predeterminada && resto.length) resto[0].predeterminada = true;
      KN.guardar(CLAVE_DIRS, resto);
      const activa = KN.leer(CLAVE_ACTIVA, null);
      if(activa && activa.id === id) KN.borrar(CLAVE_ACTIVA);
      pintarDirecciones();
      aviso('ok-dirs', 'La dirección se eliminó.');
      btnAgregarDir.focus();
    }
  });

  // =====================================================
  // 3. MÉTODOS DE PAGO (misma clave que usa la pantalla de Pago)
  // =====================================================
  // Por seguridad nunca se guarda el número completo: solo la marca, los últimos 4 dígitos y el vencimiento.
  const CLAVE_METODOS = 'kn-metodos';
  const formMet = $('form-metodo'), metNumero = $('met-numero'), metVence = $('met-vence'), btnAgregarMet = $('btn-agregar-metodo');

  function todosLosMetodos(){
    let lista = KN.leer(CLAVE_METODOS, null);
    if(!lista){
      lista = (DATOS.metodosPago || []).slice();
      KN.guardar(CLAVE_METODOS, lista);
    }
    return lista;
  }
  const misMetodos = () => todosLosMetodos().filter(m => m.usuarioId === usuario.id);

  function pintarMetodos(){
    const filas = misMetodos().map(m =>
      '<li class="item" data-id="' + esc(m.id) + '"><div class="item-info"><strong>' + esc(m.marca) + ' ···· ' + esc(m.terminacion) + '</strong>' +
      '<p>' + (m.vence ? 'Vence ' + esc(m.vence) : 'Tarjeta de crédito o débito') + '</p></div>' +
      '<div class="item-acciones"><button type="button" class="link-btn" data-accion="eliminar" aria-label="Eliminar la tarjeta ' +
      esc(m.marca) + ' terminada en ' + esc(m.terminacion) + '">Eliminar</button></div></li>');
    filas.push('<li class="item"><div class="item-info"><strong>Efectivo al recibir</strong><p>Siempre disponible. No se puede eliminar.</p></div></li>');
    $('lista-metodos').innerHTML = filas.join('');
  }

  // Algoritmo de Luhn: detecta números de tarjeta mal escritos
  function luhnValido(numero){
    let suma = 0, doble = false;
    for(let i = numero.length - 1; i >= 0; i--){
      let digito = Number(numero[i]);
      if(doble){ digito *= 2; if(digito > 9) digito -= 9; }
      suma += digito;
      doble = !doble;
    }
    return suma % 10 === 0;
  }
  function marcaDe(numero){
    if(/^4/.test(numero)) return 'Visa';
    if(/^5[1-5]/.test(numero)) return 'Mastercard';
    if(/^3[47]/.test(numero)) return 'American Express';
    return null;
  }

  limpiarAlEscribir([metNumero, metVence]);
  btnAgregarMet.addEventListener('click', () => {
    aviso('ok-metodos', '');
    KN.limpiarError(metNumero); KN.limpiarError(metVence);
    formMet.hidden = false; btnAgregarMet.hidden = true; metNumero.focus();
  });
  function cerrarFormMet(){
    formMet.reset();
    formMet.hidden = true; btnAgregarMet.hidden = false; btnAgregarMet.focus();
  }
  $('met-cancelar').addEventListener('click', cerrarFormMet);

  formMet.addEventListener('submit', function(e){
    e.preventDefault();
    const numeroOk = noVacio(metNumero);
    const venceOk = noVacio(metVence);
    let numero = '', marca = null, errorNumero = '', errorVence = '', mes = 0, anio = 0;

    if(numeroOk){
      numero = metNumero.value.replace(/[\s-]/g, '');
      marca = marcaDe(numero);
      if(!/^\d{15,16}$/.test(numero)) errorNumero = 'Escribe un número de tarjeta válido (15 o 16 dígitos).';
      else if(!luhnValido(numero)) errorNumero = 'El número de tarjeta no es válido. Revísalo e inténtalo de nuevo.';
      else if(!marca) errorNumero = 'Solo aceptamos tarjetas Visa, Mastercard o American Express.';
    }
    if(venceOk){
      const partes = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(metVence.value.trim());
      if(!partes) errorVence = 'Escribe la fecha como MM/AA, por ejemplo 08/29.';
      else{
        mes = Number(partes[1]); anio = 2000 + Number(partes[2]);
        if(new Date(anio, mes, 1) <= new Date()) errorVence = 'La tarjeta está vencida.';
      }
    }
    if(errorNumero) KN.mostrarError(metNumero, errorNumero);
    if(errorVence) KN.mostrarError(metVence, errorVence);
    if(!numeroOk || !venceOk || errorNumero || errorVence){
      (!numeroOk || errorNumero ? metNumero : metVence).focus();
      return;
    }

    const terminacion = numero.slice(-4);
    if(misMetodos().some(m => m.marca === marca && m.terminacion === terminacion)){
      KN.mostrarError(metNumero, 'Esa tarjeta ya está guardada.');
      metNumero.focus();
      return;
    }
    const lista = todosLosMetodos();
    lista.push({ id: 'm' + Date.now(), usuarioId: usuario.id, tipo: 'Tarjeta', marca: marca,
                 terminacion: terminacion, vence: ('0' + mes).slice(-2) + '/' + String(anio).slice(-2) });
    KN.guardar(CLAVE_METODOS, lista);
    pintarMetodos();
    cerrarFormMet();
    aviso('ok-metodos', 'Se agregó la tarjeta ' + marca + ' terminada en ' + terminacion + '.');
  });

  $('lista-metodos').addEventListener('click', async function(e){
    const boton = e.target.closest('[data-accion]');
    if(!boton) return;
    const id = boton.closest('.item').dataset.id;
    const metodo = misMetodos().find(m => m.id === id);
    if(!metodo) return;
    aviso('ok-metodos', '');
    const si = await confirmar('¿Eliminar método de pago?', metodo.marca + ' terminada en ' + metodo.terminacion, 'Eliminar');
    if(!si) return;
    KN.guardar(CLAVE_METODOS, todosLosMetodos().filter(m => m.id !== id));
    pintarMetodos();
    aviso('ok-metodos', 'El método de pago se eliminó.');
    btnAgregarMet.focus();
  });

  // =====================================================
  // 4. NOTIFICACIONES
  // =====================================================
  const TIPOS_AVISO = [
    ['estadoPedido', 'Estado de mis pedidos', 'Te avisamos cada vez que tu pedido cambie de estado'],
    ['promociones', 'Promociones y descuentos', 'Códigos y ofertas de las cafeterías'],
    ['recomendaciones', 'Recomendaciones', 'Cafeterías y bebidas según tus pedidos anteriores']
  ];
  const CLAVE_NOTIF = 'kn-notif-' + usuario.id;
  const preferencias = Object.assign({ estadoPedido: true, promociones: true, recomendaciones: false }, KN.leer(CLAVE_NOTIF, {}));

  $('lista-avisos').innerHTML = TIPOS_AVISO.map(t =>
    '<label class="switch"><span class="switch-texto"><strong>' + t[1] + '</strong><small>' + t[2] + '</small></span>' +
    '<input type="checkbox" role="switch" data-tipo="' + t[0] + '"' + (preferencias[t[0]] ? ' checked' : '') + '></label>'
  ).join('');

  $('lista-avisos').addEventListener('change', function(e){
    const caja = e.target;
    preferencias[caja.dataset.tipo] = caja.checked;
    KN.guardar(CLAVE_NOTIF, preferencias);
    const tipo = TIPOS_AVISO.find(t => t[0] === caja.dataset.tipo);
    aviso('ok-notif', 'Avisos de «' + tipo[1] + '» ' + (caja.checked ? 'activados.' : 'desactivados.'));
  });

  // =====================================================
  // 5. AYUDA: REPORTAR UN PROBLEMA
  // =====================================================
  const formRep = $('form-reporte'), repTexto = $('rep-texto'), btnReportar = $('btn-reportar');
  limpiarAlEscribir([repTexto]);

  btnReportar.addEventListener('click', () => {
    aviso('ok-ayuda', '');
    KN.limpiarError(repTexto);
    formRep.hidden = false; btnReportar.hidden = true; repTexto.focus();
  });
  $('rep-cancelar').addEventListener('click', () => {
    formRep.reset(); KN.limpiarError(repTexto);
    formRep.hidden = true; btnReportar.hidden = false; btnReportar.focus();
  });

  formRep.addEventListener('submit', function(e){
    e.preventDefault();
    if(!noVacio(repTexto)){ repTexto.focus(); return; }
    if(repTexto.value.trim().length < 10){
      KN.mostrarError(repTexto, 'Describe lo ocurrido con un poco más de detalle (mínimo 10 caracteres).');
      repTexto.focus();
      return;
    }
    const reportes = KN.leer('kn-reportes', []);
    const folio = 'R-' + (1000 + reportes.length + 1);
    reportes.push({ folio: folio, usuarioId: usuario.id, texto: repTexto.value.trim(), fecha: new Date().toISOString() });
    KN.guardar('kn-reportes', reportes);
    formRep.reset();
    formRep.hidden = true; btnReportar.hidden = false;
    aviso('ok-ayuda', 'Reporte enviado. Tu folio es ' + folio + '. Gracias por ayudarnos a mejorar.');
  });

  // ---------- Arranque ----------
  pintarDirecciones();
  pintarMetodos();
})();