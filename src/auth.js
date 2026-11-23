// KaffeNexus — autenticación simulada (sesión, hash y control de intentos)
// En el backend real se sustituye por JWT emitidos por ASP.NET Core.
const Auth = {
  CLAVE_SESION: 'kn-sesion',
  CLAVE_INTENTOS: 'kn-intentos',
  MAX_INTENTOS: 5,
  BLOQUEO_MS: 60 * 1000,
  DURACION_SESION_MS: 2 * 60 * 60 * 1000,

  // SHA-256 de (sal + contraseña) con la API Web Crypto del navegador
  async hash(sal, clave){
    if(!(window.crypto && crypto.subtle)) throw new Error('Web Crypto no disponible');
    const bytes = new TextEncoder().encode(sal + clave);
    const resumen = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(resumen)).map(b => b.toString(16).padStart(2, '0')).join('');
  },

  // Devuelve el usuario si las credenciales son correctas; si no, null
  async iniciarSesion(correo, clave){
    const usuario = DATOS.usuarios.find(u => u.correo.toLowerCase() === correo.trim().toLowerCase());
    // Se calcula el hash aunque el correo no exista para no revelar qué correos están registrados
    const calculado = await Auth.hash(usuario ? usuario.sal : 'sal-ficticia', clave);
    if(!usuario || usuario.hash !== calculado) return null;
    // Si entra otra persona en el mismo navegador, se descarta el estado de la anterior
    if(KN.leer('kn-ultimo-usuario', null) !== usuario.id){
      ['kn-direcciones', 'kn-direccion-activa', 'kn-carrito', 'kn-promo'].forEach(clave => KN.borrar(clave));
      KN.guardar('kn-ultimo-usuario', usuario.id);
    }
    const token = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2));
    KN.guardar(Auth.CLAVE_SESION, { usuarioId: usuario.id, token: token, expira: Date.now() + Auth.DURACION_SESION_MS });
    return usuario;
  },

  sesionActiva(){
    const sesion = KN.leer(Auth.CLAVE_SESION, null);
    if(!sesion || sesion.expira < Date.now()){
      KN.borrar(Auth.CLAVE_SESION);
      return null;
    }
    return sesion;
  },

  usuarioActual(){
    const sesion = Auth.sesionActiva();
    return sesion ? (DATOS.usuarios.find(u => u.id === sesion.usuarioId) || null) : null;
  },

  // Protege las pantallas privadas: sin sesión se regresa al inicio de sesión
  exigirSesion(){
    if(Auth.usuarioActual()) return true;
    location.replace('login.html');
    return false;
  },

  cerrarSesion(){
    KN.borrar(Auth.CLAVE_SESION);
  },

  // Control de acceso: bloqueo temporal tras varios intentos fallidos
  segundosDeBloqueo(){
    const estado = KN.leer(Auth.CLAVE_INTENTOS, { n: 0, hasta: 0 });
    return estado.hasta > Date.now() ? Math.ceil((estado.hasta - Date.now()) / 1000) : 0;
  },
  registrarFallo(){
    const estado = KN.leer(Auth.CLAVE_INTENTOS, { n: 0, hasta: 0 });
    estado.n += 1;
    if(estado.n >= Auth.MAX_INTENTOS){ estado.hasta = Date.now() + Auth.BLOQUEO_MS; estado.n = 0; }
    KN.guardar(Auth.CLAVE_INTENTOS, estado);
  },
  limpiarIntentos(){
    KN.borrar(Auth.CLAVE_INTENTOS);
  }
};