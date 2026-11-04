// KaffeNexus — utilidades compartidas por todas las páginas

// Tema claro/oscuro: se aplica de inmediato y se recuerda entre páginas.
(function aplicarTemaGuardado(){
  try{
    const guardado = localStorage.getItem('kn-tema');
    if(guardado) document.documentElement.setAttribute('data-theme', guardado);
  }catch(e){}
})();

const KN = {
  // Mensaje oficial para cualquier campo de texto vacío (requisito del proyecto)
  MENSAJE_VACIO: 'ERROR, no se debe dejar el campo de texto en blanco',

  // Lectura y escritura segura en localStorage (simula la persistencia del backend)
  leer(clave, defecto){
    try{
      const valor = localStorage.getItem(clave);
      return valor === null ? defecto : JSON.parse(valor);
    }catch(e){ return defecto; }
  },
  guardar(clave, valor){
    try{ localStorage.setItem(clave, JSON.stringify(valor)); return true; }
    catch(e){ return false; }
  },
  borrar(clave){
    try{ localStorage.removeItem(clave); }catch(e){}
  },

  // Evita inyección de HTML al mostrar texto escrito por el usuario
  esc(texto){
    return String(texto).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  },

  // Errores de campo: el mensaje va en <p id="{id-del-campo}-error" role="alert">
  mostrarError(campo, mensaje){
    const aviso = document.getElementById(campo.id + '-error');
    if(aviso) aviso.textContent = mensaje;
    campo.setAttribute('aria-invalid', 'true');
  },
  limpiarError(campo){
    const aviso = document.getElementById(campo.id + '-error');
    if(aviso) aviso.textContent = '';
    campo.removeAttribute('aria-invalid');
  },

  totalCarrito(){
    const carrito = KN.leer('kn-carrito', []);
    return carrito.reduce((suma, item) => suma + (item.cantidad || 0), 0);
  },

  // Actualiza el globo y el nombre accesible del carrito en la página actual
  actualizarContador(){
    const total = KN.totalCarrito();
    document.querySelectorAll('[data-carrito-contador]').forEach(el => { el.textContent = total; });
    document.querySelectorAll('[data-carrito-enlace]').forEach(el => {
      el.setAttribute('aria-label', 'Carrito, ' + total + (total === 1 ? ' producto' : ' productos'));
    });
  }
};

document.addEventListener('DOMContentLoaded', function(){
  // Botón de tema
  document.querySelectorAll('.theme-toggle').forEach(function(boton){
    boton.addEventListener('click', function(){
      const raiz = document.documentElement;
      const actual = raiz.getAttribute('data-theme');
      const oscuro = actual ? actual === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
      const siguiente = oscuro ? 'light' : 'dark';
      raiz.setAttribute('data-theme', siguiente);
      try{ localStorage.setItem('kn-tema', siguiente); }catch(e){}
    });
  });

  KN.actualizarContador();

  // Botón "Volver": regresa a la pantalla anterior (o a Inicio si no hay historial)
  document.querySelectorAll('[data-volver]').forEach(function(boton){
    boton.addEventListener('click', function(){
      if(document.referrer && history.length > 1) history.back();
      else location.href = 'app.html';
    });
  });
});