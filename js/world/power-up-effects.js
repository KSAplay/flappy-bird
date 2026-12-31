import { POWER_UPS } from '../config.js';
import { getPowerUpColor } from '../art/power-ups.js';
import { COLORS } from '../data/colors.js';

/** Radio de la burbuja del escudo. */
const BUBBLE_RADIUS = 13;
/** Ondas del imán: radio de la mayor y veces por segundo que se cierran. */
const WAVE_RADIUS = 30;
const WAVE_RATE = 1.4;
/** Segundos entre dos estelas al planear. */
const TRAIL_TIME = 0.05;

/** Lo que se ve alrededor del pájaro mientras lleva un power-up. */
export class PowerUpEffects {
  constructor(particles) {
    this.particles = particles;
    this.time = 0;
    this.trailTime = 0;
  }

  update(dt, { active }, bird) {
    this.time += dt;
    if (active !== 'glide') return;
    this.trailTime += dt;
    if (this.trailTime < TRAIL_TIME) return;
    this.trailTime = 0;
    const y = bird.y + (Math.random() - 0.5) * 8;
    this.particles.emit({ x: bird.x - 8, y, vx: -20, life: 0.4, color: COLORS.WHITE, width: 5 });
  }

  draw(graphics, { active, isEnding }, bird) {
    if (!active || (isEnding && isBlinkedOff(this.time))) return;
    const x = Math.round(bird.x);
    const y = Math.round(bird.y);
    const color = getPowerUpColor(active);
    if (active === 'shield') {
      graphics.faded(0.18, () => graphics.disc(color, x, y, BUBBLE_RADIUS - 1));
      graphics.faded(0.85, () => graphics.ring(color, x, y, BUBBLE_RADIUS));
      graphics.rect(COLORS.WHITE, x - 7, y - 9, 3, 1);
      graphics.rect(COLORS.WHITE, x - 9, y - 7, 2, 2);
    } else if (active === 'magnet') {
      for (const offset of [0, 0.5]) {
        const progress = (this.time * WAVE_RATE + offset) % 1;
        const radius = Math.round(WAVE_RADIUS * (1 - progress));
        graphics.faded(0.6 * progress, () => graphics.ring(color, x, y, Math.max(radius, 6)));
      }
    }
  }
}

/** Parpadeo común a todo lo que está a punto de terminar. */
export function isBlinkedOff(time) {
  return (time * POWER_UPS.BLINK_RATE) % 1 < 0.45;
}
