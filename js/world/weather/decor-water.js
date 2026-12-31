import { pickRandom } from '../../core/math.js';
import { Particles } from '../particles.js';
import { drip, repeatAtRate, splash } from './water-drops.js';

/** Gotas por segundo y por píxel de ancho: las que rebotan con lluvia fuerte y las que escurren de lo empapado. */
const RATES = Object.freeze({
  plants: { splash: 0.2, drip: 0.05 },
  items: { splash: 0.5, drip: 0.14 },
});
/** Las gotas de las hojas salen unos píxeles por debajo de la copa y caen poco rato. */
const LEAF_DEPTH = 5;
const LEAF_DRIP_LIFE = 0.3;
const ITEM_DRIP_LIFE = 0.8;

/** Agua sobre los árboles, los arbustos y los adornos: salpicaduras mientras llueve y goteo hasta que se secan. */
export class DecorWater {
  constructor() {
    this.particles = new Particles();
  }

  /** `distance` es lo que ha avanzado el suelo; el tercero, el paisaje (Background), y `width`, el ancho de la vista. */
  update(dt, distance, { weather, terrain, scenery }, width) {
    this.particles.update(dt, distance);
    const amounts = { rain: weather.levels.rain, wetness: weather.surfaces.wetness };
    if (amounts.wetness <= 0) return;
    this.color = weather.rainColor;
    if (terrain.plants.length > 0) this.#wetPlants(dt, terrain, width, amounts);
    scenery.forEachRoof((roof) => this.#wetItem(dt, roof, amounts));
  }

  draw(graphics) {
    this.particles.draw(graphics);
  }

  #wetPlants(dt, terrain, width, { rain, wetness }) {
    const { particles, color } = this;
    const chooseLeaf = () => {
      const x = Math.random() * width;
      const plant = pickRandom(terrain.plants);
      return { x, y: terrain.getPlantTop(plant, x), color, parallax: plant.parallax };
    };
    repeatAtRate(RATES.plants.splash * width * rain, dt, () => splash(particles, chooseLeaf()));
    repeatAtRate(RATES.plants.drip * width * wetness, dt, () => {
      const leaf = chooseLeaf();
      drip(particles, { ...leaf, y: leaf.y + LEAF_DEPTH, life: LEAF_DRIP_LIFE, floor: terrain.groundY });
    });
  }

  /** `roof` es lo que da Scenery.forEachRoof; sus columnas, las de findColumns. */
  #wetItem(dt, { x: left, y, columns, parallax, floor }, { rain, wetness }) {
    const { particles, color } = this;
    repeatAtRate(RATES.items.splash * columns.length * rain, dt, () => {
      const { x, top } = pickRandom(columns);
      splash(particles, { x: left + x, y: y + top, color, parallax });
    });
    repeatAtRate(RATES.items.drip * columns.length * wetness, dt, () => {
      const { x, bottom } = pickRandom(columns);
      if (y + bottom >= floor) return;
      drip(particles, { x: left + x, y: y + bottom, color, parallax, floor, life: ITEM_DRIP_LIFE });
    });
  }
}
