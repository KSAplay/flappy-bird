import { createRandom, PixelCanvas } from '../core/pixel-art.js';
import { createRelief, OUTLINE, paintDisc, paintFoliage, paintTrunk, spread } from './plant-brushes.js';

/**
 * Árboles que se compran en la tienda, dibujados por código. Van detrás de los arbustos y cada
 * especie crece sobre su propia franja de terreno, que se ve entera si no hay arbustos.
 * Están en el mismo orden que CATALOG.trees.
 *
 * - land: terreno. `colors` va de la luz a la sombra, `relief` son las ondas y `rise`, los píxeles
 *   que suben; `decorate(pixels, random, getTop)` le añade sus detalles.
 * - count: árboles a lo ancho de la tira.
 * - sampleScale: tamaño en la muestra de la tienda, si no es el de SAMPLE.
 * - plant(pixels, random, { x, base, scale }): dibuja uno. `scale` es 1 en el paisaje.
 */
const TREES = Object.freeze([
  {
    name: 'pinos',
    height: 74,
    count: 15,
    land: { colors: ['#8a6a4a', '#6b4d38', '#4f3830'], relief: [2, 5, 9], rise: 5, decorate: decoratePineLand },
    plant: paintPine,
  },
  {
    name: 'setas',
    height: 66,
    count: 9,
    land: { colors: ['#c79be0', '#8f62b0', '#684488'], relief: [3, 7], rise: 6, decorate: decorateMushroomLand },
    plant: paintMushroom,
  },
  {
    name: 'cactus',
    height: 62,
    count: 9,
    land: { colors: ['#ffcf92', '#e59a58', '#bd6b3c'], relief: [2, 3], rise: 10, decorate: decorateDunes },
    plant: paintCactus,
  },
  {
    name: 'robles',
    height: 78,
    count: 9,
    sampleScale: 0.5,
    land: { colors: ['#ffb457', '#d9772f', '#a34d26'], relief: [2, 5, 11], rise: 5, decorate: decorateOakLand },
    plant: paintOak,
  },
  {
    name: 'palmeras',
    height: 72,
    count: 9,
    land: { colors: ['#fff0bf', '#f0d592', '#cfa862'], relief: [2, 3, 7], rise: 7, decorate: decorateBeach },
    plant: paintPalm,
  },
  {
    name: 'cerezos',
    height: 68,
    count: 8,
    sampleScale: 0.52,
    land: { colors: ['#d5f0a0', '#9fd07a', '#6da565'], relief: [2, 5, 9], rise: 5, decorate: decorateCherryLand },
    plant: paintCherry,
  },
]);

export const TREE_COUNT = TREES.length;
const STRIP_WIDTH = 350;
/** Alto del terreno en sus partes más bajas. */
const LAND_HEIGHT = 13;

/** Muestra para la tienda: un árbol pequeño sobre un trozo de su terreno. */
const SAMPLE = Object.freeze({ width: 30, height: 35, land: 5, scale: 0.62 });

/** Devuelve la tira de árboles de ese índice, con su terreno. */
export function paintTrees(index) {
  const { height, count, land, plant } = TREES[index];
  const pixels = new PixelCanvas(STRIP_WIDTH, height);
  const random = createRandom(index * 71 + 29);
  const relief = createRelief(STRIP_WIDTH, land.relief);
  const getTop = (x) => height - LAND_HEIGHT - Math.round(relief(x) * land.rise);
  // Los troncos se hunden un poco en el terreno, que se pinta después.
  spread(pixels, random, count, (x) => plant(pixels, random, { x, base: getTop(x) + 3, scale: 1 }));
  paintLand(pixels, random, land, getTop);
  return pixels.canvas;
}

