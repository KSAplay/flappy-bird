import { createRandom, PixelCanvas } from '../core/pixel-art.js';
import { createRelief, OUTLINE, paintDisc, paintFoliage, spread } from './plant-brushes.js';

/**
 * Arbustos que se compran en la tienda, dibujados por código: tiras que se repiten, apoyadas en
 * el suelo. Están en el mismo orden que CATALOG.hedges.
 *
 * `paint(pixels, random, hedgeImage)` pinta la tira. El primero es el del diseño, arbustos.png.
 */
export const BUSHES = Object.freeze([
  { name: 'originales', width: 175, height: 23, paint: paintOriginal },
  { name: 'hortensias', width: 350, height: 26, paint: paintHydrangeas },
  { name: 'lavanda', width: 350, height: 27, paint: paintLavender },
  { name: 'espigas', width: 350, height: 29, paint: paintWheat },
  { name: 'helechos', width: 350, height: 28, paint: paintFerns },
  { name: 'nopales', width: 350, height: 28, paint: paintPricklyPears },
]);

/** Devuelve el lienzo con los arbustos de ese índice. `hedgeImage` es arbustos.png. */
export function paintBushes(index, hedgeImage) {
  const { width, height, paint } = BUSHES[index];
  const pixels = new PixelCanvas(width, height);
  paint(pixels, createRandom(index * 53 + 7), hedgeImage);
  return pixels.canvas;
}

function paintOriginal(pixels, random, hedgeImage) {
  pixels.context.drawImage(hedgeImage, 0, 0);
}

/** Matas redondas cubiertas de bolas de flores rosas, azules y lilas. */
function paintHydrangeas(pixels, random) {
  const { width, height } = pixels.canvas;
  const leaves = { light: '#5fae8b', middle: '#3f8a72', dark: '#2c6660' };
  const flowers = [
    { light: '#ffd3e6', middle: '#ff9cc6', dark: '#d9649c' },
    { light: '#cfe0ff', middle: '#8db4ff', dark: '#5b82dd' },
    { light: '#eed6ff', middle: '#c79bf5', dark: '#9468cf' },
  ];
  pixels.rect(leaves.dark, 0, height - 9, width, 9);
  const mounds = [];
  spread(pixels, random, 13, (x, i) => mounds.push({ x, y: height - random.integer(8, 11), r: random.integer(12, 14), tone: i % 3 }));
  paintFoliage(pixels, random, mounds, leaves);
  for (const { x, y, r, tone } of mounds) {
    const blooms = [
      { x: x - 8, y: y - 1 },
      { x: x + 8, y },
      { x: x - 4, y: y - 8 },
      { x: x + 5, y: y - 7 },
      { x, y: y + 2 },
      { x: x - 12, y: y + 7 },
      { x: x + 13, y: y + 7 },
    ];
    for (const bloom of blooms) paintBloom(pixels, random, bloom, Math.min(4, r - 9), flowers[tone]);
  }
}

/** Bola de flores: un círculo con luz y puntos claros, que son los pétalos. */
function paintBloom(pixels, random, { x, y }, radius, { light, middle, dark }) {
  paintDisc(pixels, dark, x, y, radius);
  paintDisc(pixels, middle, x, y - 1, radius - 1);
  for (let i = 0; i < 7; i++) {
    pixels.wrappedRect(light, x + random.integer(-radius + 1, radius - 1), y - 1 + random.integer(-radius + 1, radius - 2), 1, 1);
  }
}

/** Espigas moradas apretadas sobre tallos finos. */
function paintLavender(pixels, random) {
  const { width, height } = pixels.canvas;
  const [stem, stemDark, light, middle, dark] = ['#8aa07c', '#5c7563', '#d9b8ff', '#a878ea', '#7449b8'];
  const relief = createRelief(width, [3, 7, 11]);
  pixels.rect(stemDark, 0, height - 8, width, 8);
  // De atrás hacia delante: las filas cercanas son más bajas y más claras.
  for (const { step, top, color } of [
    { step: 5, top: 0, color: [middle, dark, dark] },
    { step: 6, top: 5, color: [light, middle, dark] },
  ]) {
    for (let x = 0; x < width; x += step) {
      const peak = top + Math.round((1 - relief(x)) * 6) + random.integer(0, 2);
      const lean = random.pick([-1, 0, 0, 1]);
      const length = random.integer(8, 10);
      pixels.wrappedRect(stem, x + 1, peak + length, 1, height - peak - length);
      if (random.next() < 0.5) pixels.wrappedRect(stem, x + 2, peak + length + 4, 1, 4);
      for (let row = 0; row < length; row++) {
        const shift = row < length / 2 ? lean : 0;
        const half = row === 0 || row === length - 1 ? 0 : 1;
        pixels.wrappedRect(OUTLINE, x + shift - half, peak + row, half * 2 + 3, 1);
      }
      for (let row = 0; row < length; row++) {
        const shift = row < length / 2 ? lean : 0;
        // Los anillos de flores alternan ancho y estrecho.
        if (row % 3 === 2) pixels.wrappedRect(color[2], x + shift, peak + row, 3, 1);
        else {
          pixels.wrappedRect(color[1], x + shift, peak + row, 3, 1);
          pixels.wrappedRect(color[0], x + shift, peak + row, row % 3 === 0 ? 2 : 1, 1);
        }
      }
    }
  }
  scatterTufts(pixels, random, { count: 70, colors: [stem, '#a3b892'], rows: 5 });
}

