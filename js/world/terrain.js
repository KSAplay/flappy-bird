import { BUSHES, paintBushes } from '../art/bushes.js';
import { GROUNDS, paintGround } from '../art/grounds.js';
import { paintTrees, paintTreeSample, TREE_COUNT } from '../art/trees.js';
import { parseHex, toCss } from '../core/color.js';
import { LitSheet } from './lit-sheet.js';
import { PlantStrip } from './plant-strip.js';

/** Fracción de la velocidad del suelo a la que se mueve cada tira de vegetación. */
const PARALLAX = Object.freeze({ trees: 0.17, bushes: 0.25 });

/** Hojas con los dibujos originales, que usa la tienda para sus muestras. */
export const getGroundSheet = (index) => `ground${index}`;
export const getBushesSheet = (index) => `bushes${index}`;
export const getTreeSampleSheet = (index) => `treeSample${index}`;

/** Suelo, árboles y arbustos elegidos en la tienda: tiras que se repiten, cada una a su velocidad. */
export class Terrain {
  /** Añade a `images` los dibujos de la tienda. */
  constructor(images) {
    this.images = images;
    GROUNDS.forEach((_, i) => (images[getGroundSheet(i)] = paintGround(i, images.ground)));
    BUSHES.forEach((_, i) => (images[getBushesSheet(i)] = paintBushes(i, images.bushes)));
    for (let i = 0; i < TREE_COUNT; i++) images[getTreeSampleSheet(i)] = paintTreeSample(i);
    /** Versiones para el paisaje de lo que ya se ha elegido alguna vez. */
    this.prepared = new Map();
    this.distance = 0;
    this.select({ ground: 0, bushes: 0, trees: null });
  }

  /** Índices de GROUNDS, BUSHES y TREES. Sin arbustos o sin árboles, su valor es null. */
  select({ ground, bushes, trees }) {
    this.ground = GROUNDS[ground];
    this.groundSheet = this.#prepare(getGroundSheet(ground), (name) => {
      return new LitSheet(this.images[name], { outlineTones: [this.ground.outline], getsWet: true });
    });
    const { width, height } = this.groundSheet.canvas;
    this.images.worldGround = this.groundSheet.canvas;
    this.groundSprite = { sheet: 'worldGround', x: 0, y: 0, w: width, h: height };

    /** Tiras de vegetación, de la más lejana a la más cercana. */
    this.plants = [];
    if (trees !== null) {
      this.plants.push(
        this.#prepare(`trees${trees}`, (name) => {
          return new PlantStrip(this.images, `${name}Lit`, paintTrees(trees), PARALLAX.trees);
        }),
      );
    }
    if (bushes !== null) {
      this.plants.push(
        this.#prepare(getBushesSheet(bushes), (name) => {
          return new PlantStrip(this.images, `${name}Lit`, this.images[name], PARALLAX.bushes);
        }),
      );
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

  /** Crea una versión para el paisaje la primera vez que se elige y después la reutiliza. */
  #prepare(name, create) {
    if (!this.prepared.has(name)) this.prepared.set(name, create(name));
    return this.prepared.get(name);
  }
}