export function paintTreeSample(index) {
  const { land, plant, sampleScale: scale = SAMPLE.scale } = TREES[index];
  const { width, height, land: landHeight } = SAMPLE;
  const pixels = new PixelCanvas(width, height);
  const getTop = () => height - landHeight;
  plant(pixels, createRandom(index * 37 + 5), { x: width >> 1, base: getTop() + 1, scale });
  paintLand(pixels, createRandom(3), { ...land, decorate: () => {} }, getTop);
  return pixels.canvas;
}

function paintLand(pixels, random, { colors, decorate }, getTop) {
  const { width, height } = pixels.canvas;
  const [light, middle, dark] = colors;
  for (let x = 0; x < width; x++) {
    const top = getTop(x);
    pixels.rect(OUTLINE, x, top - 1, 1, 1);
    pixels.rect(middle, x, top, 1, height - top);
    pixels.rect(light, x, top, 1, 2);
    if (random.next() < 0.5) pixels.rect(light, x, top + 2, 1, 1);
    // Trama que oscurece hacia abajo.
    if ((x + height) % 2 === 0) pixels.rect(dark, x, height - 4, 1, 1);
    pixels.rect(dark, x, height - 3, 1, 3);
  }
  decorate(pixels, random, getTop);
}

/** Llama a `draw(x, y)` en puntos al azar del terreno, a partir de `depth` filas de la superficie. */
function scatterOnLand(pixels, random, getTop, { count, depth = 2, range = 8 }, draw) {
  for (let i = 0; i < count; i++) {
    const x = random.integer(0, pixels.canvas.width - 1);
    draw(x, Math.min(getTop(x) + depth + random.integer(0, range), pixels.canvas.height - 1));
  }
}

function decoratePineLand(pixels, random, getTop) {
  scatterOnLand(pixels, random, getTop, { count: 190 }, (x, y) => {
    pixels.wrappedRect(random.pick(['#a8845a', '#5d8a52', '#4f3830']), x, y, random.integer(1, 3), 1);
  });
  scatterOnLand(pixels, random, getTop, { count: 16, range: 3 }, (x, y) => {
    pixels.rows(['.ooo.', 'olmmo', 'ommdo'], { o: OUTLINE, l: '#c3c3cf', m: '#9696a8', d: '#6e6e84' }, x, y);
  });
}

function decorateMushroomLand(pixels, random, getTop) {
  scatterOnLand(pixels, random, getTop, { count: 150 }, (x, y) => {
    pixels.wrappedRect(random.pick(['#dcb8f0', '#684488', '#7fd8c8']), x, y, random.integer(1, 2), 1);
  });
  // Setas pequeñas que brillan entre el musgo.
  scatterOnLand(pixels, random, getTop, { count: 22, depth: -3, range: 5 }, (x, y) => {
    pixels.rows(['.aa.', 'abba', '.cc.'], { a: '#7fd8c8', b: '#d6fff2', c: '#fff4e0' }, x, y);
  });
}

function decorateDunes(pixels, random, getTop) {
  // Ondas del viento en la arena, y la cara en sombra de cada duna.
  for (let x = 0; x < pixels.canvas.width; x++) {
    const top = getTop(x);
    const isFalling = getTop(x + 6) > top;
    if (isFalling) pixels.rect('#cf7f48', x, top + 3, 1, 5);
  }
  scatterOnLand(pixels, random, getTop, { count: 60, depth: 3 }, (x, y) => {
    pixels.wrappedRect('#ffcf92', x, y, 4, 1);
    pixels.wrappedRect('#bd6b3c', x + 2, y + 1, 4, 1);
  });
}

function decorateOakLand(pixels, random, getTop) {
  scatterOnLand(pixels, random, getTop, { count: 260, depth: 0, range: 10 }, (x, y) => {
    pixels.wrappedRect(random.pick(['#ffd35c', '#ef6a36', '#b83a2c', '#ffb457', '#7d3a26']), x, y, 2, 1);
  });
}

