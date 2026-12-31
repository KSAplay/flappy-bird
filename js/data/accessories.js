import { createRow } from './sprites.js';

/**
 * Accesorios del pájaro, en el orden de accesorios.png: `w` y `h` son su tamaño, `x` e `y`, su
 * posición respecto a la esquina superior izquierda del pájaro, que mide 17×12, y `tone`, el
 * color del que sale su borde en la partida. Con `isBehind` va detrás del pájaro. Los nuevos se
 * añaden al final, igual que en la hoja.
 */
export const ACCESSORIES = Object.freeze({
  // Cabeza
  cap: { w: 13, h: 6, x: 3, y: -4, tone: '#bf2e35' },
  beanie: { w: 11, h: 8, x: 3, y: -6, tone: '#2b5fb0' },
  straw: { w: 17, h: 7, x: 0, y: -5, tone: '#b0752a' },
  topHat: { w: 13, h: 9, x: 2, y: -7, tone: '#3a3544' },
  crown: { w: 11, h: 7, x: 3, y: -5, tone: '#b5790f' },
  helmet: { w: 14, h: 7, x: 3, y: -5, tone: '#a87410' },
  // Ojos
  glasses: { w: 10, h: 6, x: 6, y: 0, tone: '#d99a1c' },
  sunglasses: { w: 10, h: 5, x: 6, y: 1, tone: '#2b2b3a' },
  mask: { w: 13, h: 6, x: 4, y: 0, tone: '#4a2378' },
  // Cuello
  bowTie: { w: 7, h: 5, x: 5, y: 9, tone: '#bf2e35' },
  scarf: { w: 13, h: 6, x: -2, y: 7, tone: '#1f8a5a' },
  tie: { w: 5, h: 8, x: 8, y: 9, tone: '#2a4fa8' },
  // Sombrillas
  redUmbrella: { w: 21, h: 15, x: -2, y: -13, tone: '#bf2e35' },
  clearUmbrella: { w: 21, h: 15, x: -2, y: -13, tone: '#6fa6cf', alpha: 0.72 },
  rainbowUmbrella: { w: 21, h: 15, x: -2, y: -13, tone: '#7a4aa0' },
  // Más para los ojos
  heartGlasses: { w: 10, h: 7, x: 5, y: 0, tone: '#c2407a' },
  glasses3d: { w: 13, h: 6, x: 3, y: 0, tone: '#6a6f7c' },
  goggles: { w: 14, h: 7, x: 2, y: -1, tone: '#7d4a26' },
  // Más para el cuello
  bell: { w: 9, h: 7, x: 2, y: 8, tone: '#b5790f' },
  lei: { w: 13, h: 8, x: -1, y: 7, tone: '#c2407a' },
  cape: { w: 16, h: 11, x: -8, y: 4, tone: '#9a2230', isBehind: true },
  // Más sombrillas
  leafUmbrella: { w: 21, h: 15, x: -2, y: -13, tone: '#3c7a2a' },
  watermelonUmbrella: { w: 21, h: 15, x: -2, y: -13, tone: '#2f7a35' },
  starUmbrella: { w: 21, h: 15, x: -2, y: -13, tone: '#2b3a8c' },
});

/** Distancia entre un accesorio y el siguiente en su hoja. */
export const ACCESSORY_STEP = 22;
/** Recortes originales, para la tienda, y los del paisaje. */
export const ACCESSORY_SPRITES = createRow('accessories', ACCESSORY_STEP, ACCESSORIES);
export const WORLD_ACCESSORY_SPRITES = createRow('worldAccessories', ACCESSORY_STEP, ACCESSORIES);

/** Cristal de la linterna dentro del dibujo del casco: de su centro sale la luz. */
export const HELMET_GLASS = Object.freeze({ x: 11, y: 3, w: 2, h: 2 });
