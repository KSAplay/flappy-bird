import { ACCESSORIES, ACCESSORY_SHEET } from '../art/accessories.js';
import { BIRD, UMBRELLA } from '../config.js';
import { approach, clamp } from '../core/math.js';

const WORLD_SPRITES = ACCESSORY_SHEET.getSpritesFor('worldAccessories');
/** Orden en que se dibujan sobre el pájaro. */
const LAYERS = Object.freeze(['neck', 'eyes', 'head']);
/** Inclinación de la sombrilla: parte del giro del pájaro que sigue y grados con el viento al máximo. */
const UMBRELLA_TILT = 0.3;
const UMBRELLA_WIND_TILT = 12;

/** Dibuja un accesorio en su sitio, con el origen en el centro del pájaro. */
export function drawAccessory(graphics, name, sprites = ACCESSORY_SHEET.sprites) {
  const { x, y, alpha = 1 } = ACCESSORIES[name];
  graphics.faded(alpha, () => graphics.sprite(sprites[name], x - BIRD.WIDTH / 2, y - BIRD.HEIGHT / 2));
}

/** Accesorios que lleva puestos el pájaro. La sombrilla se abre sola cuando llueve o nieva. */
export class BirdOutfit {
  /** `items` son los nombres de cada tipo, o null: { head, eyes, neck, umbrella }. */
  constructor(items = {}) {
    this.items = items;
    /** Cuánto está abierta la sombrilla, de 0 a 1. */
    this.umbrellaOpening = 0;
    this.wind = 0;
  }

  /** Parte de la lluvia, la nieve y el viento que llega al pájaro. */
  get exposure() {
    return { water: 1 - this.umbrellaOpening, wind: 1 - this.umbrellaOpening * UMBRELLA.WIND_SHELTER };
  }

  /** `weather` es una instancia de Weather. */
  update(dt, weather) {
    if (!this.items.umbrella) return;
    const { rain, snow } = weather.levels;
    const isNeeded = Math.max(rain, snow) > UMBRELLA.MIN_LEVEL;
    this.umbrellaOpening = approach(this.umbrellaOpening, isNeeded ? 1 : 0, dt / UMBRELLA.OPENING_TIME);
    this.wind = weather.wind;
  }

  /** Va detrás del pájaro y casi derecha, aunque él se incline. `angle` es el giro del pájaro. */
  drawUmbrella(graphics, bird, angle) {
    if (this.umbrellaOpening <= 0) return;
    const degrees = clamp(-angle * UMBRELLA_TILT, -25, 25) + this.wind * UMBRELLA_WIND_TILT;
    graphics.transformed(bird.x, bird.y, { degrees, scale: bird.size * this.umbrellaOpening }, () => {
      drawAccessory(graphics, this.items.umbrella, WORLD_SPRITES);
    });
  }

  /** Se dibuja sobre el pájaro, con el mismo giro. */
  draw(graphics) {
    for (const layer of LAYERS) {
      if (this.items[layer]) drawAccessory(graphics, this.items[layer], WORLD_SPRITES);
    }
  }
}
