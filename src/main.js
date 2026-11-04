// Tema claro/oscuro: se recuerda entre páginas.
(function applySavedTheme(){
  try{
    const saved = localStorage.getItem('kn-theme');
    if(saved) document.documentElement.setAttribute('data-theme', saved);
  }catch(e){}
})();

function toggleTheme(){
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try{ localStorage.setItem('kn-theme', next); }catch(e){}
}

document.addEventListener('DOMContentLoaded', function(){
  // Navegación lateral (marca el elemento activo)
  document.querySelectorAll('.sidebar button.nav-item').forEach(function(btn){
    btn.addEventListener('click', function(){
      document.querySelectorAll('.sidebar .nav-item').forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });
  // Filtros por tipo de café
  document.querySelectorAll('.pill').forEach(function(p){
    p.addEventListener('click', function(){
      document.querySelectorAll('.pill').forEach(function(x){ x.classList.remove('active'); });
      p.classList.add('active');
    });
  });
});