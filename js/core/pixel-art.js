import { COLORS } from '../data/colors.js';

/**
 * Herramientas para dibujar pixel art desde el código, sin imágenes.
 *
 * Un dibujo es una lista de filas de texto en la que cada letra es un píxel de su paleta
 * y el punto, un píxel transparente.
 */

const EMPTY = '.';
/** En las hojas, esta letra es siempre el borde oscuro común a todos los sprites. */
const OUTLINE_LETTER = 'o';
/** Separación entre dibujos en su hoja. */
const GAP = 1;

/** Lienzo de trabajo: colorea píxeles sueltos o rectángulos. */
export class PixelCanvas {
  constructor(width, height) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    this.context = this.canvas.getContext('2d', { willReadFrequently: true });
  }

  rect(color, x, y, width, height) {
    this.context.fillStyle = color;
    this.context.fillRect(x, y, width, height);
  }

  /** Rectángulo que, si se sale por la derecha, sigue por la izquierda: para tiras que se repiten. */
  wrappedRect(color, x, y, width, height) {
    const total = this.canvas.width;
    const left = ((x % total) + total) % total;
    this.rect(color, left, y, width, height);
    if (left + width > total) this.rect(color, left - total, y, width, height);
  }

  /** Dibuja filas de texto con la esquina superior izquierda en (x, y). */
  rows(rows, palette, x, y) {
    rows.forEach((row, rowIndex) => {
      [...row].forEach((letter, column) => {
        if (letter !== EMPTY) this.wrappedRect(palette[letter], x + column, y + rowIndex, 1, 1);
      });
    });
  }
}

/**
 * Reúne dibujos en una hoja, uno por columna y todos del mismo ancho, para poder dar un borde
 * propio a cada uno. `drawings` es { nombre: { rows, palette, tone } }: de `tone` sale su borde
 * en el paisaje.
 */
export class ArtSheet {
  constructor(name, drawings) {
    this.name = name;
    this.drawings = Object.entries(drawings);
    const width = Math.max(...this.drawings.map(([, { rows }]) => rows[0].length));
    this.height = Math.max(...this.drawings.map(([, { rows }]) => rows.length));
    /** Distancia entre un dibujo y el siguiente. */
    this.step = width + GAP;
    this.outlineTones = this.drawings.map(([, { tone }]) => tone ?? COLORS.OUTLINE);
    /** Recorte de cada dibujo, por nombre. */
    this.sprites = this.#createSprites(name);
  }

  /** Los mismos recortes sobre otra hoja con la misma disposición. */
  getSpritesFor(sheetName) {
    return this.#createSprites(sheetName);
  }

  paint() {
    const canvas = new PixelCanvas(this.step * this.drawings.length, this.height);
    this.drawings.forEach(([, { rows, palette }], i) => {
      canvas.rows(rows, { [OUTLINE_LETTER]: COLORS.OUTLINE, ...palette }, i * this.step, 0);
    });
    return canvas.canvas;
  }

  #createSprites(sheet) {
    return Object.fromEntries(
      this.drawings.map(([name, { rows }], i) => [
        name,
        Object.freeze({ sheet, x: i * this.step, y: 0, w: rows[0].length, h: rows.length }),
      ]),
    );
  }
}

/** Parte de un sprite: `area` ({ x, y, w, h }) va respecto a su esquina superior izquierda. */
export function cropSprite(sprite, { x, y, w, h }) {
  return Object.freeze({ sheet: sprite.sheet, x: sprite.x + x, y: sprite.y + y, w, h });
}

/** Columnas de un dibujo que no están vacías: { x, primera fila con color (`top`) y primera libre por debajo (`bottom`) }. */
export function findColumns(rows) {
  const columns = [];
  for (let x = 0; x < rows[0].length; x++) {
    const top = rows.findIndex((row) => row[x] !== EMPTY);
    if (top < 0) continue;
    const bottom = rows.findIndex((row, y) => y > top && row[x] === EMPTY);
    columns.push(Object.freeze({ x, top, bottom: bottom < 0 ? rows.length : bottom }));
  }
  return columns;
}

/** Números al azar que se repiten siempre igual, para que un dibujo no cambie entre partidas. */
export function createRandom(seed) {
  let state = seed;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  return {
    next,
    /** Entero entre `min` y `max`, los dos incluidos. */
    integer: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
  };
}
