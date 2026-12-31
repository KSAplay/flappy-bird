import { COLLECTIBLES, PIPES, POWER_UPS } from '../config.js';
import { clamp, lerp, pickRandom, randomInteger, smoothstep } from '../core/math.js';
import { COLORS } from '../data/colors.js';
import { COIN_FRAMES, POWER_UP_SPRITES } from '../data/sprites.js';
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

/** Power-ups que no sirven de nada sin monedas: tras ellos salen casi seguidas. */
const COIN_POWER_UPS = Object.freeze(['magnet', 'double']);

/** Espacio sin monedas alrededor de un power-up que se coloca en una tubería ya creada. */
const POWER_UP_CLEARANCE = 16;

/** Vaivén de los power-ups: píxeles y veces por segundo. */
const BOB_HEIGHT = 2;
const BOB_RATE = 0.9;

/**
 * Objetos que se recogen al vuelo. `x` e `y` marcan el centro de cada uno y `type` es 'coin'
 * o el nombre de un power-up. Los power-ups guardan además la pareja de tuberías (`pair`) en la que
 * están, porque en cada una solo cabe uno.
 */
export class Collectibles {
  constructor() {
    this.items = [];
    this.time = 0;
    /** Tuberías que faltan para el próximo grupo de monedas. */
    this.pipesUntilCoins = randomInteger(...COLLECTIBLES.PIPES_PER_GROUP);
    this.pipesUntilPowerUp = randomInteger(...POWER_UPS.PIPES_BETWEEN);
    /** Power-ups pedidos desde el modo desarrollador que aún no tienen sitio. */
    this.requests = [];
    /** Tuberías que faltan para que se acaben los grupos seguidos tras un power-up de monedas. */
    this.boostedPipes = 0;
  }

  /** Se llama con cada pareja de tuberías creada y con la anterior, que falta en la primera. */
  onPipeSpawn(pair, previous) {
    this.pipesUntilCoins -= 1;
    this.pipesUntilPowerUp -= 1;
    this.boostedPipes -= 1;
    if (this.pipesUntilPowerUp <= 0) {
      this.pipesUntilPowerUp = randomInteger(...POWER_UPS.PIPES_BETWEEN);
      this.#placePowerUp(pair, pickRandom(Object.keys(POWER_UP_SPRITES)));
    }
    if (this.pipesUntilCoins > 0 || !previous) return;
    // Junto a un power-up no hay monedas.
    if (this.#hasPowerUp(pair) || this.#hasPowerUp(previous)) return;

    const isBoosted = this.boostedPipes > 0;
    let coins = createCoinGroup(previous, pair);
    // Con las tuberías muy juntas no cabe un grupo: se intenta en el siguiente espacio,
    // salvo tras un power-up de monedas, que siempre tiene que encontrarlas.
    if (coins.length === 0 && isBoosted) coins = createCoinTrail(previous, pair);
    if (coins.length === 0) return;
    this.items.push(...coins);
    const { PIPES_PER_GROUP, PIPES_PER_GROUP_BOOSTED } = COLLECTIBLES;
    this.pipesUntilCoins = randomInteger(...(isBoosted ? PIPES_PER_GROUP_BOOSTED : PIPES_PER_GROUP));
  }

  /**
   * Mueve los objetos a la velocidad del suelo y devuelve los que ha recogido el pájaro.
   * Con `hasMagnet`, las monedas van hacia él.
   */
  update(dt, speed, { bird, leftEdge, hasMagnet }) {
    this.time += dt;
    const collected = [];
    this.items = this.items.filter((item) => {
      item.x -= speed * dt;
      if (hasMagnet && item.type === 'coin') attract(item, bird, dt, speed);
      const radius = item.type === 'coin' ? COLLECTIBLES.COIN_RADIUS : POWER_UPS.RADIUS;
      if (circlesTouch(bird.x, bird.y, bird.radius, item.x, item.y, radius)) {
        collected.push(item);
        return false;
      }
      return item.x > leftEdge - CELL_SIZE;
    });
    return collected;
  }

  /** Pide un power-up, que saldrá en el primer hueco libre. */
  request(type) {
    this.requests.push(type);
  }

  /** Power-ups pedidos de un tipo que esperan sitio o que están más allá de `x`. */
  countRequested(type, x) {
    let count = 0;
    for (const request of this.requests) if (request === type) count += 1;
    for (const item of this.items) if (item.isRequested && item.type === type && item.x > x) count += 1;
    return count;
  }

  /** Coloca los pedidos, uno por pareja, a partir de `minX`. Los que no caben esperan a las siguientes. */
  placeRequests(pairs, minX) {
    while (this.requests.length > 0) {
      const pair = pairs.find((candidate) => candidate.x >= minX && !this.#hasPowerUp(candidate));
      if (!pair) return;
      const powerUp = this.#placePowerUp(pair, this.requests.shift());
      powerUp.isRequested = true;
      this.items = this.items.filter(
        ({ type, x }) => type !== 'coin' || Math.abs(x - powerUp.x) >= POWER_UP_CLEARANCE,
      );
    }
  }

  /** Quita los power-ups que hay por delante y los pedidos. */
  clearPowerUps() {
    this.requests = [];
    this.items = this.items.filter(({ type }) => type === 'coin');
  }

  draw(graphics, rightEdge) {
    const coinFrame = Math.floor(this.time / COLLECTIBLES.COIN_FRAME_TIME) % COIN_FRAMES.length;
    const bob = Math.round(BOB_HEIGHT * Math.sin(this.time * BOB_RATE * Math.PI * 2));
    for (const { type, x, y } of this.items) {
      if (x - CELL_SIZE > rightEdge) continue;
      if (type === 'coin') graphics.sprite(COIN_FRAMES[coinFrame], x - CELL_SIZE / 2, y - CELL_SIZE / 2);
      else this.#drawPowerUp(graphics, POWER_UP_SPRITES[type], x, y + bob);
    }
  }

  #hasPowerUp(pair) {
    return this.items.some((item) => item.pair === pair);
  }

  /** Pone un power-up en el centro de un hueco y lo devuelve. */
  #placePowerUp(pair, type) {
    const powerUp = { type, pair, x: pair.x + PIPES.WIDTH / 2, y: pair.center };
    this.items.push(powerUp);
    if (COIN_POWER_UPS.includes(type)) {
      this.boostedPipes = COLLECTIBLES.PIPES_BOOSTED;
      // El primer grupo va en cuanto se deja atrás el power-up.
      this.pipesUntilCoins = 2;
    }
    return powerUp;
  }

