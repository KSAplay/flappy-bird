import { BIRD, COLLECTIBLES, PIPES } from '../config.js';
import { clamp, lerp, pickRandom, randomInteger, smoothstep } from '../core/math.js';
import { COIN_FRAMES } from '../data/sprites.js';
import { circlesTouch } from './collisions.js';

/** Lado de la celda de cada objeto en su hoja de sprites. */
const CELL_SIZE = 16;

/**
 * Formas de los grupos: cuánto se separa cada moneda, en píxeles, del camino entre los dos huecos.
 * `t` va de 0 (primera moneda) a 1 (última).
 */
const GROUP_SHAPES = Object.freeze({
  arc: (t) => -14 * Math.sin(t * Math.PI),
  valley: (t) => 14 * Math.sin(t * Math.PI),
  wave: (t) => 11 * Math.sin(t * Math.PI * 2),
  diagonal: () => 0,
});

/** Objetos que se recogen al vuelo. `x` e `y` marcan el centro de cada uno. */
export class Collectibles {
  constructor() {
    this.items = [];
    this.time = 0;
    /** Tuberías que faltan para el próximo grupo de monedas. */
    this.pipesUntilCoins = randomInteger(...COLLECTIBLES.PIPES_PER_GROUP);
  }

  /** Se llama con cada pareja de tuberías creada y con la anterior, que falta en la primera. */
  onPipeSpawn(pair, previous) {
    this.pipesUntilCoins -= 1;
    if (this.pipesUntilCoins > 0 || !previous) return;
    const coins = createCoinGroup(previous, pair);
    // Con las tuberías muy juntas no cabe un grupo: se intenta en el siguiente espacio.
    if (coins.length === 0) return;
    this.items.push(...coins);
    this.pipesUntilCoins = randomInteger(...COLLECTIBLES.PIPES_PER_GROUP);
  }

  /** Mueve los objetos y devuelve los que ha recogido el pájaro. */
  update(dt, distance, bird, leftEdge) {
    this.time += dt;
    const collected = [];
    this.items = this.items.filter((item) => {
      item.x -= distance;
      if (circlesTouch(bird.x, bird.y, BIRD.RADIUS, item.x, item.y, COLLECTIBLES.COIN_RADIUS)) {
        collected.push(item);
        return false;
      }
      return item.x > leftEdge - CELL_SIZE;
    });
    return collected;
  }

  draw(graphics, rightEdge) {
    const coinFrame = Math.floor(this.time / COLLECTIBLES.COIN_FRAME_TIME) % COIN_FRAMES.length;
    for (const { x, y } of this.items) {
      if (x - CELL_SIZE > rightEdge) continue;
      graphics.sprite(COIN_FRAMES[coinFrame], x - CELL_SIZE / 2, y - CELL_SIZE / 2);
    }
  }
}

/**
 * Reparte monedas por el espacio libre entre dos parejas. Siguen el camino que tiene que hacer
 * el pájaro de un hueco al otro, así que siempre se pueden recoger volando.
 */
function createCoinGroup(previous, pair) {
  const { GROUP_SIZE, MIN_GROUP_SIZE, COIN_SPACING, PIPE_MARGIN, COIN_HEIGHTS } = COLLECTIBLES;
  const left = previous.x + PIPES.WIDTH + PIPE_MARGIN;
  const width = pair.x - PIPE_MARGIN - left;
  const count = Math.min(randomInteger(...GROUP_SIZE), Math.floor(width / COIN_SPACING.MIN) + 1);
  if (count < MIN_GROUP_SIZE) return [];

  const spacing = Math.min(width / (count - 1), COIN_SPACING.MAX);
  const start = left + (width - spacing * (count - 1)) / 2;
  const getOffset = GROUP_SHAPES[pickRandom(Object.keys(GROUP_SHAPES))];
  return Array.from({ length: count }, (_, i) => {
    const x = start + spacing * i;
    const path = lerp(previous.center, pair.center, smoothstep((x - left) / width));
    return { type: 'coin', x, y: Math.round(clamp(path + getOffset(i / (count - 1)), ...COIN_HEIGHTS)) };
  });
}
