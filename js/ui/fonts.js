import { BitmapFont } from './bitmap-font.js';

/** Orden de los caracteres en las hojas de Affinity: ASCII, con ¡, ¿ y Ñ añadidos. */
const UPPERCASE_ROWS = ['¡!"#¿%&\'()*+,-./', '0123456789:;<=>?', 'ABCDEFGHIJKLMNÑO', 'PQRSTUVWXYZ[\\]^_'];
const LOWERCASE_ROWS = ['´abcdefghijklmnñ', 'opqrstuvwxyz{|}~'];

/** `score`: números grandes con borde. `text`: letra pequeña que se tiñe de cualquier color. */
export function createFonts(images) {
  return {
    score: new BitmapFont(images.scoreFont, {
      rows: UPPERCASE_ROWS,
      cellWidth: 10,
      cellHeight: 13,
      baselineOffset: 2,
      spaceWidth: 4,
    }),
    text: new BitmapFont(images.textFont, {
      rows: [...UPPERCASE_ROWS, ...LOWERCASE_ROWS],
      cellWidth: 7,
      cellHeight: 8,
      baselineOffset: 2,
      spaceWidth: 3,
    }),
  };
}
