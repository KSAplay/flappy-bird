import { PIPES } from '../../config.js';
import { randomBetween } from '../../core/math.js';
import { drip, repeatAtRate, splash } from './water-drops.js';

/** Veces por segundo que ocurre cada cosa en una tubería empapada. */
const DRIP_RATE = 1.4;
const TRICKLE_RATE = 2.2;
const SPLASH_RATE = 14;
const DRIP_LIFE = 2;
/** Margen para que el agua no pise el borde del dibujo. */
const INSET = 3;

/** Agua en las tuberías: gotas que cuelgan del borde, regueros y salpicaduras. */
export class PipeWater {
  constructor(particles) {
    this.particles = particles;
  }

  /** `pairs` son las parejas visibles; `rain` y `wetness` van de 0 a 1. */
  update(dt, pairs, { rain, wetness, color, groundY }) {
    if (wetness <= 0) return;
    for (const { x, center } of pairs) {
      const gapTop = Math.round(center - PIPES.GAP / 2);
      const gapBottom = gapTop + PIPES.GAP;
      const randomX = () => x + randomBetween(INSET, PIPES.WIDTH - INSET);

      repeatAtRate(DRIP_RATE * wetness, dt, () => {
        drip(this.particles, { x: randomX(), y: gapTop, color, floor: gapBottom, life: DRIP_LIFE });
      });
      repeatAtRate(TRICKLE_RATE * wetness, dt, () => this.#trickle(randomX(), gapTop, gapBottom, groundY, color));
      repeatAtRate(SPLASH_RATE * rain, dt, () => splash(this.particles, { x: randomX(), y: gapBottom, color }));
    }
  }

  /** Reguero que baja despacio por una de las dos tuberías. */
  #trickle(x, gapTop, gapBottom, groundY, color) {
    const isTop = Math.random() < 0.5;
    const [top, floor] = isTop ? [0, gapTop - PIPES.CAP_HEIGHT - 4] : [gapBottom + PIPES.CAP_HEIGHT, groundY - 4];
    if (floor <= top) return;
    this.particles.emit({
      x,
      y: randomBetween(top, floor),
      vy: randomBetween(18, 34),
      life: randomBetween(0.5, 1.1),
      color,
      height: 3,
      floor,
    });
  }
}
