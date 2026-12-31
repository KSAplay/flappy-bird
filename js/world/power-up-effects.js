import { pickRandom, randomBetween } from '../core/math.js';
import { COLORS, POWER_UP_COLORS } from '../data/colors.js';

/** Radio de la burbuja del escudo con el pájaro a su tamaño normal. */
const BUBBLE_RADIUS = 13;
/** Ondas del imán: radio de la mayor y veces por segundo que se cierran. */
const WAVE_RADIUS = 30;
const WAVE_RATE = 1.4;
const WAVE_OFFSETS = Object.freeze([0, 0.5]);
/** Partículas que deja el pájaro con cada power-up, y segundos entre una y otra. */
const TRAILS = Object.freeze({
  glide: { interval: 0.05, create: createBreeze },
  turbo: { interval: 0.025, create: createFlame },
  double: { interval: 0.12, create: createGlint },
});
const FLAME_COLORS = Object.freeze([POWER_UP_COLORS.turbo, '#ffd34a', COLORS.WHITE]);

/** Lo que se ve alrededor del pájaro mientras lleva power-ups. */
export class PowerUpEffects {
  constructor(particles) {
    this.particles = particles;
    this.time = 0;
    /** Segundos desde la última partícula de cada estela. */
    this.trailTimes = Object.fromEntries(Object.keys(TRAILS).map((type) => [type, 0]));
  }

  update(dt, powerUps, bird) {
    this.time += dt;
    for (const [type, { interval, create }] of Object.entries(TRAILS)) {
      if (!powerUps.has(type)) continue;
      this.trailTimes[type] += dt;
      if (this.trailTimes[type] < interval) continue;
      this.trailTimes[type] = 0;
      this.particles.emit(create(bird));
    }
  }

  draw(graphics, powerUps, bird) {
    if (powerUps.has('magnet') && !powerUps.isBlinkedOff('magnet')) this.#drawWaves(graphics, bird);
    if (powerUps.has('shield') && !powerUps.isBlinkedOff('shield')) this.#drawBubble(graphics, bird);
  }

  #drawBubble(graphics, bird) {
    const color = POWER_UP_COLORS.shield;
    const x = Math.round(bird.x);
    const y = Math.round(bird.y);
    const radius = Math.round(BUBBLE_RADIUS * bird.size);
    graphics.faded(0.18, () => graphics.disc(color, x, y, radius - 1));
    graphics.faded(0.85, () => graphics.ring(color, x, y, radius));
    // Brillo en la parte alta.
    graphics.rect(COLORS.WHITE, x - Math.round(radius * 0.55), y - Math.round(radius * 0.7), 3, 1);
    graphics.rect(COLORS.WHITE, x - Math.round(radius * 0.7), y - Math.round(radius * 0.55), 2, 2);
  }

  #drawWaves(graphics, bird) {
    const color = POWER_UP_COLORS.magnet;
    for (const offset of WAVE_OFFSETS) {
      const progress = (this.time * WAVE_RATE + offset) % 1;
      const radius = Math.max(Math.round(WAVE_RADIUS * bird.size * (1 - progress)), 6);
      graphics.faded(0.6 * progress, () => graphics.ring(color, Math.round(bird.x), Math.round(bird.y), radius));
    }
  }
}

/** Raya de aire al planear. */
function createBreeze({ x, y }) {
  return { x: x - 8, y: y + randomBetween(-4, 4), vx: -20, life: 0.4, color: COLORS.WHITE, width: 5 };
}

/** Llama del turbo, que sale por la cola. */
function createFlame({ x, y, size }) {
  return {
    x: x - 9 * size,
    y: y + randomBetween(-3, 3) * size,
    vx: -randomBetween(40, 90),
    life: randomBetween(0.15, 0.35),
    color: pickRandom(FLAME_COLORS),
    width: 3,
    height: 2,
  };
}

/** Brillo dorado que sube, con el doble de monedas. */
function createGlint({ x, y, size }) {
  return {
    x: x + randomBetween(-10, 10) * size,
    y: y + randomBetween(-2, 8) * size,
    vy: -24,
    life: 0.5,
    color: POWER_UP_COLORS.magnet,
  };
}
