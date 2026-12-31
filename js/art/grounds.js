import { createRandom, PixelCanvas } from '../core/pixel-art.js';
import { COLORS } from '../data/colors.js';

/**
 * Suelos que se compran en la tienda, dibujados por código. Cada uno es una tira que se repite,
 * con la superficie en las primeras filas y, debajo, tierra con textura para que se note el avance.
 *
 * Están en el mismo orden que CATALOG.grounds. `outline` es el tono del que sale su borde
 * en la partida y `base`, el color que continúa por debajo del dibujo.
 */
export const GROUND_SIZE = Object.freeze({ WIDTH: 350, HEIGHT: 112 });
/** Filas de la franja superior, igual en todos: borde, brillo, dibujo y sombras. */
const SURFACE_ROWS = 9;
const { WIDTH, HEIGHT } = GROUND_SIZE;

export const GROUNDS = Object.freeze([
  { name: 'pradera', outline: '#558022', base: '#e5df9a', paint: paintMeadow },
  { name: 'playa', outline: '#c08a45', base: '#ecd9a0', paint: paintBeach },
  { name: 'bosque', outline: '#3c6a2a', base: '#8a6242', paint: paintForest },
  { name: 'adoquines', outline: '#6d6a74', base: '#a9a4a0', paint: paintCobbles },
  { name: 'desierto', outline: '#a5542a', base: '#e0a262', paint: paintDesert },
]);

/** `meadowImage` es superficie.png, el suelo del diseño: es la base de la pradera. */
export function paintGround(index, meadowImage) {
  const pixels = new PixelCanvas(WIDTH, HEIGHT);
  const { base, paint } = GROUNDS[index];
  pixels.rect(base, 0, 0, WIDTH, HEIGHT);
  paint(pixels, createRandom(index * 97 + 11), meadowImage);
  return pixels.canvas;
}

function paintMeadow(pixels, random, meadowImage) {
  for (let x = 0; x < WIDTH; x += meadowImage.width) pixels.context.drawImage(meadowImage, x, 0);
  const [light, dark, darker] = ['#f0ebb0', '#d6cd84', '#c4b56a'];
  // Briznas y flores sueltas en la franja de hierba.
  scatter(random, 26, 2, 4, (x, y) => pixels.wrappedRect(random.pick(['#e4fc8b', '#558022']), x, y, 1, 1));
  scatterGrains(pixels, random, { count: 560, colors: [light, light, dark, darker] });
  scatterPebbles(pixels, random, { count: 44, light, dark: darker });
  scatterDashes(pixels, random, { count: 60, color: dark });
  // Matojos secos.
  scatter(random, 18, SURFACE_ROWS + 4, 70, (x, y) => pixels.rows(['a.a', 'aba', '.b.'], { a: '#b9bb5c', b: '#9a9a48' }, x, y));
}

function paintBeach(pixels, random) {
  const [light, dark, darker] = ['#f7ebc4', '#d9c081', '#c4a462'];
  paintSurface(pixels, ['#fff6d6', '#f7e6ae', '#eed592'], { shade: '#cfae6c', low: '#e3cb8c' });
  scatter(random, 40, 2, 4, (x, y) => pixels.wrappedRect('#fffbe8', x, y, random.integer(1, 3), 1));
  scatterGrains(pixels, random, { count: 420, colors: [light, light, dark] });
  // Ondas que deja el agua en la arena.
  scatter(random, 34, SURFACE_ROWS + 3, HEIGHT - 4, (x, y) => {
    pixels.wrappedRect(dark, x, y, 5, 1);
    pixels.wrappedRect(dark, x + 5, y - 1, 6, 1);
    pixels.wrappedRect(dark, x + 11, y, 5, 1);
  });
  const shell = { a: '#ffffff', b: '#f2b7a0', c: '#c97f68' };
  scatter(random, 9, SURFACE_ROWS + 5, 60, (x, y) => pixels.rows(['.aaaa.', 'ababab', 'ababab', '.cbbc.', '..cc..'], shell, x, y));
  const star = { a: '#f08a4b', b: '#c9602c' };
  scatter(random, 5, SURFACE_ROWS + 6, 60, (x, y) => {
    pixels.rows(['..a..', 'aaaaa', '.aab.', '.a.b.'], star, x, y);
  });
  scatterPebbles(pixels, random, { count: 14, light, dark: darker });
}

function paintForest(pixels, random) {
  const [light, dark, darker] = ['#a07650', '#74502f', '#5f4026'];
  paintSurface(pixels, ['#a5d65a', '#6faf3c', '#4f8f34'], { shade: '#3c6a2a', low: '#6b4a2c' });
  // Hojas caídas sobre la hierba.
  scatter(random, 34, 2, 4, (x, y) => pixels.wrappedRect(random.pick(['#e8a33a', '#d3622b', '#f0cf4e']), x, y, 2, 1));
  scatterGrains(pixels, random, { count: 420, colors: [light, dark, dark] });
  // Raíces: bajan desde la superficie torciéndose.
  for (let i = 0; i < 15; i++) {
    let x = random.integer(0, WIDTH);
    const length = random.integer(6, 22);
    for (let y = SURFACE_ROWS; y < SURFACE_ROWS + length; y++) {
      pixels.wrappedRect(darker, x, y, y < SURFACE_ROWS + length / 2 ? 2 : 1, 1);
      if (random.next() < 0.45) x += random.pick([-1, 1]);
    }
  }
  scatterPebbles(pixels, random, { count: 40, light: '#c9b49a', dark: '#8f7a66' });
}

