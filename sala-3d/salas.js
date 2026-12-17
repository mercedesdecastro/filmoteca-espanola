/**
 * Configuración de las salas del Cine Doré para el módulo Sala 3D.
 *
 * Todas las medidas en metros. El aforo y la geometría son APROXIMADOS (de ejemplo):
 * cuando haya planos reales basta con cambiar estos objetos, el módulo dibuja
 * el plano y la sala 3D a partir de aquí.
 *
 * - blocks: butacas por bloque en cada fila, de izquierda a derecha mirando a la pantalla.
 * - zones: cada zona tiene un prefijo de id (P = patio, A = anfiteatro), nº de filas,
 *   profundidad de la primera fila (z0), separación entre filas (dz), altura de la primera
 *   fila (y0) y subida por fila (dy). balcony:true dibuja el voladizo del anfiteatro.
 * - pmr: espacios para silla de ruedas (id de butaca).
 * - Los id de butaca son <zona><fila>-<número>, p. ej. «P7-9» = patio, fila 7, butaca 9.
 */
export const SALA_1 = {
  id: 'sala-1',
  name: 'Sala 1',
  blocks: [4, 10, 4],
  zones: [
    { id: 'P', label: 'Patio', rows: 12, z0: 5.2, dz: 0.95, y0: 0, dy: 0.13 },
    { id: 'A', label: 'Anfiteatro', rows: 4, z0: 16.6, dz: 1.0, y0: 4.3, dy: 0.42, balcony: true },
  ],
  pmr: ['P12-1', 'P12-18'],
  room: { w: 14.4, d: 24, h: 10.5 },
  screen: { w: 8, h: 4.5, y: 1.7 },
};

export const SALA_2 = {
  id: 'sala-2',
  name: 'Sala 2',
  blocks: [3, 8, 3],
  zones: [
    { id: 'P', label: 'Patio', rows: 9, z0: 3.8, dz: 0.95, y0: 0, dy: 0.16 },
  ],
  pmr: ['P9-1', 'P9-14'],
  room: { w: 11.5, d: 13.5, h: 6.2 },
  screen: { w: 6, h: 3.4, y: 1.3 },
};

export const SALAS = { 'sala-1': SALA_1, 'sala-2': SALA_2 };
