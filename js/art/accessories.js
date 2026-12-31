import { ArtSheet } from '../core/pixel-art.js';

/** Copa y mango de la sombrilla. Las `c` se reparten después entre gajos de varios colores. */
const UMBRELLA_ROWS = [
  '..........o..........',
  '.......ooooooo.......',
  '.....oocccccccoo.....',
  '...oocccccccccccoo...',
  '..occccccccccccccco..',
  '.occccccccccccccccco.',
  'occccccccccccccccccco',
  'oo.ooo.ooooooo.ooo.oo',
  '..........p..........',
  '..........p..........',
  '..........p..........',
  '..........p..........',
  '..........p..........',
  '..........p..........',
  '..........p..........',
];

/**
 * Accesorios del pájaro. `x` e `y` son su posición respecto a la esquina superior izquierda
 * del pájaro, que mide 17×12, y `tone`, el color del que sale su borde en la partida.
 */
export const ACCESSORIES = Object.freeze({
  // Cabeza
  cap: {
    x: 3,
    y: -4,
    tone: '#bf2e35',
    palette: { r: '#e8443a', l: '#ff8d7a', d: '#b52b2f', w: '#ffffff' },
    rows: ['...ooooo.....', '..oolrrroo...', '.orlrrrrrro..', '.orrrrrrrrooo', '.owwwwwwwdddo', '..oooooooooo.'],
  },
  beanie: {
    x: 3,
    y: -6,
    tone: '#2b5fb0',
    palette: { b: '#3f7fd6', l: '#7fb2f5', w: '#ffffff', s: '#cfdaf0' },
    rows: [
      '....www....',
      '....wws....',
      '..ooooooo..',
      '.obblbblbo.',
      'obblbblbblo',
      'obblbblbblo',
      'owwwwwwwsso',
      '.ooooooooo.',
    ],
  },
  straw: {
    x: 0,
    y: -5,
    tone: '#b0752a',
    palette: { y: '#f0c860', l: '#ffe9a3', d: '#cf9b3c', r: '#d8433f' },
    rows: [
      '.....ooooooo.....',
      '....oylyyyydo....',
      '....oylyyyydo....',
      '....orrrrrrro....',
      '.oooyyyyyyyyyooo.',
      'oylyyyyyyyyyyyydo',
      '.ooooooooooooooo.',
    ],
  },
  topHat: {
    x: 2,
    y: -7,
    tone: '#3a3544',
    palette: { k: '#3a3544', l: '#6f6880', r: '#c2344a' },
    rows: [
      '..ooooooooo..',
      '..olkkkkkko..',
      '..olkkkkkko..',
      '..olkkkkkko..',
      '..olkkkkkko..',
      '..orrrrrrro..',
      'oookkkkkkkooo',
      'ollkkkkkkkkko',
      '.ooooooooooo.',
    ],
  },
  crown: {
    x: 3,
    y: -5,
    tone: '#b5790f',
    palette: { g: '#ffd23f', l: '#fff4b0', r: '#e8443a', b: '#4aa8ff' },
    rows: ['o....o....o', 'oo..ogo..oo', 'ogo.ogo.ogo', 'oglogggoglo', 'ogggggggggo', 'ogrggbggrgo', '.ooooooooo.'],
  },
  helmet: {
    x: 3,
    y: -5,
    tone: '#a87410',
    palette: { y: '#f5b82e', l: '#ffe58a', d: '#cf8f1c', k: '#6a6478', w: '#fffbe0', g: '#ffe27a' },
    rows: [
      '....ooooo.....',
      '..oollyyyoo...',
      '.ollyyyyyyoooo',
      '.olyyyyyyokwwo',
      '.oyyyyyyyokwgo',
      'odddddddddoooo',
      '.oooooooooo...',
    ],
  },

  // Ojos
  glasses: {
    x: 6,
    y: 0,
    tone: '#d99a1c',
    palette: { g: '#e0a52a', l: '#ffe28a' },
    rows: ['....lgggg.', '...g.....g', 'gggg.....g', '...g.....g', '...g.....g', '....ggggg.'],
  },
  sunglasses: {
    x: 6,
    y: 1,
    tone: '#2b2b3a',
    palette: { k: '#2b2b3a', l: '#7fb4ff' },
    rows: ['oooooooooo', '...okllkko', '...oklkkko', '...okkkkko', '....ooooo.'],
  },
  mask: {
    x: 4,
    y: 0,
    tone: '#4a2378',
    palette: { m: '#6b35a8', l: '#9a63d6' },
    rows: ['...mmmmmmmm..', '.mllmmmmmmmm.', 'mmmmm......mm', 'm.mmm......mm', '..mmmm....mm.', '...mmmmmmmm..'],
  },

  // Cuello
  bowTie: {
    x: 5,
    y: 9,
    tone: '#bf2e35',
    palette: { r: '#e8443a', l: '#ff8d7a', d: '#a32a2a' },
    rows: ['ooo.ooo', 'olrorlo', 'orrdrro', 'orrorro', 'ooo.ooo'],
  },
  scarf: {
    x: -2,
    y: 7,
    tone: '#1f8a5a',
    palette: { r: '#2fae74', w: '#f4fff4' },
    rows: ['...oooooooo..', 'oooorrwrrwro.', 'orwrrrwrrwro.', 'oowrooooooo..', '.owro........', '..oo.........'],
  },
  tie: {
    x: 8,
    y: 9,
    tone: '#2a4fa8',
    palette: { b: '#3a6ad4', l: '#8ab0ff' },
    rows: ['.ooo.', 'olbbo', '.obo.', '.olo.', 'olbbo', 'obblo', '.obo.', '..o..'],
  },

  // Sombrillas
  redUmbrella: createUmbrella({ tone: '#bf2e35', gores: ['#e8443a', '#ffffff', '#e8443a', '#ffffff', '#e8443a'] }),
  clearUmbrella: createUmbrella({
    tone: '#6fa6cf',
    gores: ['#d3efff', '#eefaff', '#d3efff', '#eefaff', '#d3efff'],
    alpha: 0.72,
  }),
  rainbowUmbrella: createUmbrella({
    tone: '#7a4aa0',
    gores: ['#e8443a', '#ff9a2e', '#ffd93f', '#58c24a', '#3f8fe8', '#8a55d0'],
  }),
});

/** Cristal de la linterna dentro del dibujo del casco: de su centro sale la luz. */
export const HELMET_GLASS = Object.freeze({ x: 11, y: 3, w: 2, h: 2 });

export const ACCESSORY_SHEET = new ArtSheet('accessories', ACCESSORIES);

/** Reparte la copa entre los gajos, que se estrechan hacia la punta. */
function createUmbrella({ tone, gores, alpha = 1 }) {
  const palette = { p: '#b98a5a' };
  gores.forEach((color, i) => (palette[i] = color));
  const rows = UMBRELLA_ROWS.map((row) => {
    const start = row.indexOf('c');
    const width = row.lastIndexOf('c') - start + 1;
    const getGore = (x) => Math.floor(((x - start) * gores.length) / width);
    return [...row].map((letter, x) => (letter === 'c' ? getGore(x) : letter)).join('');
  });
  return { x: -2, y: -13, tone, palette, alpha, rows };
}
