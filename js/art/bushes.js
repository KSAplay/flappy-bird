import { createRandom, PixelCanvas } from '../core/pixel-art.js';

/**
 * Vegetación del fondo que se compra en la tienda. Las especies nuevas se dibujan sobre
 * los arbustos del diseño, que cambian de color con la hora.
 *
 * Están en el mismo orden que CATALOG.bushes. `colors` son los tonos propios de cada una,
 * que reciben la luz del paisaje; los de los arbustos salen de data/day-palettes.js.
 */
const LEAVES = Object.freeze(['#454965', '#d0ff4f', '#8cf943', '#83cb53']);
const [OUTLINE, LIGHT, MIDDLE, DARK] = LEAVES;
/** Alto visible de los arbustos originales. */
const HEDGE_HEIGHT = 23;

const FLOWER_COLORS = Object.freeze(['#ff6f91', '#ffffff', '#ffd23f', '#b07bff']);
const PINE_COLORS = Object.freeze(['#2f7d5b', '#3fa072', '#1f5a47', '#7a4e2f']);
const MUSHROOM_COLORS = Object.freeze(['#e8443a', '#b52b2f', '#fff4e0', '#d9c3a5']);
const PALM_COLORS = Object.freeze(['#a8703f', '#7d4f2b', '#c98f58']);

export const BUSHES = Object.freeze([
  { name: 'originales', height: HEDGE_HEIGHT, colors: [], paint: () => {} },
  { name: 'flores', height: 27, colors: FLOWER_COLORS, paint: paintFlowers },
  { name: 'pinos', height: 52, colors: PINE_COLORS, paint: paintPines },
  { name: 'setas', height: 34, colors: MUSHROOM_COLORS, paint: paintMushrooms },
  { name: 'palmeras', height: 58, colors: PALM_COLORS, paint: paintPalms },
]);

/** `hedgeImage` es arbustos.png. */
export function paintBushes(index, hedgeImage) {
  const { height, paint } = BUSHES[index];
  const pixels = new PixelCanvas(hedgeImage.width, height);
  const random = createRandom(index * 53 + 7);
  const top = height - HEDGE_HEIGHT;
  const drawHedge = () => {
    const { width } = hedgeImage;
    pixels.context.drawImage(hedgeImage, 0, 0, width, HEDGE_HEIGHT, 0, top, width, HEDGE_HEIGHT);
  };
  // Los árboles van detrás del seto y las flores, encima.
  if (height > HEDGE_HEIGHT * 1.2) {
    paint(pixels, random, top);
    drawHedge();
  } else {
    drawHedge();
    paint(pixels, random, top);
  }
  return pixels.canvas;
}

/** Reparte `count` dibujos a lo ancho, a distancias parecidas pero no iguales. */
function spread(pixels, random, count, draw) {
  const step = pixels.canvas.width / count;
  for (let i = 0; i < count; i++) draw(Math.round(i * step + random.next() * step * 0.5));
}

function paintFlowers(pixels, random, top) {
  const [pink, white, yellow, purple] = FLOWER_COLORS;
  spread(pixels, random, 19, (x) => {
    const petal = random.pick([pink, white, purple, pink]);
    const y = top + random.integer(0, 8);
    pixels.rows(['.a.', 'aba', '.a.'], { a: petal, b: yellow }, x, y);
    pixels.wrappedRect(DARK, x + 1, y + 3, 1, 2);
  });
  // Capullos que asoman por encima del seto.
  spread(pixels, random, 7, (x) => {
    pixels.rows(['.a.', 'aba', '.a.', '.c.', '.c.'], { a: random.pick([pink, white]), b: yellow, c: OUTLINE }, x, top - 2);
  });
}

function paintPines(pixels, random, top) {
  const [green, light, dark, trunk] = PINE_COLORS;
  spread(pixels, random, 8, (center) => {
    const height = random.integer(26, 40);
    const base = top + 8;
    const peak = base - height + 4;
    pixels.wrappedRect(trunk, center - 1, base - 6, 3, 10);
    // Tres faldas de ramas, cada una más ancha que la de arriba.
    for (let row = 0; row < height - 6; row++) {
      const tier = Math.floor((row * 3) / (height - 6));
      const inTier = row - (tier * (height - 6)) / 3;
      const half = Math.round(1 + tier * 2 + inTier * 0.62);
      const y = peak + row;
      pixels.wrappedRect(OUTLINE, center - half - 1, y, half * 2 + 3, 1);
      pixels.wrappedRect(green, center - half, y, half * 2 + 1, 1);
      pixels.wrappedRect(light, center - half, y, Math.max(1, Math.round(half * 0.7)), 1);
      pixels.wrappedRect(dark, center + Math.ceil(half * 0.5), y, Math.floor(half * 0.5) + 1, 1);
    }
    pixels.wrappedRect(OUTLINE, center, peak - 1, 1, 1);
  });
}

function paintMushrooms(pixels, random, top) {
  const [red, shade, white, stem] = MUSHROOM_COLORS;
  const palette = { o: OUTLINE, r: red, s: shade, w: white, t: stem };
  const big = [
    '....ooooo....',
    '..oorrwrroo..',
    '.orwrrrrrrso.',
    '.orrrrwwrrso.',
    'orrrwrwwrrrso',
    'owrrrrrrrwrso',
    'ossrrrrrrsswo',
    '.ooootttoooo.',
    '....owwto....',
    '....owwto....',
    '....owwto....',
    '....owwto....',
    '....owwto....',
    '....owwto....',
  ];
  const small = ['..ooo..', '.orwro.', 'orrrwso', 'owrrsso', '.oooooo', '..owo..', '..owo..', '..owo..', '..owo..'];
  spread(pixels, random, 6, (x) => pixels.rows(big, palette, x, top - 11 + random.integer(0, 3)));
  spread(pixels, random, 7, (x) => pixels.rows(small, palette, x + 12, top - 4 + random.integer(0, 3)));
}

function paintPalms(pixels, random, top) {
  const [trunk, trunkShade, trunkLight] = PALM_COLORS;
  const leaf = { o: OUTLINE, l: LIGHT, m: MIDDLE, d: DARK };
  const crown = [
    '....ooo.......ooo....',
    '..oolllo.....olllo...',
    '.olllllloo.oollllllo.',
    'ollmoooomlolmoooommlo',
    'omo..oolmmlmmloo..omo',
    'oo.oollmmdmdmmlloo.oo',
    '..ollmooddmddooomlo..',
    '.olmoo..odmdo..oomlo.',
    '.omo....oddo.....omo.',
    '.oo......oo.......oo.',
  ];
  spread(pixels, random, 5, (x) => {
    const height = random.integer(24, 34);
    const base = top + 6;
    const lean = random.pick([-1, 1]) * random.integer(2, 5);
    // El tronco se curva: se aparta cada vez más de la vertical.
    for (let row = 0; row < height; row++) {
      const shift = Math.round(lean * (row / height) ** 1.7);
      const y = base - row;
      pixels.wrappedRect(OUTLINE, x + shift - 1, y, 5, 1);
      pixels.wrappedRect(row % 4 === 0 ? trunkShade : trunk, x + shift, y, 3, 1);
      if (row % 4 !== 0) pixels.wrappedRect(trunkLight, x + shift, y, 1, 1);
    }
    pixels.rows(crown, leaf, x + lean - 9, base - height - 5);
  });
}
