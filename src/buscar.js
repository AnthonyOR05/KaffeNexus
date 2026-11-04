// KaffeNexus — pantalla Buscar (buscar.html)
(function(){
  if(!Auth.exigirSesion()) return;
  Componentes.barraLateral('buscar');

  const $ = id => document.getElementById(id);
  const campo = $('consulta'), estado = $('estado-busqueda'), resultados = $('resultados');

  // Ignora mayúsculas y acentos para comparar textos
  const normalizar = texto => texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  campo.addEventListener('input', () => KN.limpiarError(campo));

  $('form-buscar').addEventListener('submit', function(e){
    e.preventDefault();
    estado.textContent = '';
    resultados.innerHTML = '';

    const texto = campo.value.trim();
    if(texto === ''){
      KN.mostrarError(campo, KN.MENSAJE_VACIO);
      campo.focus();
      return;
    }
    KN.limpiarError(campo);

    const q = normalizar(texto);
    // Cafeterías que sirven un producto que coincide con la búsqueda
    const porProducto = new Set(DATOS.productos
      .filter(p => normalizar(p.nombre).includes(q))
      .map(p => p.cafeteriaId));

    const encontradas = Componentes.todasLasSucursales()
      .filter(s => normalizar(s.nombre).includes(q) ||
                   s.tipos.some(t => normalizar(t).includes(q)) ||
                   porProducto.has(s.cafeteriaId))
      .sort((a, b) => a.distanciaKm - b.distanciaKm);

    if(encontradas.length === 0){
      estado.textContent = 'No hay resultados para “' + texto + '”. Prueba con otro tipo de café o con el nombre de la cafetería.';
      return;
    }
    estado.textContent = encontradas.length + (encontradas.length === 1 ? ' resultado' : ' resultados') +
      ' para “' + texto + '”';
    resultados.innerHTML = encontradas.map(Componentes.tarjetaSucursal).join('');
  });
})();