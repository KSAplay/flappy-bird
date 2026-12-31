import { ArtSheet } from '../core/pixel-art.js';

const palette = { w: '#ffffff', s: '#d9d3d0' };

/**
 * Mano que hace de cursor, como la de las instrucciones: en reposo y pulsando, con el dedo
 * encogido y unas marcas alrededor. `tip` es la punta del dedo, que marca el punto exacto.
 */
export const HANDS = Object.freeze({
  rest: {
    tip: { x: 4, y: 0 },
    palette,
    rows: [
      '...oo.......',
      '..owwo......',
      '..owwo......',
      '..owwo......',
      '..owwooo....',
      '..owwowwoo..',
      'ooowwowwowo.',
      'owoowwwwwwwo',
      'owwowwwwwwwo',
      'owwwwwwwwwwo',
      '.owwwwwwwwso',
      '..owwwwwwso.',
      '..ossssssso.',
      '...ooooooo..',
    ],
  },
  pressed: {
    tip: { x: 4, y: 3 },
    palette,
    rows: [
      'w...ww...w..',
      '.w......w...',
      '............',
      '...oo.......',
      '..owwo......',
      '..owwooo....',
      '..owwowwoo..',
      'ooowwowwowo.',
      'owoowwwwwwwo',
      'owwowwwwwwwo',
      'owwwwwwwwwwo',
      '.owwwwwwwwso',
      '..ossssssso.',
      '...ooooooo..',
    ],
  },
});

export const CURSOR_SHEET = new ArtSheet('cursor', HANDS);
