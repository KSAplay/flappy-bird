import { getPowerUpColor } from '../art/power-ups.js';
import { COLORS } from '../data/colors.js';

/** Radio de la burbuja del escudo con el pájaro a su tamaño normal. */
const BUBBLE_RADIUS = 13;
/** Ondas del imán: radio de la mayor y veces por segundo que se cierran. */
const WAVE_RADIUS = 30;
const WAVE_RATE = 1.4;
const WAVE_OFFSETS = Object.freeze([0, 0.5]);
/** Segundos entre dos estelas al planear. */
const TRAIL_TIME = 0.05;

/** Lo que se ve alrededor del pájaro mientras lleva power-ups. */
export class PowerUpEffects {
  constructor(particles) {
    this.particles = particles;
    this.time = 0;
    this.trailTime = 0;
  }

  update(dt, powerUps, bird) {
    this.time += dt;
    if (!powerUps.has('glide')) return;
    this.trailTime += dt;
    if (this.trailTime < TRAIL_TIME) return;
    this.trailTime = 0;
    const y = bird.y + (Math.random() - 0.5) * 8;
    this.particles.emit({ x: bird.x - 8, y, vx: -20, life: 0.4, color: COLORS.WHITE, width: 5 });
  }

  draw(graphics, powerUps, bird) {
    if (powerUps.has('magnet') && !powerUps.isBlinkedOff('magnet')) this.#drawWaves(graphics, bird);
    if (powerUps.has('shield') && !powerUps.isBlinkedOff('shield')) this.#drawBubble(graphics, bird);
  }

  #drawBubble(graphics, bird) {
    const color = getPowerUpColor('shield');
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
    const color = getPowerUpColor('magnet');
    for (const offset of WAVE_OFFSETS) {
      const progress = (this.time * WAVE_RATE + offset) % 1;
      const radius = Math.max(Math.round(WAVE_RADIUS * bird.size * (1 - progress)), 6);
      graphics.faded(0.6 * progress, () => graphics.ring(color, Math.round(bird.x), Math.round(bird.y), radius));
    }
  }
}