function decorateBeach(pixels, random, getTop) {
  scatterOnLand(pixels, random, getTop, { count: 90, depth: 3 }, (x, y) => {
    pixels.wrappedRect(random.pick(['#fff8dd', '#cfa862', '#dcbc78']), x, y, random.integer(1, 4), 1);
  });
  scatterOnLand(pixels, random, getTop, { count: 9, depth: 3, range: 3 }, (x, y) => {
    pixels.rows(['.aa.', 'abab', '.cc.'], { a: '#ffffff', b: '#f4a9a0', c: '#c97f68' }, x, y);
  });
  scatterOnLand(pixels, random, getTop, { count: 6, depth: 3, range: 3 }, (x, y) => {
    pixels.rows(['..a..', 'aabaa', '.a.a.'], { a: '#f08a4b', b: '#ffc08a' }, x, y);
  });
}

function decorateCherryLand(pixels, random, getTop) {
  scatterOnLand(pixels, random, getTop, { count: 120 }, (x, y) => {
    pixels.wrappedRect(random.pick(['#6da565', '#bfe690']), x, y, 1, random.integer(1, 2));
  });
  scatterOnLand(pixels, random, getTop, { count: 150, depth: 0, range: 10 }, (x, y) => {
    pixels.wrappedRect(random.pick(['#ffd9e8', '#ff9fc4', '#ffffff']), x, y, random.integer(1, 2), 1);
  });
}

/** Pino: faldas de ramas con las puntas caídas, cada una más ancha que la de arriba. */
function paintPine(pixels, random, { x, base, scale }) {
  const [light, middle, dark] = random.pick([
    ['#6fc39a', '#3f9474', '#28685a'],
    ['#8ccf8e', '#4f9f70', '#317458'],
  ]);
  const height = Math.round(random.integer(36, 54) * scale);
  const tiers = height > 40 ? 5 : 4;
  const top = base - height;
  paintTrunk(pixels, { x, base, height: Math.round(8 * scale) + 2, getWidth: () => 3 }, WOOD);
  const skirt = (height - 5) / tiers;
  // De abajo arriba, para que cada falda tape el principio de la siguiente.
  for (let tier = tiers - 1; tier >= 0; tier--) {
    const start = Math.round(top + tier * skirt * 0.96);
    const rows = Math.round(skirt * 1.35);
    const widest = (2.5 + tier * 2.3 + skirt * 0.5) * (0.6 + scale * 0.4);
    const getHalf = (row) => Math.round(widest * ((row + 1) / rows) ** 0.85);
    for (let row = 0; row < rows; row++) pixels.wrappedRect(OUTLINE, x - getHalf(row) - 1, start + row, getHalf(row) * 2 + 3, 1);
    for (let column = -getHalf(rows - 1); column <= getHalf(rows - 1); column++) {
      // El borde de abajo va en picos.
      const drop = column % 3 === 0 ? 2 : 1;
      pixels.wrappedRect(OUTLINE, x + column, start + rows, 1, drop);
      if (drop === 2) pixels.wrappedRect(dark, x + column, start + rows, 1, 1);
    }
    for (let row = 0; row < rows; row++) {
      const half = getHalf(row);
      pixels.wrappedRect(middle, x - half, start + row, half * 2 + 1, 1);
      pixels.wrappedRect(light, x - half + (row % 2), start + row, Math.max(1, Math.round(half * 0.55)), 1);
      pixels.wrappedRect(dark, x + Math.round(half * 0.35) + (row % 2), start + row, Math.max(half - Math.round(half * 0.35), 0), 1);
      if (row > 2 && row % 3 === 0) pixels.wrappedRect(dark, x - Math.round(half * 0.4), start + row, 2, 1);
    }
  }
  pixels.wrappedRect(OUTLINE, x, top - 1, 1, 1);
}

const WOOD = Object.freeze({ light: '#a8784e', middle: '#7f5538', dark: '#5b3a2c' });

