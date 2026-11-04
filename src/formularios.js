// KaffeNexus — validación de los formularios de acceso (login.html y recuperar.html)
(function(){
  const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const $ = id => document.getElementById(id);

  // true si el campo tiene texto; si está vacío muestra el mensaje oficial
  function noVacio(campo){
    if(campo.value.trim() === ''){ KN.mostrarError(campo, KN.MENSAJE_VACIO); return false; }
    KN.limpiarError(campo);
    return true;
  }
  function correoValido(campo){
    if(!noVacio(campo)) return false;
    if(!FORMATO_CORREO.test(campo.value.trim())){
      KN.mostrarError(campo, 'Escribe un correo válido, por ejemplo tu@correo.com');
      return false;
    }
    return true;
  }
  function limpiarAlEscribir(campos){
    campos.forEach(c => c.addEventListener('input', () => KN.limpiarError(c)));
  }

  // ---------------- INICIO DE SESIÓN ----------------
  const formLogin = $('form-login');
  if(formLogin){
    if(Auth.sesionActiva()){ location.replace('app.html'); return; }

    const correo = $('correo'), clave = $('clave'), aviso = $('aviso-login'), boton = $('btn-ingresar');
    limpiarAlEscribir([correo, clave]);

    $('ver-clave').addEventListener('click', function(){
      const visible = clave.type === 'text';
      clave.type = visible ? 'password' : 'text';
      this.textContent = visible ? 'Mostrar' : 'Ocultar';
      this.setAttribute('aria-pressed', String(!visible));
    });

    formLogin.addEventListener('submit', async function(e){
      e.preventDefault();
      aviso.textContent = '';

      const correoOk = correoValido(correo);
      const claveOk = noVacio(clave);
      if(!correoOk || !claveOk){ (correoOk ? clave : correo).focus(); return; }

      const espera = Auth.segundosDeBloqueo();
      if(espera > 0){
        aviso.textContent = 'Demasiados intentos fallidos. Intenta de nuevo en ' + espera + ' segundos.';
        return;
      }

      boton.disabled = true;
      try{
        const usuario = await Auth.iniciarSesion(correo.value, clave.value);
        if(usuario){
          Auth.limpiarIntentos();
          location.href = 'app.html';
          return;
        }
        Auth.registrarFallo();
        aviso.textContent = 'El correo o la contraseña no son válidos.';
        clave.value = '';
        clave.focus();
      }catch(err){
        aviso.textContent = 'No fue posible verificar tus datos en este navegador. Abre el sitio desde un servidor local (por ejemplo, Live Server).';
      }
      boton.disabled = false;
    });
  }

  // ---------------- RECUPERAR CONTRASEÑA ----------------
  const formRecuperar = $('form-recuperar');
  if(formRecuperar){
    const correo = $('correo'), confirmacion = $('confirmacion');
    limpiarAlEscribir([correo]);

    formRecuperar.addEventListener('submit', function(e){
      e.preventDefault();
      confirmacion.textContent = '';
      if(!correoValido(correo)){ correo.focus(); return; }
      // Mensaje neutro: no revela si el correo está registrado (ISO/IEC 27001)
      confirmacion.textContent = 'Si el correo ' + correo.value.trim() +
        ' está registrado, recibirás un enlace para restablecer tu contraseña.';
      correo.value = '';
    });
  }
})();