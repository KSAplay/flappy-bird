/** Utilidades para recortar sprites y consultar o cambiar sus píxeles. */
import { getLuminance } from './color.js';
import { lerp } from './math.js';

/** Parte de un sprite: `area` ({ x, y, w, h }) va respecto a su esquina superior izquierda. */
export function cropSprite(sprite, { x, y, w, h }) {
  return Object.freeze({ sheet: sprite.sheet, x: sprite.x + x, y: sprite.y + y, w, h });
}

/** Copia un sprite a un lienzo propio de su tamaño. */
export function cutSprite(images, { sheet, x, y, w, h }) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(images[sheet], x, y, w, h, 0, 0, w, h);
  return canvas;
}

/** Copia de una hoja en grises. Los tonos van de `darkest` a `lightest`, de 0 a 255. */
export function createGraySheet(image, darkest, lightest) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  for (let i = 0; i < data.length; i += 4) {
    const gray = lerp(darkest, lightest, getLuminance(data.subarray(i, i + 3)) / 255);
    data.fill(gray, i, i + 3);
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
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

/** Columnas de una imagen que no están vacías: { x, primera fila con dibujo (`top`) y primera libre por debajo (`bottom`) }. */
export function findColumns(image) {
  const isSolid = readSolidPixels(image);
  const columns = [];
  for (let x = 0; x < image.width; x++) {
    let top = 0;
    while (top < image.height && !isSolid(x, top)) top++;
    if (top === image.height) continue;
    let bottom = top;
    while (isSolid(x, bottom)) bottom++;
    columns.push(Object.freeze({ x, top, bottom }));
  }
  return columns;
}
