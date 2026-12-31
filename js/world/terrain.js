import { DESIGN } from '../config.js';
import { BUSHES, paintBushes } from '../art/bushes.js';
import { GROUNDS, paintGround } from '../art/grounds.js';
import { parseHex, toCss } from '../core/color.js';
import { BUSH_SOURCE_COLORS } from '../data/day-palettes.js';
import { LitSheet } from './lit-sheet.js';
import { indexByPalette, RecoloredSheet } from './recolored-sheet.js';

/** Fracción de la velocidad del suelo a la que se mueve la vegetación. */
const BUSHES_PARALLAX = 0.25;

/** Hojas con los dibujos originales, que también usa la tienda para sus muestras. */
export const getGroundSheet = (index) => `ground${index}`;
export const getBushesSheet = (index) => `bushes${index}`;

/** Suelo y vegetación elegidos en la tienda: dos tiras que se repiten, cada una a su velocidad. */
export class Terrain {
  /** Añade a `images` los dibujos de todos los suelos y arbustos. */
  constructor(images) {
    this.images = images;
    GROUNDS.forEach((_, i) => (images[getGroundSheet(i)] = paintGround(i, images.ground)));
    BUSHES.forEach((_, i) => (images[getBushesSheet(i)] = paintBushes(i, images.bushes)));
    /** Versiones para el paisaje de lo que ya se ha elegido alguna vez. */
    this.litSheets = new Map();
    this.distance = 0;
    this.select({ ground: 0, bushes: 0 });
  }

  /** Los índices son los de GROUNDS y BUSHES. */
  select({ ground, bushes }) {
    this.ground = GROUNDS[ground];
    this.bushes = BUSHES[bushes];
    this.groundSheet = this.#getLitSheet(getGroundSheet(ground), (image) => {
      return new LitSheet(image, { outlineTones: [this.ground.outline], getsWet: true });
    });
    this.bushesSheet = this.#getLitSheet(getBushesSheet(bushes), (image) => {
      return new RecoloredSheet(image, indexByPalette([...BUSH_SOURCE_COLORS, ...this.bushes.colors]));
    });
    this.images.worldGround = this.groundSheet.canvas;
    this.images.worldBushes = this.bushesSheet.canvas;
    this.groundSprite = createSprite('worldGround', this.groundSheet.canvas);
    this.bushesSprite = createSprite('worldBushes', this.bushesSheet.canvas);
  }

  /** `distance` es lo que ha avanzado el suelo. */
  update(distance) {
    this.distance += distance;
  }

  setColors(colors, lighting) {
    this.groundSheet.setLight(lighting);
    const ownColors = this.bushes.colors.map((color) => colors.shadePlant(parseHex(color)));
    this.bushesSheet.setColors([...colors.bushes, ...ownColors]);
    this.baseColor = toCss(lighting.applyWet(parseHex(this.ground.base)));
  }

  drawBushes(graphics, view) {
    const y = DESIGN.GROUND_Y + view.top - this.bushesSprite.h;
    drawStrip(graphics, this.bushesSprite, y, this.distance * BUSHES_PARALLAX, view.width);
  }

  /** `surfaces` es el agua y la nieve que lo cubren. */
  drawGround(graphics, view, surfaces) {
    const y = DESIGN.GROUND_Y + view.top;
    drawStrip(graphics, this.groundSprite, y, this.distance, view.width);
    drawStrip(graphics, surfaces.groundSprite, y + surfaces.groundOffset, this.distance, view.width);

    // En pantallas muy altas el color de la tierra continúa por debajo del dibujo.
    const end = y + this.groundSprite.h;
    if (end < view.height) graphics.rect(this.baseColor, 0, end, view.width, view.height - end);
  }

  #getLitSheet(name, create) {
    if (!this.litSheets.has(name)) this.litSheets.set(name, create(this.images[name]));
    return this.litSheets.get(name);
  }
}

function createSprite(sheet, { width, height }) {
  return { sheet, x: 0, y: 0, w: width, h: height };
}

function drawStrip(graphics, sprite, y, distance, viewWidth) {
  for (let x = -(distance % sprite.w); x < viewWidth; x += sprite.w) graphics.sprite(sprite, x, y);
}
