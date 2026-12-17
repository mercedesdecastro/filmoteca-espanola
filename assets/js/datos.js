/* =====================================================================
   DATOS DE LA PROGRAMACIÓN · Diciembre 2026 (de ejemplo)
   Aquí se cambian películas, ciclos y sesiones. Todas las páginas leen de este archivo.
   Horarios, estados y salas son de ejemplo (no reales).
   ===================================================================== */

// Día que la web considera «hoy» (para la demo). Formato AAAA-MM-DD.
window.HOY = '2026-12-15';

// Colecciones / ciclos del mes. color = bloque, tint = chip de filtro.
window.CICLOS = {
  eastwood:       { nombre: 'Clint Eastwood',      largo: 'Clint Eastwood. Rostros y rastros de América', etiqueta: 'Clint Eastwood', color: '#3C82B4', tint: '#BED5E6', categoria: 'Autores', carpeta: 'clint-eastwood' },
  dolar:          { nombre: 'Trilogía del Dólar',  largo: 'Trilogía del Dólar', etiqueta: 'Trilogía del Dólar', color: '#FABE41', tint: '#FDE5B3', categoria: 'Autores' },
  guerra:         { nombre: 'Guerra Civil 90 años', largo: 'Escenas de fuego y llanto. Guerra Civil 90 años', etiqueta: 'Guerra Civil 90 años', color: '#E64B28', tint: '#F7C3B7', categoria: 'Memoria' },
  multiversiones: { nombre: 'Multiversiones',      largo: '¡Al Hollywood parisino! Multiversiones en la II República', etiqueta: 'Multiversiones', color: '#F5AFB9', tint: '#FAD7DC', categoria: 'Archivo' },
  jr:             { nombre: 'Filmoteca Jr.',       largo: 'Filmoteca Jr. Cuentos gamberros de Navidad', etiqueta: 'Filmoteca Jr.', color: '#8CC8B4', tint: '#C6E4DA', categoria: 'Familias' },
  archivo:        { nombre: 'Archivo inquieto',    largo: 'Archivo inquieto', etiqueta: 'Archivo inquieto', color: '#9B73AF', tint: '#DED0E4', categoria: 'Archivo' },
  argentino:      { nombre: 'Cine argentino',      largo: 'El presente en escena. Cine argentino del siglo XXI', etiqueta: 'Cine argentino', color: '#7DCDDC', tint: '#D4EEF6', categoria: 'Cine actual' },
  mapuche:        { nombre: 'Cine mapuche',        largo: 'Cine mapuche', etiqueta: 'Cine mapuche', color: '#C8AA87', tint: '#E9DDCF', categoria: 'Encuentros' },
  dikhipen:       { nombre: 'O Dikhipen',          largo: 'O Dikhipen. Pluralidad gitana', etiqueta: 'O Dikhipen', color: '#379664', tint: '#BCDCCB', categoria: 'Encuentros' },
};
window.CATEGORIAS = ['Autores', 'Memoria', 'Archivo', 'Cine actual', 'Encuentros', 'Familias'];

