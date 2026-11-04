/* DATOS SIMULADOS, NO SE PRESENTARAN EN LA VERSION FINAL */
const DATOS = {
  usuarios: [
    {
      id: 1,
      nombre: 'Anthony',
      correo: 'cliente@kaffenexus.mx',
      // La contraseña nunca se guarda en claro: se guarda SHA-256(sal + contraseña).
      // En producción se usará BCrypt en el servidor. Contraseña de prueba: Cafe1234
      sal: 'kn-2026-a1',
      hash: '14b245b7ca905b258cf28efa719f379ffb01f273891795302beee8fa6a317751',
      // Pedidos anteriores: sirven para las recomendaciones personalizadas
      historial: [
        { cafeteriaId: 2, tipo: 'Latte' },
        { cafeteriaId: 2, tipo: 'Latte' },
        { cafeteriaId: 3, tipo: 'Latte' },
        { cafeteriaId: 1, tipo: 'Cappuccino' },
        { cafeteriaId: 4, tipo: 'Espresso' }
      ]
    }
  ],

  cafeterias: [
    { id: 1, nombre: 'Café del Centro', tipos: ['Espresso', 'Cappuccino'],
      sucursales: [ { id: 11, colonia: 'Zona Centro', distanciaKm: 1.2, calificacion: 4.9 } ] },
    { id: 2, nombre: 'Tostado & Co.', tipos: ['Latte', 'Mocha'],
      sucursales: [ { id: 21, colonia: 'Zona Río', distanciaKm: 2.0, calificacion: 4.7 },
                    { id: 22, colonia: 'Otay', distanciaKm: 5.4, calificacion: 4.6 } ] },
    { id: 3, nombre: 'Aroma Studio', tipos: ['Cappuccino', 'Latte'],
      sucursales: [ { id: 31, colonia: 'Col. Cacho', distanciaKm: 2.6, calificacion: 4.8 } ] },
    { id: 4, nombre: 'La Molienda', tipos: ['Americano', 'Espresso'],
      sucursales: [ { id: 41, colonia: 'Libertad', distanciaKm: 3.1, calificacion: 4.6 } ] },
    { id: 5, nombre: 'Granos del Norte', tipos: ['Americano', 'Mocha'],
      sucursales: [ { id: 51, colonia: 'Chapultepec', distanciaKm: 3.8, calificacion: 4.5 } ] }
  ],

  promociones: [
    { id: 1, codigo: 'FIRST30', titulo: '¡30% de descuento!', descripcion: 'En tu primera orden' },
    { id: 2, codigo: 'COMBO2X1', titulo: '2x1 en Cappuccino', descripcion: 'Válido de lunes a jueves' },
    { id: 3, codigo: 'FRIO15', titulo: '15% en bebidas frías', descripcion: 'Todo noviembre' }
  ],

  direcciones: [
    { id: 1, usuarioId: 1, etiqueta: 'Casa', texto: 'Calle Segunda 1234, Zona Centro, Tijuana, B.C.' },
    { id: 2, usuarioId: 1, etiqueta: 'Trabajo', texto: 'Blvd. Agua Caliente 4558, Col. Aviación, Tijuana, B.C.' }
  ]
};