/** Seta gigante: sombrero abombado con lunares, láminas por debajo y tallo que se ensancha. */
function paintMushroom(pixels, random, { x, base, scale }) {
  const cap = random.pick([
    { light: '#ff8f78', middle: '#e5473f', dark: '#a92c3a', spot: '#fff3e0' },
    { light: '#ffc36b', middle: '#f0893a', dark: '#b85a2a', spot: '#fff3d0' },
    { light: '#8fd4ff', middle: '#4a97e0', dark: '#2f63a8', spot: '#e8fbff' },
  ]);
  const stem = { light: '#fff6e4', middle: '#ecd9bd', dark: '#c4a88c' };
  const height = Math.round(random.integer(24, 42) * scale);
  const half = Math.round(random.integer(11, 15) * scale);
  const dome = Math.round(half * 0.95);
  const rim = base - height;
  const lean = random.integer(-2, 2);
  paintTrunk(
    pixels,
    {
      x,
      base,
      height,
      getWidth: (row) => Math.round((5 + Math.max(0, 4 - row * 0.7)) * (0.55 + scale * 0.45)),
      getShift: (row) => Math.round(lean * (row / height) ** 1.5),
    },
    stem,
  );
  const center = x + lean;
  const getHalf = (row) => Math.round(half * Math.sqrt(1 - (row / (dome + 0.5)) ** 2));
  // Láminas: la parte de abajo del sombrero, en sombra.
  pixels.wrappedRect(OUTLINE, center - half, rim + 1, half * 2 + 1, 3);
  for (let column = -half + 1; column < half; column++) {
    pixels.wrappedRect(column % 2 === 0 ? stem.dark : stem.middle, center + column, rim + 1, 1, 2);
  }
  for (let row = 0; row <= dome; row++) pixels.wrappedRect(OUTLINE, center - getHalf(row) - 1, rim - row, getHalf(row) * 2 + 3, 1);
  pixels.wrappedRect(OUTLINE, center - getHalf(dome), rim - dome - 1, getHalf(dome) * 2 + 1, 1);
  for (let row = 0; row <= dome; row++) {
    const reach = getHalf(row);
    pixels.wrappedRect(cap.middle, center - reach, rim - row, reach * 2 + 1, 1);
    const shadow = row < 2 ? reach * 2 + 1 : Math.round(reach * 0.45);
    pixels.wrappedRect(cap.dark, center + reach + 1 - shadow, rim - row, shadow, 1);
    if (row > dome * 0.45) pixels.wrappedRect(cap.light, center - Math.round(reach * 0.8), rim - row, Math.round(reach * 0.7), 1);
  }
  const spots = [
    [-0.55, 0.35, 0.16],
    [0.05, 0.62, 0.2],
    [0.55, 0.4, 0.15],
    [-0.1, 0.18, 0.1],
    [-0.35, 0.78, 0.09],
  ];
  for (const [dx, dy, size] of spots) {
    paintDisc(pixels, cap.spot, center + Math.round(dx * half), rim - Math.round(dy * dome), Math.max(0, Math.round(size * half)));
  }
}

/** Saguaro: columna con costillas, brazos hacia arriba y flores en las puntas. */
function paintCactus(pixels, random, { x, base, scale }) {
  const height = Math.round(random.integer(28, 46) * scale);
  const width = Math.max(5, Math.round(7 * scale));
  const arm = Math.max(3, Math.round(5 * scale));
  const side = random.pick([-1, 1]);
  const reach = width + Math.round(2 * scale);
  // Un solo brazo en los más bajos.
  const arms = [{ side, from: 0.34, to: 0.74 }];
  if (height > 32 * scale) arms.push({ side: -side, from: 0.5, to: 0.9 });
  const columns = [{ x, base, height, width }];
  const elbows = [];
  for (const { side: armSide, from, to } of arms) {
    const armX = x + armSide * reach;
    const y = base - Math.round(height * from);
    elbows.push({ x: Math.min(x, armX), y: y - arm + 1, w: reach, h: arm });
    columns.push({ x: armX, base: y, height: Math.round(height * (to - from)), width: arm });
  }
  for (const elbow of elbows) pixels.wrappedRect(OUTLINE, elbow.x, elbow.y - 1, elbow.w, elbow.h + 2);
  for (const column of columns) paintRibs(pixels, column, true);
  for (const elbow of elbows) {
    pixels.wrappedRect(CACTUS.middle, elbow.x, elbow.y, elbow.w, elbow.h);
    pixels.wrappedRect(CACTUS.dark, elbow.x, elbow.y + elbow.h - 1, elbow.w, 1);
  }
  for (const column of columns) paintRibs(pixels, column, false);
  for (const column of columns) {
    if (random.next() < 0.7) {
      const palette = { a: '#ff7fb0', b: '#ffe06b' };
      pixels.rows(['a.a', 'aba'], palette, column.x - 1, column.base - column.height - 2);
    }
  }
}