// Películas. slug = nombre de la carpeta de fotos (assets/img/films/<slug>/).
window.PELICULAS = {
  'el-seductor':                  { t: 'El seductor', ciclo: 'eastwood', dir: 'Don Siegel', pais: 'EE. UU.', anio: 1971, min: 105, v: 'VOSE' },
  'escalofrio-en-la-noche':       { t: 'Escalofrío en la noche', ciclo: 'eastwood', dir: 'Clint Eastwood', pais: 'EE. UU.', anio: 1971, min: 102, v: 'VOSE' },
  'un-botin-de-500000-dolares':   { t: 'Un botín de 500.000 dólares', ciclo: 'eastwood', dir: 'Michael Cimino', pais: 'EE. UU.', anio: 1974, min: 115, v: 'VOSE' },
  'ejecucion-inminente':          { t: 'Ejecución inminente', ciclo: 'eastwood', dir: 'Clint Eastwood', pais: 'EE. UU.', anio: 1999, min: 127, v: 'VOSE' },
  'por-un-punado-de-dolares':     { t: 'Por un puñado de dólares', ciclo: 'dolar', dir: 'Sergio Leone', pais: 'Italia', anio: 1964, min: 99, v: 'VOSE' },
  'la-muerte-tenia-un-precio':    { t: 'La muerte tenía un precio', ciclo: 'dolar', dir: 'Sergio Leone', pais: 'Italia', anio: 1965, min: 132, v: 'VOSE' },
  'el-bueno-el-feo-y-el-malo':    { t: 'El bueno, el feo y el malo', ciclo: 'dolar', dir: 'Sergio Leone', pais: 'Italia', anio: 1966, min: 179, v: 'VOSE' },
  'las-bicicletas-son-para-el-verano': { t: 'Las bicicletas son para el verano', ciclo: 'guerra', dir: 'Jaime Chávarri', pais: 'España', anio: 1984, min: 103, v: 'VE' },
  'tierra-y-libertad':            { t: 'Tierra y libertad', ciclo: 'guerra', dir: 'Ken Loach', pais: 'Reino Unido', anio: 1995, min: 109, v: 'VOSE' },
  'la-hora-de-los-valientes':     { t: 'La hora de los valientes', ciclo: 'guerra', dir: 'Antonio Mercero', pais: 'España', anio: 1998, min: 120, v: 'VO' },
  'mientras-dure-la-guerra':      { t: 'Mientras dure la guerra', ciclo: 'guerra', dir: 'Alejandro Amenábar', pais: 'España', anio: 2019, min: 107, v: 'VE' },
  'la-lengua-de-las-mariposas':   { t: 'La lengua de las mariposas', ciclo: 'guerra', dir: 'José Luis Cuerda', pais: 'España', anio: 1999, min: 96, v: 'VE' },
  'libertarias':                  { t: 'Libertarias', ciclo: 'guerra', dir: 'Vicente Aranda', pais: 'España', anio: 1996, min: 125, v: 'VE' },
  'bajo-los-techos-de-paris':     { t: 'Bajo los techos de París', ciclo: 'multiversiones', dir: 'René Clair', pais: 'Francia / Alemania', anio: 1930, min: 90, v: 'VOSE' },
  'allo-berlin-ici-paris':        { t: 'Allô Berlin? Ici Paris!', ciclo: 'multiversiones', dir: 'Julien Duvivier', pais: 'Francia / Alemania', anio: 1932, min: 88, v: 'VOSE' },
  'aurora-de-esperanza':          { t: 'Aurora de esperanza', ciclo: 'multiversiones', dir: 'Antonio Sau', pais: 'España', anio: 1937, min: 60, v: 'VO' },
  'santa-claus-conquista-a-los-marcianos': { t: 'Santa Claus conquista a los marcianos', ciclo: 'jr', dir: 'Nicholas Webster', pais: 'EE. UU.', anio: 1964, min: 81, v: 'VOSE' },
  'le-pere-noel-est-une-ordure':  { t: 'Le Père Noël est une ordure', ciclo: 'jr', dir: 'Jean-Marie Poiré', pais: 'Francia', anio: 1982, min: 88, v: 'VOSE' },
  'rare-exports':                 { t: 'Rare Exports', ciclo: 'jr', dir: 'Jalmari Helander', pais: 'Finlandia', anio: 2010, min: 84, v: 'VOSE' },
  'pelisky':                      { t: 'Pelíšky', ciclo: 'jr', dir: 'Jan Hřebejk', pais: 'República Checa', anio: 1999, min: 115, v: 'VOSE' },
  'memorias-del-subdesarrollo':   { t: 'Memorias del subdesarrollo', ciclo: 'archivo', dir: 'Tomás Gutiérrez Alea', pais: 'Cuba', anio: 1968, min: 97, v: 'VE' },
  'libro-de-imagenes':            { t: 'El libro de imágenes', ciclo: 'archivo', dir: 'Jean-Luc Godard', pais: 'Suiza / Francia', anio: 2018, min: 84, v: 'VOSE' },
  'funcion-de-noche':             { t: 'Función de noche', ciclo: 'archivo', dir: 'Josefina Molina', pais: 'España', anio: 1981, min: 90, v: 'VE' },
  'la-libertad':                  { t: 'La libertad', ciclo: 'argentino', dir: 'Lisandro Alonso', pais: 'Argentina', anio: 2001, min: 73, v: 'VO' },
  'parapalos':                    { t: 'Parapalos', ciclo: 'argentino', dir: 'Ana Poliak', pais: 'Argentina', anio: 2004, min: 90, v: 'VO' },
  'el-hombre-robado':             { t: 'El hombre robado', ciclo: 'argentino', dir: 'Matías Piñeiro', pais: 'Argentina', anio: 2007, min: 91, v: 'VO' },
  'el-perro-que-no-calla':        { t: 'El perro que no calla', ciclo: 'argentino', dir: 'Ana Katz', pais: 'Argentina', anio: 2021, min: 73, v: 'VO' },
  'mala-junta':                   { t: 'Mala junta', ciclo: 'mapuche', dir: 'Claudia Huaiquimilla', pais: 'Chile', anio: 2016, min: 89, v: 'VO' },
  'bajo-sospecha-zokunentu':      { t: 'Bajo sospecha: Zokunentu', ciclo: 'mapuche', dir: 'Daniel Díaz Oyarzún', pais: 'Chile', anio: 2022, min: 68, v: 'VOSE' },
  'gipsy-queen':                  { t: 'Gipsy Queen', ciclo: 'dikhipen', dir: 'Hüseyin Tabak', pais: 'Alemania / Austria', anio: 2019, min: 117, v: 'VOSE' },
  'ciudad-sin-sueno':             { t: 'Ciudad sin sueño', ciclo: 'dikhipen', dir: 'Guillermo Galoe', pais: 'España / Francia', anio: 2025, min: 94, v: 'VO' },
};

/* Sesiones: [fecha, hora, sala, película, estado]
   Del 15 al 24 de diciembre son las 24 sesiones de la Cartelera del Figma (192:1327). Las del 26 en adelante solo salen en fichas y compra.
   No cambies el orden: el número de fila es el id de la sesión que usan los enlaces de compra.
   estado: '' disponible · 'pocas' quedan pocas entradas · 'agotado' · 'presentacion' sesión con presentación */
