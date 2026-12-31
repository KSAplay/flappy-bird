import { BIRD, COLLECTIBLES, PIPES } from '../config.js';
import { BIRD_FRAMES, COIN_FRAMES, INKS } from '../data/sprites.js';
import { circlesTouch } from './collisions.js';

/** Lado de la celda de monedas y tintas en su hoja de sprites. */
const CELL_SIZE = 16;

/** Monedas y tintas que aparecen entre las tuberías. `x` e `y` marcan el centro. */
export class Collectibles {
  constructor() {
    this.items = [];
    this.time = 0;
  }

  /**
   * A veces coloca un grupo entre dos parejas. Las monedas siguen el camino natural
   * de un hueco al otro; la última, si la hay, queda dentro del segundo hueco.
   */
  spawnBetween(previous, next, birdColor) {
    if (Math.random() >= COLLECTIBLES.GROUP_CHANCE) return;

    const start = previous.x + PIPES.WIDTH;
    const travel = PIPES.SPACING - PIPES.WIDTH / 2;
    const count = Math.random() < 0.5 ? 3 : 4;
    const hasInk = Math.random() < COLLECTIBLES.INK_CHANCE;

    for (let i = 1; i <= count; i++) {
      const offset = i * COLLECTIBLES.STEP;
      const progress = smoothStep(Math.min(offset / (travel - PIPES.WIDTH / 2), 1));
      const position = { x: start + offset, y: previous.center + (next.center - previous.center) * progress };
      const isInk = hasInk && i === count;
      this.items.push(
        isInk
          ? { ...position, type: 'ink', color: chooseOtherColor(birdColor) }
          : { ...position, type: 'coin', phase: i },
      );
    }
  }

  /** Mueve los objetos y devuelve los que ha recogido el pájaro. */
  update(dt, distance, bird, leftEdge) {
    this.time += dt;
    const collected = [];
    this.items = this.items.filter((item) => {
      item.x -= distance;
      const radius = item.type === 'ink' ? COLLECTIBLES.INK_RADIUS : COLLECTIBLES.COIN_RADIUS;
      if (circlesTouch(bird.x, bird.y, BIRD.RADIUS, item.x, item.y, radius)) {
        collected.push(item);
        return false;
      }
      return item.x > leftEdge - CELL_SIZE;
    });
    return collected;
  }

  draw(graphics, rightEdge) {
    for (const item of this.items) {
      if (item.x - CELL_SIZE > rightEdge) continue;
      graphics.sprite(this.#getSprite(item), item.x - CELL_SIZE / 2, item.y - CELL_SIZE / 2);
    }
  }

  #getSprite(item) {
    if (item.type === 'ink') return INKS[item.color];
    // Cada moneda del grupo gira un fotograma por delante de la anterior.
    const frame = Math.floor(this.time / COLLECTIBLES.COIN_FRAME_TIME) + item.phase;
    return COIN_FRAMES[frame % COIN_FRAMES.length];
  }
}

function chooseOtherColor(current) {
  const offset = 1 + Math.floor(Math.random() * (BIRD_FRAMES.length - 1));
  return (current + offset) % BIRD_FRAMES.length;
}

function smoothStep(t) {
  return t * t * (3 - 2 * t);
}
