import { packColor, parseHex, unpackColor } from '../core/color.js';
import { wrap } from '../core/math.js';
import { BUSH_SOURCE_COLORS } from '../data/day-palettes.js';
import { RecoloredSheet } from './recolored-sheet.js';
import { createCapSprites, createSnowSheet, drawSnowStrip, readSolidPixels } from './weather/snow-caps.js';

/** Los colores de arbustos.png tienen un valor propio en cada hora del día. */
const HOURLY_COLORS = new Map(BUSH_SOURCE_COLORS.map((color, i) => [packColor(parseHex(color)), i]));

/** Tira de vegetación que se repite, apoyada en el suelo. Cambia de color con la hora, y se moja y se nieva. */
export class PlantStrip {
  /**
   * Añade a `images` sus dos hojas, con `name` como base. `image` es el dibujo original
   * y `parallax`, la fracción de la velocidad del suelo a la que se mueve.
   */
  constructor(images, name, image, parallax) {
    const { width, height } = image;
    this.parallax = parallax;
    this.sprite = { sheet: name, x: 0, y: 0, w: width, h: height };
    /** Colores del dibujo: los propios, como [rojo, verde, azul], y la posición de los que dependen de la hora. */
    this.palette = [];
    this.sheet = this.#createSheet(image);
    this.snowSheet = createSnowSheet(image);
    this.caps = createCapSprites(this.sprite, `${name}Snow`, height);
    this.tops = findTops(image);
    images[name] = this.sheet.canvas;
    images[`${name}Snow`] = this.snowSheet.canvas;
  }

  /** `colors` son los del paisaje y `snowTones`, los de la nieve y su sombra. */
  setColors(colors, { wetLight }, snowTones) {
    this.sheet.setColors(
      this.palette.map(({ color, hourlyIndex }) => {
        const lit = hourlyIndex === undefined ? colors.shadePlant(color) : colors.bushes[hourlyIndex];
        return lit.map((channel) => channel * wetLight);
      }),
    );
    this.snowSheet.setColors(snowTones);
  }

  /** `distance` es lo que ha avanzado el suelo y `snow`, la nieve acumulada, de 0 a 1. */
  draw(graphics, { groundY, distance, width, snow }) {
    const y = groundY - this.sprite.h;
    const offset = distance * this.parallax;
    graphics.strip(this.sprite, y, offset, width);
    drawSnowStrip(graphics, this.caps, snow, { y, offset, width });
  }

  /** Altura sobre el suelo a la que llega la vegetación en una columna de la pantalla. */
  getHeightAt(x, distance) {
    const column = Math.floor(wrap(x + distance * this.parallax, this.sprite.w));
    return this.sprite.h - this.tops[column];
  }

  #createSheet(image) {
    const indexes = new Map();
    return new RecoloredSheet(image, (pixel) => {
      if (!indexes.has(pixel)) {
        indexes.set(pixel, this.palette.length);
        this.palette.push({ color: unpackColor(pixel), hourlyIndex: HOURLY_COLORS.get(pixel) });
      }
      return indexes.get(pixel);
    });
  }
}

/** Primera fila con dibujo de cada columna. */
function findTops(image) {
  const isSolid = readSolidPixels(image);
  return Array.from({ length: image.width }, (_, x) => {
    let y = 0;
    while (y < image.height && !isSolid(x, y)) y++;
    return y;
  });
}