const CACTUS = Object.freeze({ light: '#a6d98a', middle: '#5fae6c', dark: '#3a7d5c', spine: '#f3f0c4' });

/** Columna redondeada por arriba; con `isOutline` solo pinta su contorno. */
function paintRibs(pixels, { x, base, height, width }, isOutline) {
  const left = x - (width >> 1);
  for (let row = 0; row < height; row++) {
    // Las dos últimas filas se estrechan para redondear la punta.
    const inset = Math.max(0, row - (height - 3));
    const y = base - row;
    if (isOutline) {
      pixels.wrappedRect(OUTLINE, left + inset - 1, y, width - inset * 2 + 2, 1);
      if (row === height - 1) pixels.wrappedRect(OUTLINE, left + inset, y - 1, width - inset * 2, 1);
      continue;
    }
    for (let column = inset; column < width - inset; column++) {
      const isRib = column % 2 === 1;
      const color = column >= width - 2 ? CACTUS.dark : isRib ? CACTUS.middle : column < width / 2 ? CACTUS.light : CACTUS.middle;
      pixels.wrappedRect(isRib && (row + column) % 4 === 0 ? CACTUS.spine : color, left + column, y, 1, 1);
    }
  }
}

/** Roble con la copa de otoño en rojo, naranja o amarillo. */
function paintOak(pixels, random, { x, base, scale }) {
  const leaves = random.pick([
    { light: '#ffcf5e', middle: '#f08a35', dark: '#b8502b' },
    { light: '#ff9a5e', middle: '#db4f36', dark: '#982f35' },
    { light: '#fff08c', middle: '#f2bb3f', dark: '#c07c2a' },
  ]);
  const size = scale * (0.85 + random.next() * 0.3);
  const crownY = base - Math.round(30 * size);
  paintTree(pixels, { x, base, crownY, size, lean: random.integer(-1, 1) }, WOOD);
  const at = (dx, dy, r) => ({ x: x + Math.round(dx * size), y: crownY + Math.round(dy * size), r: Math.round(r * size) });
  paintFoliage(pixels, random, [at(-10, 3, 7), at(11, 2, 7), at(4, -9, 8), at(-6, -7, 8), at(0, 3, 9), at(-2, -14, 6)], leaves);
}

/** Cerezo en flor: copa ancha y baja sobre un tronco torcido. */
function paintCherry(pixels, random, { x, base, scale }) {
  const blossom = random.pick([
    { light: '#ffe6f0', middle: '#ffabcb', dark: '#de6f9e' },
    { light: '#fff5fa', middle: '#ffcfe0', dark: '#ee94b8' },
  ]);
  const size = scale * (0.85 + random.next() * 0.25);
  const lean = random.pick([-4, 4]);
  const crownY = base - Math.round(28 * size);
  paintTree(pixels, { x, base, crownY, size, lean }, { light: '#94695f', middle: '#6b4347', dark: '#4a2d3a' });
  const center = x + Math.round(lean * size);
  const at = (dx, dy, r) => ({ x: center + Math.round(dx * size), y: crownY + Math.round(dy * size), r: Math.round(r * size) });
  paintFoliage(pixels, random, [at(-15, 4, 6), at(15, 3, 6), at(7, -6, 8), at(-8, -5, 8), at(0, 1, 8), at(-1, -10, 7)], blossom);
}

