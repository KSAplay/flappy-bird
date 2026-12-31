/** Pinceles compartidos por los dibujos de arbustos y árboles. Todos siguen por el otro lado de la tira. */

/** Contorno de toda la vegetación, el mismo que el de arbustos.png: cambia de color con la hora. */
export const OUTLINE = '#454965';

/** Círculo relleno, por filas. */
export function paintDisc(pixels, color, centerX, centerY, radius) {
  for (let row = -radius; row <= radius; row++) {
    const half = Math.round(Math.sqrt(radius * radius + radius - row * row));
    pixels.wrappedRect(color, centerX - half, centerY + row, half * 2 + 1, 1);
  }
}

/**
 * Masa de hojas o de flores hecha con círculos ({ x, y, r }), del más lejano al más cercano.
 * Cada uno lleva la sombra abajo y la luz arriba a la izquierda, y todos comparten el contorno.
 */
export function paintFoliage(pixels, random, blobs, { light, middle, dark }) {
  for (const { x, y, r } of blobs) paintDisc(pixels, OUTLINE, x, y, r + 1);
  for (const { x, y, r } of blobs) {
    paintDisc(pixels, dark, x, y, r);
    paintDisc(pixels, middle, x - 1, y - 1, r - 1);
    paintDisc(pixels, light, x - Math.round(r * 0.3), y - Math.round(r * 0.4), Math.round(r * 0.45));
    // Hojas sueltas que rompen los bordes entre un tono y otro.
    for (let i = 0; i < r * 3; i++) {
      const angle = random.next() * Math.PI * 2;
      const distance = random.next() * (r - 1);
      const color = random.pick([light, middle, dark, middle]);
      pixels.wrappedRect(
        color,
        x + Math.round(Math.cos(angle) * distance),
        y + Math.round(Math.sin(angle) * distance),
        random.integer(1, 2),
        1,
      );
    }
  }
}

/** Tronco o tallo de abajo arriba: `getShift(fila)` lo aparta de la vertical y `getWidth(fila)` da su grosor. */
export function paintTrunk(pixels, { x, base, height, getWidth, getShift = () => 0 }, { light, middle, dark }) {
  const forEachRow = (draw) => {
    for (let row = 0; row < height; row++) {
      const width = getWidth(row);
      draw(x + getShift(row) - (width >> 1), base - row, width);
    }
  };
  forEachRow((left, y, width) => pixels.wrappedRect(OUTLINE, left - 1, y, width + 2, 1));
  forEachRow((left, y, width) => {
    pixels.wrappedRect(middle, left, y, width, 1);
    pixels.wrappedRect(light, left, y, Math.max(1, Math.round(width * 0.3)), 1);
    pixels.wrappedRect(dark, left + width - Math.max(1, Math.floor(width * 0.3)), y, Math.max(1, Math.floor(width * 0.3)), 1);
  });
}

/** Llama a `draw(x, i)` a distancias parecidas, pero no iguales, a lo ancho de toda la tira. */
export function spread(pixels, random, count, draw) {
  const step = pixels.canvas.width / count;
  for (let i = 0; i < count; i++) draw(Math.round((i + random.next() * 0.45) * step), i);
}

/**
 * Relieve ondulado que encaja al repetirse: devuelve una función con la altura de cada columna,
 * entre 0 y 1. `waves` son las vueltas completas de cada onda a lo ancho de `width`.
 */
export function createRelief(width, waves) {
  return (x) => {
    const angle = (x / width) * Math.PI * 2;
    const total = waves.reduce((sum, turns, i) => sum + Math.sin(angle * turns + i * 1.9) / (i + 1), 0);
    const limit = waves.reduce((sum, _, i) => sum + 1 / (i + 1), 0);
    return 0.5 + total / limit / 2;
  };
}
