/** Utilidades para recortar sprites y consultar sus píxeles. */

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
