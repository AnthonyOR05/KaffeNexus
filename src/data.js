/* KaffeNexus — datos simulados de la versión web 1.0
   Cada arreglo imita una tabla de la base de datos propuesta (Usuarios, Cafeterías con
   sucursales, Productos, Opciones de personalización, Promociones y Direcciones).
   Al construir el backend (ASP.NET Core + SQL Server) este archivo se sustituye por
   llamadas a la API REST. */
const DATOS = {
  costoEnvio: 25,

  usuarios: [
    {
      id: 1,
      nombre: 'Anthony Ordóñez',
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
      ],
      codigosUsados: ['FIRST30']
    },
    {
      id: 2,
      nombre: 'Valeria Ríos',
      correo: 'nuevo@kaffenexus.mx',
      sal: 'kn-2026-b2',
      hash: 'b3ee411a3299409fd9f1a14a95126cc7a6ab03a1fd982342b9915ff69970a281',
      historial: [],          // usuario nuevo: puede usar FIRST30
      codigosUsados: []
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

  // bebida: false = alimento (no tiene tamaño, leche ni endulzante). fria: bebida fría.
  productos: [
    { id: 101, cafeteriaId: 1, nombre: 'Espresso', categoria: 'Espresso', precio: 42, bebida: true, fria: false, descripcion: 'Shot corto e intenso de grano de altura, con crema espesa.' },
    { id: 102, cafeteriaId: 1, nombre: 'Doble espresso', categoria: 'Espresso', precio: 55, bebida: true, fria: false, descripcion: 'Dos shots para quien necesita un arranque fuerte.' },
    { id: 103, cafeteriaId: 1, nombre: 'Cappuccino', categoria: 'Cappuccino', precio: 62, bebida: true, fria: false, descripcion: 'Espresso, leche vaporizada y una capa gruesa de espuma.' },
    { id: 104, cafeteriaId: 1, nombre: 'Americano', categoria: 'Americano', precio: 48, bebida: true, fria: false, descripcion: 'Espresso alargado con agua caliente, suave y limpio.' },
    { id: 105, cafeteriaId: 1, nombre: 'Cold brew', categoria: 'Americano', precio: 68, bebida: true, fria: true, descripcion: 'Café infusionado en frío durante 18 horas.' },
    { id: 106, cafeteriaId: 1, nombre: 'Pan de elote', categoria: 'Panadería', precio: 38, bebida: false, fria: false, descripcion: 'Rebanada casera, perfecta para acompañar el espresso.' },

    { id: 201, cafeteriaId: 2, nombre: 'Latte', categoria: 'Latte', precio: 65, bebida: true, fria: false, descripcion: 'Espresso con abundante leche cremosa y espuma ligera.' },
    { id: 202, cafeteriaId: 2, nombre: 'Latte de vainilla', categoria: 'Latte', precio: 72, bebida: true, fria: false, descripcion: 'Latte con jarabe de vainilla natural.' },
    { id: 203, cafeteriaId: 2, nombre: 'Latte frío', categoria: 'Latte', precio: 70, bebida: true, fria: true, descripcion: 'Latte servido sobre hielo, refrescante y suave.' },
    { id: 204, cafeteriaId: 2, nombre: 'Mocha', categoria: 'Mocha', precio: 70, bebida: true, fria: false, descripcion: 'Espresso, chocolate oscuro y leche vaporizada.' },
    { id: 205, cafeteriaId: 2, nombre: 'Mocha frío', categoria: 'Mocha', precio: 78, bebida: true, fria: true, descripcion: 'Mocha con hielo y crema batida.' },
    { id: 206, cafeteriaId: 2, nombre: 'Croissant de mantequilla', categoria: 'Panadería', precio: 45, bebida: false, fria: false, descripcion: 'Hojaldre horneado cada mañana.' },

    { id: 301, cafeteriaId: 3, nombre: 'Cappuccino', categoria: 'Cappuccino', precio: 64, bebida: true, fria: false, descripcion: 'Clásico italiano con espuma sedosa.' },
    { id: 302, cafeteriaId: 3, nombre: 'Cappuccino de canela', categoria: 'Cappuccino', precio: 70, bebida: true, fria: false, descripcion: 'Cappuccino con un toque de canela molida.' },
    { id: 303, cafeteriaId: 3, nombre: 'Latte', categoria: 'Latte', precio: 66, bebida: true, fria: false, descripcion: 'Cremoso y equilibrado, con arte latte.' },
    { id: 304, cafeteriaId: 3, nombre: 'Flat white', categoria: 'Latte', precio: 68, bebida: true, fria: false, descripcion: 'Doble espresso con microespuma de textura aterciopelada.' },
    { id: 305, cafeteriaId: 3, nombre: 'Frappé de café', categoria: 'Frappé', precio: 80, bebida: true, fria: true, descripcion: 'Café helado licuado con hielo y crema.' },
    { id: 306, cafeteriaId: 3, nombre: 'Galleta de avena', categoria: 'Panadería', precio: 30, bebida: false, fria: false, descripcion: 'Con pasas y un toque de canela.' },

    { id: 401, cafeteriaId: 4, nombre: 'Americano', categoria: 'Americano', precio: 45, bebida: true, fria: false, descripcion: 'Café de la casa, tostado medio.' },
    { id: 402, cafeteriaId: 4, nombre: 'Americano frío', categoria: 'Americano', precio: 52, bebida: true, fria: true, descripcion: 'Americano sobre hielo, directo y ligero.' },
    { id: 403, cafeteriaId: 4, nombre: 'Espresso', categoria: 'Espresso', precio: 40, bebida: true, fria: false, descripcion: 'Mezcla de la casa con notas a chocolate.' },
    { id: 404, cafeteriaId: 4, nombre: 'Espresso tonic', categoria: 'Espresso', precio: 66, bebida: true, fria: true, descripcion: 'Espresso sobre agua tónica y hielo, cítrico y burbujeante.' },
    { id: 405, cafeteriaId: 4, nombre: 'Cortado', categoria: 'Espresso', precio: 50, bebida: true, fria: false, descripcion: 'Espresso cortado con un poco de leche tibia.' },
    { id: 406, cafeteriaId: 4, nombre: 'Concha', categoria: 'Panadería', precio: 25, bebida: false, fria: false, descripcion: 'Pan dulce tradicional, recién horneado.' },

    { id: 501, cafeteriaId: 5, nombre: 'Americano', categoria: 'Americano', precio: 46, bebida: true, fria: false, descripcion: 'Café de Chiapas, cuerpo medio y final dulce.' },
    { id: 502, cafeteriaId: 5, nombre: 'Café de olla', categoria: 'Americano', precio: 40, bebida: true, fria: false, descripcion: 'Con piloncillo y canela, al estilo tradicional.' },
    { id: 503, cafeteriaId: 5, nombre: 'Mocha', categoria: 'Mocha', precio: 68, bebida: true, fria: false, descripcion: 'Chocolate de mesa, espresso y leche.' },
    { id: 504, cafeteriaId: 5, nombre: 'Mocha blanco', categoria: 'Mocha', precio: 72, bebida: true, fria: false, descripcion: 'Con chocolate blanco, dulce y cremoso.' },
    { id: 505, cafeteriaId: 5, nombre: 'Frappé de moka', categoria: 'Frappé', precio: 82, bebida: true, fria: true, descripcion: 'Moka helado licuado con crema batida.' },
    { id: 506, cafeteriaId: 5, nombre: 'Rol de canela', categoria: 'Panadería', precio: 48, bebida: false, fria: false, descripcion: 'Glaseado de queso crema.' }
  ],

  // Opciones de personalización de las bebidas (extra = costo adicional en MXN)
  opciones: {
    tamanos: [
      { id: 'chico', nombre: 'Chico (8 oz)', extra: 0 },
      { id: 'mediano', nombre: 'Mediano (12 oz)', extra: 12 },
      { id: 'grande', nombre: 'Grande (16 oz)', extra: 22 }
    ],
    leches: [
      { id: 'entera', nombre: 'Leche entera', extra: 0 },
      { id: 'deslactosada', nombre: 'Leche deslactosada', extra: 0 },
      { id: 'avena', nombre: 'Leche de avena', extra: 10 },
      { id: 'almendra', nombre: 'Leche de almendra', extra: 10 }
    ],
    endulzantes: [
      { id: 'azucar', nombre: 'Azúcar', extra: 0 },
      { id: 'splenda', nombre: 'Splenda', extra: 0 },
      { id: 'miel', nombre: 'Miel', extra: 5 },
      { id: 'sin', nombre: 'Sin endulzante', extra: 0 }
    ]
  },

  // dias: 0 = domingo ... 6 = sábado. soloFria: el descuento aplica solo a bebidas frías.
  promociones: [
    { id: 1, codigo: 'FIRST30', titulo: '¡30% de descuento!', descripcion: 'En tu primera orden',
      tipo: 'porcentaje', valor: 30, unUso: true },
    { id: 2, codigo: 'COMBO2X1', titulo: '2x1 en Cappuccino', descripcion: 'Válido de lunes a jueves',
      tipo: 'dosPorUno', categoria: 'Cappuccino', dias: [1, 2, 3, 4], textoDias: 'de lunes a jueves' },
    { id: 3, codigo: 'FRIO15', titulo: '15% en bebidas frías', descripcion: 'Todo noviembre',
      tipo: 'porcentaje', valor: 15, soloFria: true }
  ],

  // La pasarela de prueba rechaza siempre la tarjeta terminada en 0002
  metodosPago: [
    { id: 'm1', usuarioId: 1, tipo: 'Tarjeta', marca: 'Visa', terminacion: '4242' },
    { id: 'm2', usuarioId: 1, tipo: 'Tarjeta', marca: 'Mastercard', terminacion: '0002' },
    { id: 'm3', usuarioId: 2, tipo: 'Tarjeta', marca: 'Visa', terminacion: '4242' }
  ],

  direcciones: [
    { id: 1, usuarioId: 1, etiqueta: 'Casa', texto: 'Calle Segunda 1234, Zona Centro, Tijuana, B.C.' },
    { id: 2, usuarioId: 1, etiqueta: 'Trabajo', texto: 'Blvd. Agua Caliente 4558, Col. Aviación, Tijuana, B.C.' },
    { id: 3, usuarioId: 2, etiqueta: 'Casa', texto: 'Av. Revolución 1010, Zona Centro, Tijuana, B.C.' }
  ]
};