/** Trigal dorado: tallos altos con la espiga vencida hacia un lado. */
function paintWheat(pixels, random) {
  const { width, height } = pixels.canvas;
  const [light, middle, dark, shadow] = ['#ffe9a0', '#f2bd4a', '#c98a2b', '#8f5c22'];
  const relief = createRelief(width, [2, 5, 9]);
  for (let x = 0; x < width; x++) {
    const top = height - 11 - Math.round(relief(x) * 3) - (x % 3 === 0 ? 1 : 0);
    pixels.rect(shadow, x, top, 1, height - top);
    if (x % 2 === 0) pixels.rect(dark, x, top + random.integer(0, 5), 1, height);
  }
  const ear = ['.a.', 'aba', 'bab', 'abc', 'bbc', 'abc', '.c.'];
  for (const { step, top, palette } of [
    { step: 6, top: 1, palette: { a: middle, b: dark, c: shadow } },
    { step: 7, top: 6, palette: { a: light, b: middle, c: dark } },
  ]) {
    for (let x = 0; x < width; x += step) {
      const peak = top + Math.round((1 - relief(x)) * 5) + random.integer(0, 3);
      const lean = random.pick([0, 1, 1, 2]);
      for (let y = peak + ear.length; y < height; y++) {
        const bend = y < peak + ear.length + 3 ? lean : lean >> 1;
        pixels.wrappedRect(palette.b, x + 1 + bend, y, 1, 1);
      }
      for (let row = 0; row < ear.length; row++) {
        const isTip = row === 0 || row === ear.length - 1;
        pixels.wrappedRect(OUTLINE, x + lean - (isTip ? 0 : 1), peak + row, isTip ? 3 : 5, 1);
      }
      pixels.rows(ear, palette, x + lean, peak);
      // Barbas de la espiga.
      pixels.wrappedRect(palette.a, x + lean + 1, peak - 1, 1, 1);
      if (lean > 0) pixels.wrappedRect(palette.a, x + lean + 3, peak - 1, 1, 1);
    }
  }
}

/** Helechos rojizos: frondas que salen de un centro y se arquean a los lados. */
function paintFerns(pixels, random) {
  const { width, height } = pixels.canvas;
  const tones = [
    { light: '#ffc06a', middle: '#ec7f36', dark: '#b84b26' },
    { light: '#ff9a6e', middle: '#d9523a', dark: '#9c3030' },
    { light: '#ffdf7e', middle: '#efa836', dark: '#bf7226' },
  ];
  const [soil, soilLight] = ['#6b3a34', '#8f4a36'];
  const relief = createRelief(width, [4, 9]);
  for (let x = 0; x < width; x++) {
    const top = height - 6 - Math.round(relief(x) * 3);
    pixels.rect(OUTLINE, x, top - 1, 1, 1);
    pixels.rect(soil, x, top, 1, height - top);
    if (random.next() < 0.4) pixels.rect(soilLight, x, top + random.integer(1, 5), 2, 1);
  }
  spread(pixels, random, 15, (x, i) => {
    const size = 0.9 + random.next() * 0.25;
    // De las frondas más tumbadas a las del centro, que quedan delante.
    for (const side of [-1, 1, -0.55, 0.55, -0.12, 0.2]) paintFrond(pixels, { x, y: height - 5, side, size }, tones[i % 3]);
  });
}

/**
 * Fronda arqueada, con la luz arriba, el borde de abajo en picos y su propio contorno.
 * `side` va de -1, tumbada a la izquierda, a 1, tumbada a la derecha.
 */
