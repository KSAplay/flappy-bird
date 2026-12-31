import { ArtSheet } from '../core/pixel-art.js';
import { COLORS } from '../data/colors.js';

/** Dibujos de los power-ups: una insignia redonda de cada color con su símbolo en blanco. */
const BADGE = [
  '.....ooooo.....',
  '...oollllloo...',
  '..ollccccccco..',
  '.olcccccccccdo.',
  '.olcccccccccdo.',
  'olcccccccccccdo',
  'olcccccccccccdo',
  'olcccccccccccdo',
  'olcccccccccccdo',
  'olcccccccccccdo',
  '.olcccccccccdo.',
  '.occcccccccddo.',
  '..occccccdddo..',
  '...oodddddoo...',
  '.....ooooo.....',
];

const SYMBOLS = Object.freeze({
  shield: ['wwwwwww', 'wcccddw', 'wcccddw', 'wcccddw', 'wcccddw', '.wccdw.', '..wdw..', '...w...'],
  giant: ['...w...', '..www..', '.wwwww.', 'wwwwwww', '..www..', '..www..', '..www..'],
  glide: ['wwwwwwwww', '.wwwwwwww', 'ddwwwwwww', '..wwwwww.', '..ddwwww.', '....www..'],
  magnet: ['ww...ww', 'ww...ww', 'rr...rr', 'rr...rr', 'rrr.rrr', '.rrrrr.', '..rrr..'],
});

/** Colores de cada insignia: principal, luz y sombra. */
const BADGE_COLORS = Object.freeze({
  shield: { c: '#4aa8ff', l: '#a6daff', d: '#2b74c9' },
  giant: { c: '#58c24a', l: '#b0ee97', d: '#338a35' },
  glide: { c: '#ff8fb3', l: '#ffcbdc', d: '#d15a86' },
  magnet: { c: '#ffc93a', l: '#fff0a0', d: '#d99a1c' },
});

export const POWER_UP_SHEET = new ArtSheet(
  'powerUps',
  Object.fromEntries(
    Object.entries(SYMBOLS).map(([type, symbol]) => [
      type,
      {
        rows: stampCentered(BADGE, symbol),
        palette: { ...BADGE_COLORS[type], o: COLORS.OUTLINE, w: COLORS.WHITE, r: '#e8443a' },
      },
    ]),
  ),
);

/** Color principal de cada power-up, para su barra de tiempo y su efecto alrededor del pájaro. */
export const getPowerUpColor = (type) => BADGE_COLORS[type].c;

/** Pone un dibujo encima de otro, en su centro. */
function stampCentered(base, top) {
  const left = Math.floor((base[0].length - top[0].length) / 2);
  const start = Math.floor((base.length - top.length) / 2);
  return base.map((row, y) =>
    [...row].map((letter, x) => {
      const stamp = top[y - start]?.[x - left];
      return stamp && stamp !== '.' ? stamp : letter;
    }).join(''),
  );
}