  /** Con un anillo que se abre, para que se distinga de lejos. */
  #drawPowerUp(graphics, sprite, x, y) {
    const pulse = this.time % 1;
    graphics.faded(0.7 * (1 - pulse), () => {
      graphics.ring(COLORS.WHITE, Math.round(x), Math.round(y), 8 + Math.round(pulse * 5));
    });
    graphics.sprite(sprite, x - sprite.w / 2, y - sprite.h / 2);
  }
}

/** Acerca una moneda al pájaro si está al alcance del imán. `speed` es la velocidad de la partida. */
function attract(coin, bird, dt, speed) {
  const { MAGNET_RANGE, MAGNET_LEAD_TIME, MAGNET_SPEED } = POWER_UPS;
  const dx = bird.x - coin.x;
  const dy = bird.y - coin.y;
  const distance = Math.hypot(dx, dy);
  if (distance === 0 || distance > MAGNET_RANGE + speed * MAGNET_LEAD_TIME) return;
  const step = Math.min(((MAGNET_SPEED + speed) * dt) / distance, 1);
  coin.x += dx * step;
  coin.y += dy * step;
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

/** Hilera de monedas que cruza el hueco de `pair`, para cuando no caben entre las tuberías. */
function createCoinTrail(previous, pair) {
  const step = pair.x - previous.x;
  const count = Math.floor(step / COLLECTIBLES.COIN_SPACING.MIN);
  const start = previous.x + PIPES.WIDTH / 2;
  const free = step - PIPES.WIDTH;
  return Array.from({ length: count }, (_, i) => {
    const x = start + ((i + 0.5) * step) / count;
    const path = lerp(previous.center, pair.center, smoothstep((x - previous.x - PIPES.WIDTH) / free));
    return { type: 'coin', x, y: Math.round(path) };
  });
}
