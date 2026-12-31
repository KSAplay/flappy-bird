import { parseHex, toCss } from '../core/color.js';
import { cutSprite } from '../core/pixels.js';
import { GROUNDS } from '../data/scenery.js';
import { BUSH_STRIPS, GROUND_STRIPS, TREE_STRIPS } from '../data/sprites.js';
import { LitSheet } from './lit-sheet.js';
import { PlantStrip } from './plant-strip.js';

/** Fracción de la velocidad del suelo a la que se mueve cada tira de vegetación. */
const PARALLAX = Object.freeze({ trees: 0.17, bushes: 0.25 });

/** Suelo, árboles y arbustos elegidos en la tienda: tiras que se repiten, cada una a su velocidad. */
export class Terrain {
  constructor(images) {
    this.images = images;
    /** Versiones para el paisaje de las tiras que ya se han elegido alguna vez. */
    this.prepared = new Map();
    this.distance = 0;
    this.select({ ground: 0, bushes: 0, trees: null });
  }

  /** Posiciones en GROUND_STRIPS, BUSH_STRIPS y TREE_STRIPS. Sin arbustos o sin árboles, su valor es null. */
  select({ ground, bushes, trees }) {
    this.ground = GROUNDS[ground];
    this.groundSheet = this.#prepare(GROUND_STRIPS[ground], (image) => {
      return new LitSheet(image, { outlineTones: [this.ground.outline], getsWet: true });
    });
    const { width, height } = this.groundSheet.canvas;
    this.images.worldGround = this.groundSheet.canvas;
    this.groundSprite = { sheet: 'worldGround', x: 0, y: 0, w: width, h: height };

    /** Tiras de vegetación, de la más lejana a la más cercana. */
    this.plants = [];
    if (trees !== null) this.plants.push(this.#preparePlants(TREE_STRIPS[trees], `worldTrees${trees}`, PARALLAX.trees));
    if (bushes !== null) {
      this.plants.push(this.#preparePlants(BUSH_STRIPS[bushes], `worldBushes${bushes}`, PARALLAX.bushes));
    }
  }

  /** `groundY` es la altura del suelo en la vista. */
  resize(groundY) {
    this.groundY = groundY;
  }

  /** `distance` es lo que ha avanzado el suelo. */
  update(distance) {
    this.distance += distance;
  }

  /** `snowTones` son los colores de la nieve y de su sombra. */
  setColors(colors, lighting, snowTones) {
    this.groundSheet.setLight(lighting);
    for (const plant of this.plants) plant.setColors(colors, lighting, snowTones);
    this.baseColor = toCss(lighting.applyWet(parseHex(this.ground.base)));
  }

  /** `snow` es la nieve acumulada, de 0 a 1. */
  drawPlants(graphics, view, snow) {
    const placement = { groundY: this.groundY, distance: this.distance, width: view.width, snow };
    for (const plant of this.plants) plant.draw(graphics, placement);
  }

  /** Altura, en la vista, a la que empieza una tira de `plants` en la columna `x`. */
  getPlantTop(plant, x) {
    return this.groundY - plant.getHeightAt(x, this.distance);
  }

  /** `surfaces` es el agua y la nieve que lo cubren. */
  drawGround(graphics, view, surfaces) {
    const y = this.groundY;
    graphics.strip(this.groundSprite, y, this.distance, view.width);
    graphics.strip(surfaces.groundSprite, y + surfaces.groundOffset, this.distance, view.width);

    // En pantallas muy altas el color de la tierra continúa por debajo del dibujo.
    const end = y + this.groundSprite.h;
    if (end < view.height) graphics.rect(this.baseColor, 0, end, view.width, view.height - end);
  }

  #preparePlants(strip, name, parallax) {
    return this.#prepare(strip, (image) => new PlantStrip(this.images, name, image, parallax));
  }

  /** Crea la versión para el paisaje de una tira la primera vez que se elige y después la reutiliza. */
  #prepare(strip, create) {
    if (!this.prepared.has(strip)) this.prepared.set(strip, create(cutSprite(this.images, strip)));
    return this.prepared.get(strip);
  }
}
