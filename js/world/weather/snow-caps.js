import { indexByPalette, RecoloredSheet } from '../recolored-sheet.js';

/**
 * Nieve que cuaja en lo alto de los dibujos. A partir de una hoja de sprites se crea otra con la
 * nieve de cada uno en tres grosores, uno debajo de otro, siguiendo su contorno superior.
 */

/** Grosores: cantidad de nieve (0 a 1) desde la que se ven y filas que sobresalen. */
const STEPS = Object.freeze([
  { from: 0.12, rise: 0 },
  { from: 0.4, rise: 0 },
  { from: 0.7, rise: 1 },
]);
/** Filas que baja la nieve en cada grosor. */
const DEPTHS = Object.freeze([1, 2, 3]);
/** Espacio sobre cada dibujo para la nieve que sobresale. */
const CAP_RISE = 1;
/** No cuaja si hay algo encima a menos de estos píxeles. */
const SHELTER = 6;
const SNOW_COLORS = Object.freeze(['#ffffff', '#c6d6f0']);
const [SNOW, SHADE] = SNOW_COLORS;

/**
 * Crea la hoja de nieve de `image`. `depths` son las filas que baja en cada grosor; `shelter`, los
 * píxeles a los que protege lo que haya encima, y `canHold(x, y)`, si puede cuajar en ese píxel.
 * Sus colores se cambian con setColors([nieve, sombra]).
 */
export function createSnowSheet(image, { depths = DEPTHS, shelter = SHELTER, canHold = () => true } = {}) {
  const { width, height } = image;
  const isSolid = readSolidPixels(image);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = (height + CAP_RISE) * STEPS.length;
  const context = canvas.getContext('2d', { willReadFrequently: true });

  const isSheltered = (x, y) => {
    for (let above = 1; above <= shelter; above++) if (isSolid(x, y - above)) return true;
    return false;
  };
  const paintCap = (x, y) => {
    STEPS.forEach(({ rise }, step) => {
      // El primer grosor deja huecos y los demás bajan de forma irregular.
      if (step === 0 && (x * 7 + y) % 3 === 0) return;
      const depth = Math.max(1, depths[step] - ((x * 5 + y * 3) % 4 === 0 ? 1 : 0));
      const top = step * (height + CAP_RISE) + CAP_RISE + y;
      for (let row = -rise; row < depth && (row < 0 || isSolid(x, y + row)); row++) {
        context.fillStyle = row === depth - 1 && depth > 1 ? SHADE : SNOW;
        context.fillRect(x, top + row, 1, 1);
      }
    });
  };
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      if (isSolid(x, y) && !isSolid(x, y - 1) && canHold(x, y) && !isSheltered(x, y)) paintCap(x, y);
    }
  }
  return new RecoloredSheet(canvas, indexByPalette(SNOW_COLORS));
}

/** Recortes de la nieve de un sprite, de menos a más. `sheetHeight` es el alto de su hoja original. */
export function createCapSprites(sprite, sheet, sheetHeight) {
  return STEPS.map((_, step) =>
    Object.freeze({
      sheet,
      x: sprite.x,
      y: sprite.y + step * (sheetHeight + CAP_RISE),
      w: sprite.w,
      h: sprite.h + CAP_RISE,
    }),
  );
}

/** Dibuja la nieve de un sprite que está en (x, y). `amount` es la que tiene acumulada, de 0 a 1. */
export function drawSnowCap(graphics, caps, amount, x, y) {
  const cap = chooseCap(caps, amount);
  if (cap) graphics.sprite(cap, x, y - CAP_RISE);
}

/** Igual, para un sprite que se repite a lo ancho, como Graphics.strip. */
export function drawSnowStrip(graphics, caps, amount, { y, offset, width }) {
  const cap = chooseCap(caps, amount);
  if (cap) graphics.strip(cap, y - CAP_RISE, offset, width);
}

function chooseCap(caps, amount) {
  return caps[STEPS.findLastIndex(({ from }) => amount >= from)];
}

/** Devuelve una función que indica si hay dibujo en un píxel; fuera de la imagen no lo hay. */
export function readSolidPixels(image) {
  const { width, height } = image;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  return (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 0;
}