/** Tronco con dos ramas que se abren hacia la copa. */
function paintTree(pixels, { x, base, crownY, size, lean }, wood) {
  const height = base - crownY;
  const branch = { base: base - Math.round(height * 0.5), height: Math.round(height * 0.5), getWidth: () => Math.max(2, Math.round(2.5 * size)) };
  for (const side of [-1, 1]) {
    paintTrunk(pixels, { ...branch, x, getShift: (row) => Math.round(((side * row) / branch.height) * 8 * size + lean * size * 0.5) }, wood);
  }
  paintTrunk(
    pixels,
    {
      x,
      base,
      height,
      getWidth: (row) => Math.max(2, Math.round((4.5 + Math.max(0, 3 - row)) * size)),
      getShift: (row) => Math.round(lean * size * (row / height) ** 1.4),
    },
    wood,
  );
}

/** Hojas de la palmera vistas de frente: la fila de en medio es la del tronco. */
const PALM_CROWN = Object.freeze([
  '.......oooo.......oooo.......',
  '.....oollllo.....ollllo......',
  '...oolllmmmloo.oolmmmlllo....',
  '..olllmmmmmmmlolmmmmmmmllloo.',
  '.ollmmmooommmmlmmmmooommmmllo',
  '.olmmoo.oollmmmmmmdoo.oommdmo',
  'olmmo..ollmmmdmmdmmmloo..omdo',
  'olmo..ollmmmddmmddommmlo..omo',
  'omdo.ollmmddoobbbooddmmlo.odo',
  'odo..olmmdoo.obnbbo.odmmo.oo.',
  '.o...ommdo...obbnbo..odmo....',
  '.....omdo....oobboo...odmo...',
  '.....odo.......oo......oddo..',
  '......o.................oo...',
]);
const SMALL_PALM_CROWN = Object.freeze([
  '...ooo.....ooo...',
  '..olllo...olllo..',
  '.olmmmlooolmmmlo.',
  'olmmoommlmmoommlo',
  'omdo.olmmmmlo.omo',
  'odo.olmmbbmmlo.oo',
  '.o..omdobbodmo...',
  '....odo.oo.odo...',
  '.....o......o....',
]);

/** Palmera con el tronco curvado y cocos. */
function paintPalm(pixels, random, { x, base, scale }) {
  const palette = { o: OUTLINE, l: '#b5ec7c', m: '#5cc06a', d: '#2f8a62', b: '#8a5a3a', n: '#c48a5c' };
  const crown = scale < 1 ? SMALL_PALM_CROWN : PALM_CROWN;
  const height = Math.round(random.integer(30, 44) * scale);
  const lean = random.pick([-1, 1]) * Math.round(random.integer(4, 8) * scale);
  const getShift = (row) => Math.round(lean * (row / height) ** 1.7);
  const width = scale < 1 ? 2 : 3;
  const wood = { light: '#dcae78', middle: '#b57f4e', dark: '#865a3a' };
  paintTrunk(pixels, { x, base, height, getWidth: (row) => width + (row < 3 ? 2 : 0), getShift }, wood);
  // Anillos del tronco.
  for (let row = 3; row < height; row += 3) {
    pixels.wrappedRect(wood.dark, x + getShift(row) - (width >> 1), base - row, width, 1);
  }
  const left = x + lean - (crown[0].length >> 1);
  // Hacia el otro lado, la copa se dibuja reflejada.
  const rows = lean > 0 ? crown : crown.map((row) => [...row].reverse().join(''));
  pixels.rows(rows, palette, left, base - height - Math.round(crown.length * 0.62));
}
