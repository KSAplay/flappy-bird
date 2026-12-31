import { BIRD, COLLECTIBLES, PIPES } from '../config.js';
import { BIRD_FRAMES, COIN_FRAMES, WORLD_INKS } from '../data/sprites.js';
import { circlesTouch } from './collisions.js';

/** Lado de la celda de monedas y tintas en su hoja de sprites. */
const CELL_SIZE = 16;

/**
 * Monedas y tintas, siempre una como mucho por pareja de tuberías y en el centro de su hueco.
 * `x` e `y` marcan el centro de cada objeto.
 */
export class Collectibles {
  constructor() {
    this.items = [];
    this.time = 0;
    /** Monedas que faltan de la racha en curso. */
    this.pendingCoins = 0;
    /** La tubería que sigue a una racha o a una tinta siempre queda vacía. */
    this.skipsNext = false;
  }

  /** Decide si la pareja recién creada lleva algún objeto. */
  spawnInGap(pair, birdColor) {
    const type = this.#chooseType();
    if (!type) return;
    const item = { type, x: pair.x + PIPES.WIDTH / 2, y: pair.center };
    if (type === 'ink') item.color = chooseOtherColor(birdColor);
    this.items.push(item);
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
    const coinFrame = Math.floor(this.time / COLLECTIBLES.COIN_FRAME_TIME) % COIN_FRAMES.length;
    for (const item of this.items) {
      if (item.x - CELL_SIZE > rightEdge) continue;
      const sprite = item.type === 'ink' ? WORLD_INKS[item.color] : COIN_FRAMES[coinFrame];
      graphics.sprite(sprite, item.x - CELL_SIZE / 2, item.y - CELL_SIZE / 2);
    }
  }

  /** Devuelve 'coin', 'ink' o null. */
  #chooseType() {
    if (this.pendingCoins > 0) {
      this.pendingCoins -= 1;
      return 'coin';
    }
    if (this.skipsNext) {
      this.skipsNext = false;
      return null;
    }

    const { COIN_CHANCE, INK_CHANCE, STREAK_LENGTHS } = COLLECTIBLES;
    const roll = Math.random();
    if (roll >= COIN_CHANCE + INK_CHANCE) return null;
    this.skipsNext = true;
    if (roll >= COIN_CHANCE) return 'ink';
    this.pendingCoins = pickRandom(STREAK_LENGTHS) - 1;
    return 'coin';
  }
}

function chooseOtherColor(current) {
  const offset = 1 + Math.floor(Math.random() * (BIRD_FRAMES.length - 1));
  return (current + offset) % BIRD_FRAMES.length;
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}
