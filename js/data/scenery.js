import { createRow } from './sprites.js';

/** Dibujos de los adornos del fondo, en el orden de adornos.png. De `tone` sale su borde en la partida. */
export const SCENERY_DRAWINGS = Object.freeze({
  lamp: { w: 11, h: 33, tone: '#3a3a4a' },
  bench: { w: 19, h: 12, tone: '#7d4f2b' },
  sailboat: { w: 23, h: 26, tone: '#7d4f2b' },
  steamboat: { w: 23, h: 12, tone: '#812325' },
  gullUp: { w: 7, h: 4, tone: '#4c5a78' },
  gullDown: { w: 7, h: 4, tone: '#4c5a78' },
  balloon: { w: 23, h: 31, tone: '#a83a3a' },
  /** Icono de la pestaña de decoración del fondo. */
  tree: { w: 11, h: 10, tone: '#3c6a2a' },
  lighthouse: { w: 17, h: 29, tone: '#6b4a52' },
});

/** Distancia entre un adorno y el siguiente en su hoja. */
export const SCENERY_STEP = 24;
/** Recortes originales, para la tienda, y los del paisaje. */
export const SCENERY_SPRITES = createRow('scenery', SCENERY_STEP, SCENERY_DRAWINGS);
export const WORLD_SCENERY_SPRITES = createRow('worldScenery', SCENERY_STEP, SCENERY_DRAWINGS);

/** Cristal de los adornos que se encienden de noche, dentro de su dibujo: de su centro sale la luz. */
export const LIGHT_GLASSES = Object.freeze({
  lamp: { x: 2, y: 6, w: 7, h: 5 },
  lighthouse: { x: 7, y: 5, w: 3, h: 3 },
});

/**
 * Suelos, en el orden de superficie.png. `outline` es el tono del que sale su borde en la
 * partida y `base`, el color que continúa por debajo del dibujo en pantallas muy altas.
 */
export const GROUNDS = Object.freeze([
  { name: 'pradera', outline: '#558022', base: '#e5df9a' },
  { name: 'playa', outline: '#c08a45', base: '#ecd9a0' },
  { name: 'bosque', outline: '#3c6a2a', base: '#8a6242' },
  { name: 'adoquines', outline: '#6d6a74', base: '#a9a4a0' },
  { name: 'desierto', outline: '#a5542a', base: '#e0a262' },
  { name: 'volcán', outline: '#3a2a30', base: '#4b4048' },
]);
