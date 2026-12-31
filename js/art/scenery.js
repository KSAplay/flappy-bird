import { ArtSheet } from '../core/pixel-art.js';

/** Adornos del fondo. `tone` es el color del que sale el borde de cada uno en la partida. */
const LAMP = [
  '....o....',
  '..ooooo..',
  '.okkkkko.',
  '.oylllyo.',
  '.oyllyyo.',
  '.oylyyyo.',
  '..okkko..',
  '...oko...',
];
const LAMP_POST = '...oko...';
const LAMP_BASE = ['..okkko..', '.ookkkoo.', '.okkkkko.'];
const BENCH = [
  '.ooooooooooooooooo.',
  '.obbbbbbbbbbbbbbdo.',
  '.ooooooooooooooooo.',
  '.obbbbbbbbbbbbbbdo.',
  '.ooooooooooooooooo.',
  '..ok...........ko..',
  'ooooooooooooooooooo',
  'obbbbbbbbbbbbbbbbdo',
  'ooooooooooooooooooo',
  '.oko...........oko.',
  '.oko...........oko.',
  '.oko...........oko.',
];
const LAMP_HEIGHT = 34;
/** Cristal del farol dentro del dibujo: de su centro sale la luz. */
export const LAMP_GLASS = Object.freeze({ x: 2, y: 3, w: 5, h: 3 });

export const SCENERY = Object.freeze({
  lamp: {
    tone: '#3a3a4a',
    palette: { k: '#4a4a5c', l: '#fff6c9', y: '#ffd76a', b: '#b9783f', d: '#8f5a2c' },
    rows: createLampRows(),
  },
  sailboat: {
    tone: '#7d4f2b',
    palette: { w: '#ffffff', r: '#ff7a5c', b: '#b9783f', d: '#7d4f2b' },
    rows: [
      '...........o...........',
      '..........owo..........',
      '.........owwoo.........',
      '........owwworo........',
      '.......owwwworro.......',
      '......owwwwworrro......',
      '.....owwwwwworrrro.....',
      '....owwwwwwworrrrro....',
      '...owwwwwwwworrrrrro...',
      '..owwwwwwwwworrrrrrro..',
      '..ooooooooooooooooooo..',
      '...........o...........',
      '...........o...........',
      'ooooooooooooooooooooooo',
      'obbbbbbbbbbbbbbbbbbbbbo',
      '.obbbbbbbbbbbbbbbbbbbo.',
      '..odddddddddddddddddo..',
      '...ooooooooooooooooo...',
    ],
  },
  steamboat: {
    tone: '#812325',
    palette: { w: '#ffffff', r: '#e8443a', k: '#8f2a30', v: '#7fc4ff' },
    rows: [
      '..............ooo......',
      '..............oro......',
      '......oooooo..oro......',
      '......owwwwo..owo......',
      '......ovwwvo..oro......',
      '......ovwwvo..oro......',
      '....ooooooooooooooo....',
      '....owwvwwvwwvwwvwo....',
      'oooooooooooooooooooooo.',
      'orrrrrrrrrrrrrrrrrrrro.',
      '.okkkkkkkkkkkkkkkkkko..',
      '..oooooooooooooooooo...',
    ],
  },
  gullUp: { tone: '#4c5a78', palette: { k: '#4c5a78' }, rows: ['k.....k', '.k...k.', '..kkk..', '...k...'] },
  gullDown: { tone: '#4c5a78', palette: { k: '#4c5a78' }, rows: ['.......', '..kkk..', '.k.k.k.', 'k.....k'] },
  balloon: {
    tone: '#a83a3a',
    palette: { r: '#f0554a', y: '#ffd76a', b: '#b9783f', d: '#7d4f2b' },
    rows: [
      '......ooooooo......',
      '....oorryyyrroo....',
      '...orrryyyyyrrro...',
      '..orrrryyyyyrrrro..',
      '.orrrryyyyyyyrrrro.',
      '.orrrryyyyyyyrrrro.',
      'orrrrryyyyyyyrrrrro',
      'orrrrryyyyyyyrrrrro',
      'orrrrryyyyyyyrrrrro',
      'orrrrryyyyyyyrrrrro',
      '.orrrryyyyyyyrrrro.',
      '.orrrryyyyyyyrrrro.',
      '..orrrryyyyyrrrro..',
      '...orrryyyyyrrro...',
      '....orrryyyrrro....',
      '.....orryyyrro.....',
      '......ooooooo......',
      '......o.....o......',
      '......o.....o......',
      '.......o...o.......',
      '.......ooooo.......',
      '.......obbbo.......',
      '.......obdbo.......',
      '.......ooooo.......',
    ],
  },
  /** Icono de la pestaña de decoración del fondo. */
  tree: {
    tone: '#3c6a2a',
    palette: { g: '#58c24a', l: '#b0ee97', d: '#338a35', b: '#b9783f' },
    rows: [
      '...ooooo...',
      '..olggggo..',
      '.ollggggdo.',
      '.olgggggdo.',
      '.ogggggddo.',
      '..ogggddo..',
      '...ooooo...',
      '....obo....',
      '....obo....',
      '....obo....',
    ],
  },
});

export const SCENERY_SHEET = new ArtSheet('scenery', SCENERY);

/** Farola a la izquierda y banco a su lado, apoyados en la misma línea. */
function createLampRows() {
  const post = Array(LAMP_HEIGHT - LAMP.length - LAMP_BASE.length).fill(LAMP_POST);
  const lamp = [...LAMP, ...post, ...LAMP_BASE];
  const empty = '.'.repeat(BENCH[0].length);
  return lamp.map((row, y) => `${row}.${BENCH[y - (LAMP_HEIGHT - BENCH.length)] ?? empty}`);
}