function paintFrond(pixels, { x, y, side, size }, { light, middle, dark }) {
  const tilt = Math.abs(side);
  const reach = side * 15 * size;
  const rise = (20 - tilt * 6) * size;
  // Sube deprisa y cae al final, más cuanto más tumbada.
  const bend = Math.PI / 2 + tilt * 0.85;
  const steps = 26;
  const points = [];
  for (let step = 0; step <= steps; step++) {
    const progress = step / steps;
    const px = Math.round(x + reach * progress ** 1.15);
    const py = Math.round(y - rise * Math.sin(progress * bend));
    // Más ancha en el centro que en los extremos, y siempre hacia la cara de abajo.
    const thickness = 1 + Math.round(2.4 * Math.sin(Math.PI * Math.min(progress + 0.15, 1)));
    const isUpright = progress * bend < 0.75;
    for (let i = 0; i < thickness; i++) {
      const isEdge = i > 0 && i === thickness - 1;
      if (isEdge && (px + py) % 2 === 0) continue;
      const shift = isUpright ? Math.sign(side) * i : 0;
      points.push({ x: px + shift, y: isUpright ? py : py + i, color: i === 0 ? light : isEdge ? dark : middle });
    }
  }
  for (const point of points) {
    pixels.wrappedRect(OUTLINE, point.x - 1, point.y, 3, 1);
    pixels.wrappedRect(OUTLINE, point.x, point.y - 1, 1, 3);
  }
  for (const point of points) pixels.wrappedRect(point.color, point.x, point.y, 1, 1);
}

/** Nopales: palas ovaladas una sobre otra, con espinas, flores amarillas y tunas rojas. */
function paintPricklyPears(pixels, random) {
  const { width, height } = pixels.canvas;
  const [sand, sandLight, sandDark] = ['#e3b878', '#f6d9a2', '#bd8a50'];
  const relief = createRelief(width, [3, 8]);
  for (let x = 0; x < width; x++) {
    const top = height - 5 - Math.round(relief(x) * 3);
    pixels.rect(OUTLINE, x, top - 1, 1, 1);
    pixels.rect(sand, x, top, 1, height - top);
    pixels.rect(sandLight, x, top, 1, 1);
    if (random.next() < 0.3) pixels.rect(sandDark, x, top + random.integer(2, 5), 2, 1);
  }
  spread(pixels, random, 14, (x, i) => {
    const base = height - 3;
    const side = i % 2 === 0 ? 1 : -1;
    const isTall = i % 3 !== 2;
    const pads = [{ x, y: base - 5, w: 5, h: 6 }];
    if (isTall) {
      pads.push({ x: x - side * 5, y: base - 14, w: 4, h: 5 }, { x: x + side * 5, y: base - 12, w: 4, h: 5 });
      pads.push({ x: x + side * 1, y: base - 17, w: 3, h: 4 });
    } else {
      pads.push({ x: x + side * 6, y: base - 9, w: 4, h: 4 });
    }
    for (const pad of pads) paintPad(pixels, pad);
    for (const { x: padX, y, h } of pads.slice(1)) {
      if (random.next() < 0.75) paintFruit(pixels, padX + random.integer(-2, 2), y - h, random.next() < 0.5);
    }
  });
}

/** Pala de nopal: óvalo de medio ancho `w` y medio alto `h`, con espinas claras. */
function paintPad(pixels, { x, y, w, h }) {
  const [light, middle, dark, spine] = ['#9fdcae', '#57ad8b', '#377b6e', '#f4f2cf'];
  const fill = (color, halfWidth, halfHeight, dx = 0) => {
    for (let row = -halfHeight; row <= halfHeight; row++) {
      const half = Math.round(halfWidth * Math.sqrt(1 - (row / (halfHeight + 0.5)) ** 2));
      pixels.wrappedRect(color, x - half + dx, y + row, half * 2 + 1, 1);
    }
  };
  fill(OUTLINE, w + 1, h + 1);
  fill(dark, w, h);
  fill(middle, w - 1, h, -1);
  pixels.wrappedRect(light, x - w + 1, y - Math.round(h / 2), 1, h);
  for (let row = -h + 2; row < h; row += 3) {
    for (let column = -w + 2; column < w; column += 3) {
      pixels.wrappedRect(spine, x + column + ((row + h) % 2), y + row, 1, 1);
    }
  }
}

function paintFruit(pixels, x, y, isFlower) {
  const palette = isFlower ? { o: OUTLINE, a: '#ffe14d', b: '#ff9f2e' } : { o: OUTLINE, a: '#ff6b6b', b: '#c92f4e' };
  pixels.rows(isFlower ? ['.aba.', 'aabaa', '.obo.'] : ['.oo..', 'oabo.', 'oabo.', '.oo..'], palette, x - 2, y - 2);
}

/** Briznas sueltas al pie de la tira. */
function scatterTufts(pixels, random, { count, colors, rows }) {
  const { width, height } = pixels.canvas;
  for (let i = 0; i < count; i++) {
    const length = random.integer(2, rows);
    pixels.wrappedRect(random.pick(colors), random.integer(0, width - 1), height - length, 1, length);
  }
}
