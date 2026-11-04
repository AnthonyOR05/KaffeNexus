// KaffeNexus — pantalla de Inicio (app.html)
(function(){
  if(!Auth.exigirSesion()) return;
  const usuario = Auth.usuarioActual();
  const $ = id => document.getElementById(id);

  const CLAVE_DIRECCIONES = 'kn-direcciones';
  const CLAVE_ACTIVA = 'kn-direccion-activa';
  let tipoActivo = 'Todos';

  // ---------- Saludo y cierre de sesión ----------
  $('saludo').textContent = 'Hola, ' + usuario.nombre.split(' ')[0];
  $('btn-salir').addEventListener('click', function(){
    Auth.cerrarSesion();
    location.href = 'index.html';
  });

  // ---------- Dirección de entrega ----------
  const dialogo = $('dlg-direccion'), formDir = $('form-direccion'), inputNueva = $('dir-nueva');

  function direccionesGuardadas(){
    let lista = KN.leer(CLAVE_DIRECCIONES, null);
    if(!lista){
      lista = DATOS.direcciones.filter(d => d.usuarioId === usuario.id);
      KN.guardar(CLAVE_DIRECCIONES, lista);
    }
    return lista;
  }
  const direccionActiva = () => KN.leer(CLAVE_ACTIVA, null);

  function pintarDireccion(){
    const activa = direccionActiva();
    $('direccion-activa').textContent = activa ? activa.texto : 'Elige una dirección';
  }

  function abrirDialogo(){
    const activa = direccionActiva();
    KN.limpiarError(inputNueva);
    inputNueva.value = '';
    $('lista-direcciones').innerHTML = direccionesGuardadas().map(d =>
      '<label class="dir-opcion"><input type="radio" name="dir" value="' + d.id + '"' +
      (activa && activa.id === d.id ? ' checked' : '') + '>' +
      '<span>' + KN.esc(d.etiqueta) + '<small>' + KN.esc(d.texto) + '</small></span></label>'
    ).join('');
    $('dir-cancelar').hidden = !activa;   // sin dirección no se puede cancelar
    dialogo.showModal();
  }

  $('btn-direccion').addEventListener('click', abrirDialogo);
  $('dir-cancelar').addEventListener('click', () => dialogo.close());
  // Esc no cierra el cuadro mientras no exista una dirección elegida
  dialogo.addEventListener('cancel', e => { if(!direccionActiva()) e.preventDefault(); });
  // Escribir una dirección nueva deselecciona las guardadas y viceversa
  inputNueva.addEventListener('input', () => {
    KN.limpiarError(inputNueva);
    formDir.querySelectorAll('input[name="dir"]').forEach(r => r.checked = false);
  });
  $('lista-direcciones').addEventListener('change', () => { inputNueva.value = ''; KN.limpiarError(inputNueva); });

  formDir.addEventListener('submit', function(e){
    e.preventDefault();
    const texto = inputNueva.value.trim();
    const marcada = formDir.querySelector('input[name="dir"]:checked');
    let elegida = null;

    if(texto){
      if(texto.length < 10){
        KN.mostrarError(inputNueva, 'Escribe la dirección completa: calle, número y colonia.');
        return;
      }
      const lista = direccionesGuardadas();
      elegida = { id: Date.now(), usuarioId: usuario.id, etiqueta: 'Otra', texto: texto };
      lista.push(elegida);
      KN.guardar(CLAVE_DIRECCIONES, lista);
    }else if(marcada){
      elegida = direccionesGuardadas().find(d => String(d.id) === marcada.value);
    }

    if(!elegida){
      KN.mostrarError(inputNueva, KN.MENSAJE_VACIO);
      inputNueva.focus();
      return;
    }
    KN.guardar(CLAVE_ACTIVA, elegida);
    pintarDireccion();
    dialogo.close();
  });

  // ---------- Promociones ----------
  $('promos').innerHTML = DATOS.promociones.map(p =>
    '<article class="promo-card"><span class="promo-badge">' + KN.esc(p.codigo) + '</span>' +
    '<h3>' + KN.esc(p.titulo) + '</h3><p>' + KN.esc(p.descripcion) + '</p></article>'
  ).join('');

  // ---------- Sucursales ----------
  const todasLasSucursales = () => DATOS.cafeterias.flatMap(c =>
    c.sucursales.map(s => Object.assign({}, s, { cafeteriaId: c.id, nombre: c.nombre, tipos: c.tipos }))
  );

  function tarjeta(s){
    return '<a class="branch-card" href="cafeteria.html?id=' + s.cafeteriaId + '&amp;sucursal=' + s.id + '">' +
      '<div class="branch-photo" aria-hidden="true"><span class="rating-chip">★ ' + s.calificacion.toFixed(1) + '</span></div>' +
      '<div class="branch-info"><h3>' + KN.esc(s.nombre) + '</h3>' +
      '<div class="meta">' + KN.esc(s.colonia) + ' · ' + s.tipos.join(' · ') + ' · ' + s.distanciaKm.toFixed(1) + ' km</div></div></a>';
  }

  function pintarSucursales(){
    const lista = todasLasSucursales()
      .filter(s => tipoActivo === 'Todos' || s.tipos.includes(tipoActivo))
      .sort((a, b) => a.distanciaKm - b.distanciaKm);
    const contenedor = $('sucursales');
    contenedor.innerHTML = lista.length ? lista.map(tarjeta).join('')
      : '<p class="vacio">No hay sucursales cercanas con ese tipo de café por ahora.</p>';
    $('conteo').textContent = lista.length + (lista.length === 1 ? ' sucursal' : ' sucursales') +
      (tipoActivo === 'Todos' ? ' cerca de ti' : ' con ' + tipoActivo);
  }

  $('filtros').addEventListener('click', function(e){
    const boton = e.target.closest('.pill');
    if(!boton) return;
    tipoActivo = boton.dataset.tipo;
    this.querySelectorAll('.pill').forEach(p => {
      p.classList.toggle('active', p === boton);
      p.setAttribute('aria-pressed', String(p === boton));
    });
    pintarSucursales();
  });

  // ---------- Recomendaciones según el historial de compras ----------
  function pintarRecomendaciones(){
    const conteo = {};
    usuario.historial.forEach(h => { conteo[h.tipo] = (conteo[h.tipo] || 0) + 1; });
    const favorito = Object.entries(conteo).sort((a, b) => b[1] - a[1])[0];

    let lista = todasLasSucursales();
    if(favorito){
      lista = lista.filter(s => s.tipos.includes(favorito[0]));
      $('recom-motivo').textContent = 'Porque has pedido ' + favorito[0] + ' ' + favorito[1] +
        (favorito[1] === 1 ? ' vez.' : ' veces.');
    }else{
      $('recom-motivo').textContent = 'Las sucursales mejor calificadas de la zona.';
    }
    lista.sort((a, b) => b.calificacion - a.calificacion);
    $('recomendaciones').innerHTML = lista.slice(0, 3).map(tarjeta).join('');
  }

  // ---------- Arranque ----------
  pintarDireccion();
  pintarRecomendaciones();
  pintarSucursales();
  if(!direccionActiva()) abrirDialogo();   // sin dirección no se puede continuar
})();