function paintCobbles(pixels, random) {
  const [joint, light, stone, dark] = ['#7d7880', '#d3cfc8', '#b9b4af', '#96908f'];
  paintSurface(pixels, ['#e6e3da', '#c9c5bd', '#b1aca6'], { shade: '#6d6a74', low: joint });
  // Juntas de los adoquines del borde.
  for (let x = 0; x < WIDTH; x += 14) pixels.rect('#8d8890', x, 2, 1, 3);
  pixels.rect(joint, 0, SURFACE_ROWS - 2, WIDTH, HEIGHT);
  const rowHeight = 9;
  for (let row = 0; SURFACE_ROWS - 1 + row * rowHeight < HEIGHT; row++) {
    const y = SURFACE_ROWS - 1 + row * rowHeight;
    let x = row % 2 ? 8 : 0;
    const end = x + WIDTH;
    while (x < end) {
      const left = end - x;
      const width = left < 26 ? left : random.integer(11, 17);
      const tone = random.pick([stone, stone, '#aea9a8', '#c2bdb4']);
      pixels.wrappedRect(tone, x + 1, y, width - 1, rowHeight - 1);
      pixels.wrappedRect(light, x + 2, y, width - 3, 1);
      pixels.wrappedRect(dark, x + 1, y + rowHeight - 2, width - 1, 1);
      if (random.next() < 0.5) pixels.wrappedRect(dark, x + random.integer(3, width - 3), y + random.integer(2, 5), 2, 1);
      x += width;
    }
  }
}

function paintDesert(pixels, random) {
  const [light, dark, darker] = ['#f0bd82', '#c98646', '#ad6a34'];
  paintSurface(pixels, ['#ffd99a', '#f2b368', '#e39a50'], { shade: '#a5542a', low: '#cf8a4c' });
  scatterGrains(pixels, random, { count: 360, colors: [light, dark] });
  // Estratos: líneas largas con saltos de un píxel.
  for (const depth of [22, 41, 63, 88]) {
    let y = depth;
    for (let x = 0; x < WIDTH; x += 10) {
      pixels.rect(dark, x, y, 10, 1);
      pixels.rect(light, x, y + 1, 10, 1);
      // Al final vuelve a la altura inicial para que la tira encaje al repetirse.
      const isEnding = x > WIDTH - 50;
      y += isEnding ? Math.sign(depth - y) : random.pick([-1, 0, 0, 0, 1]);
    }
  }
  // Grietas en la superficie seca.
  scatter(random, 20, SURFACE_ROWS, 50, (x, y) => {
    pixels.wrappedRect(darker, x, y, 1, 3);
    pixels.wrappedRect(darker, x + 1, y + 2, 2, 1);
    pixels.wrappedRect(darker, x + 3, y + 3, 1, 2);
  });
  const bone = { a: '#fbf3df', b: '#d5c3a0' };
  scatter(random, 5, SURFACE_ROWS + 6, 55, (x, y) => pixels.rows(['aa....aa', '.aaaaaa.', 'ab....ab'], bone, x, y));
  scatterPebbles(pixels, random, { count: 22, light, dark: darker });
}

/** Franja superior con el dibujo diagonal del suelo original, en otros colores. */
function paintSurface(pixels, [highlight, light, middle], { shade, low }) {
  pixels.rect(COLORS.OUTLINE, 0, 0, WIDTH, 1);
  pixels.rect(highlight, 0, 1, WIDTH, 1);
  for (let row = 0; row < 3; row++) {
    pixels.rect(middle, 0, 2 + row, WIDTH, 1);
    // El dibujo se repite cada 7 píxeles, y 350 es múltiplo de 7.
    for (let x = -row; x < WIDTH; x += 7) pixels.rect(light, x, 2 + row, 3, 1);
  }
  pixels.rect(shade, 0, 5, WIDTH, 1);
  pixels.rect(low, 0, 6, WIDTH, 2);
}

/** Llama a `draw(x, y)` en posiciones al azar entre dos filas. */
function scatter(random, count, firstRow, lastRow, draw) {
  for (let i = 0; i < count; i++) draw(random.integer(0, WIDTH - 1), random.integer(firstRow, lastRow));
}

function scatterGrains(pixels, random, { count, colors }) {
  scatter(random, count, SURFACE_ROWS + 1, HEIGHT - 1, (x, y) => pixels.wrappedRect(random.pick(colors), x, y, 1, 1));
}

function scatterDashes(pixels, random, { count, color }) {
  scatter(random, count, SURFACE_ROWS + 2, HEIGHT - 1, (x, y) => {
    pixels.wrappedRect(color, x, y, random.integer(3, 7), 1);
  });
}

/** Piedrecitas con luz arriba y sombra debajo. */
function scatterPebbles(pixels, random, { count, light, dark }) {
  scatter(random, count, SURFACE_ROWS + 3, HEIGHT - 3, (x, y) => {
    const width = random.integer(2, 4);
    pixels.wrappedRect(light, x, y, width, 1);
    pixels.wrappedRect(dark, x, y + 1, width, 1);
  });
}
