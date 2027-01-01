import { BIRD } from '../config.js';
import { clamp, randomBetween } from '../core/math.js';
import { BIRD_FRAMES } from '../data/sprites.js';
import { createCapSprites, drawSnowCap } from './weather/snow-caps.js';

/** Lo que gana por segundo bajo la lluvia o la nieve, y lo que conserva tras cada aleteo. */
const SOAK_RATE = 0.9;
const SNOW_RATE = 0.7;
const DRY_RATE = 0.12;
const KEPT_WATER = 0.5;
const KEPT_SNOW = 0.35;
/** Partículas que suelta como mucho en cada aleteo. */
const MAX_DROPS = 9;
const MAX_FLAKES = 11;
const DRIP_RATE = 2.5;

/** En pajaros.png, cada fotograma empieza a esta distancia del anterior. */
const FRAME_STEP = BIRD_FRAMES[0][1].y - BIRD_FRAMES[0][0].y;
/** Alto de pajaros.png: los fotogramas y, debajo, las miniaturas. */
const SHEET_HEIGHT = 76;
/** La nieve solo cuaja en las partes altas, la cabeza y el lomo, y en una capa fina. */
const LOWEST_SNOW_ROW = 4;
export const BIRD_SNOW = Object.freeze({
  depths: [1, 1, 1],
  shelter: 1,
  canHold: (x, y) => (y - BIRD_FRAMES[0][0].y) % FRAME_STEP <= LOWEST_SNOW_ROW,
});
/** Nieve de cada fotograma. Es igual en todos los colores. */
const SNOW_CAPS = BIRD_FRAMES[0].map((sprite) => createCapSprites(sprite, 'birdsSnow', SHEET_HEIGHT));

/** Agua y nieve que lleva encima el pájaro y que se sacude al aletear. */
export class BirdCoating {
  constructor() {
    /** De 0 a 1. */
    this.water = 0;
    this.snow = 0;
  }

  /** `weather` es una instancia de Weather. */
  update(dt, bird, weather, particles) {
    const { rain, snow } = weather.levels;
    // La sombrilla abierta para el agua y la nieve.
    const { water: exposure } = bird.outfit.exposure;
    this.water = clamp(this.water + (rain * exposure * SOAK_RATE - DRY_RATE) * dt, 0, 1);
    this.snow = clamp(this.snow + (snow * exposure * SNOW_RATE - DRY_RATE) * dt, 0, 1);
    if (Math.random() < this.water * DRIP_RATE * dt) {
      const x = bird.x + randomBetween(-5, 4);
      particles.emit({ x, y: bird.y + 6, gravity: 260, life: 1.2, color: weather.rainColor, height: 2 });
    }
  }

  /** Al aletear salpica el agua y la nieve que llevaba. */
  shake(bird, weather, particles) {
    const drops = Math.round(MAX_DROPS * this.water);
    for (let i = 0; i < drops; i++) scatter(bird, particles, { color: weather.rainColor, gravity: 330, size: 1 });
    const flakes = Math.round(MAX_FLAKES * this.snow);
    for (let i = 0; i < flakes; i++) {
      scatter(bird, particles, { color: weather.snowColor, gravity: 130, size: i % 3 === 0 ? 2 : 1 });
    }
    this.water *= KEPT_WATER;
    this.snow *= KEPT_SNOW;
  }

  /** Dibuja la nieve que lleva encima, con el origen en el centro del pájaro. */
  drawSnow(graphics, frame) {
    drawSnowCap(graphics, SNOW_CAPS[frame], this.snow, -BIRD.WIDTH / 2, -BIRD.HEIGHT / 2);
  }
}

/** Lanza una partícula desde el lomo, hacia arriba y hacia atrás. */
function scatter(bird, particles, { color, gravity, size }) {
  particles.emit({
    x: bird.x + randomBetween(-7, 5),
    y: bird.y + randomBetween(-6, 1),
    vx: randomBetween(-60, 45),
    vy: randomBetween(-75, 5),
    gravity,
    life: randomBetween(0.35, 0.7),
    color,
    width: size,
    height: size,
  });
}