window.SESIONES = [
  ['2026-12-15', '17:00', 2, 'santa-claus-conquista-a-los-marcianos'],
  ['2026-12-15', '17:30', 1, 'las-bicicletas-son-para-el-verano'],
  ['2026-12-15', '19:30', 1, 'el-seductor', 'pocas'],
  ['2026-12-15', '20:00', 2, 'memorias-del-subdesarrollo'],
  ['2026-12-15', '21:30', 1, 'por-un-punado-de-dolares'],
  ['2026-12-16', '17:00', 2, 'le-pere-noel-est-une-ordure'],
  ['2026-12-16', '17:30', 1, 'tierra-y-libertad'],
  ['2026-12-16', '19:30', 1, 'escalofrio-en-la-noche', 'presentacion'],
  ['2026-12-16', '20:00', 2, 'la-muerte-tenia-un-precio', 'agotado'],
  ['2026-12-16', '21:30', 1, 'un-botin-de-500000-dolares'],
  ['2026-12-17', '17:30', 1, 'el-bueno-el-feo-y-el-malo'],
  ['2026-12-29', '19:30', 2, 'bajo-los-techos-de-paris'],
  ['2026-12-17', '20:15', 2, 'la-hora-de-los-valientes'],
  ['2026-12-29', '21:30', 1, 'por-un-punado-de-dolares'],
  ['2026-12-18', '17:30', 1, 'bajo-los-techos-de-paris'],
  ['2026-12-29', '17:30', 1, 'la-libertad'],
  ['2026-12-18', '20:15', 2, 'allo-berlin-ici-paris'],
  ['2026-12-30', '17:30', 2, 'el-seductor', 'pocas'],
  ['2026-12-19', '17:30', 1, 'aurora-de-esperanza'],
  ['2026-12-30', '19:30', 2, 'mala-junta'],
  ['2026-12-19', '20:15', 2, 'rare-exports'],
  ['2026-12-30', '21:15', 1, 'un-botin-de-500000-dolares'],
  ['2026-12-20', '17:30', 1, 'libro-de-imagenes'],
  ['2026-12-31', '17:30', 1, 'ciudad-sin-sueno'],
  ['2026-12-20', '20:15', 2, 'la-libertad'],
  ['2026-12-30', '20:00', 1, 'ejecucion-inminente'],
  ['2026-12-22', '17:30', 1, 'parapalos'],
  ['2026-12-31', '12:00', 2, 'santa-claus-conquista-a-los-marcianos'],
  ['2026-12-22', '20:15', 2, 'el-hombre-robado'],
  ['2026-12-23', '17:30', 1, 'mala-junta'],
  ['2026-12-31', '19:30', 2, 'memorias-del-subdesarrollo'],
  ['2026-12-23', '20:15', 2, 'bajo-sospecha-zokunentu'],
  ['2026-12-24', '17:30', 1, 'gipsy-queen'],
  ['2026-12-24', '20:15', 2, 'ciudad-sin-sueno'],
  ['2026-12-26', '17:30', 1, 'las-bicicletas-son-para-el-verano'],
  ['2026-12-26', '19:30', 2, 'bajo-los-techos-de-paris'],
  ['2026-12-26', '20:00', 1, 'mientras-dure-la-guerra'],
  ['2026-12-27', '17:00', 2, 'santa-claus-conquista-a-los-marcianos'],
  ['2026-12-27', '17:30', 1, 'por-un-punado-de-dolares'],
  ['2026-12-27', '19:30', 2, 'mala-junta', 'presentacion'],
  ['2026-12-27', '20:00', 1, 'el-seductor', 'presentacion'],
  ['2026-12-27', '21:30', 2, 'ciudad-sin-sueno'],
  ['2026-12-27', '20:30', 2, 'la-libertad'],
  ['2026-12-27', '21:30', 1, 'memorias-del-subdesarrollo'],
  ['2026-12-26', '21:30', 2, 'las-bicicletas-son-para-el-verano'],
];

// Recomendaciones por ánimo (Home · «¿Qué te apetece ver?»)
window.ANIMOS = {
  'Con ganas de reír': ['le-pere-noel-est-une-ordure', 'bajo-los-techos-de-paris', 'santa-claus-conquista-a-los-marcianos'],
  'Con el corazón encogido': ['las-bicicletas-son-para-el-verano', 'tierra-y-libertad', 'mala-junta'],
  'Con ganas de adrenalina': ['el-bueno-el-feo-y-el-malo', 'escalofrio-en-la-noche', 'la-hora-de-los-valientes'],
  'Con ganas de soñar': ['bajo-los-techos-de-paris', 'el-hombre-robado', 'ciudad-sin-sueno'],
  'Con ganas de pensar': ['memorias-del-subdesarrollo', 'la-libertad', 'bajo-sospecha-zokunentu'],
  'Con los peques': ['santa-claus-conquista-a-los-marcianos', 'jr'],
};
