import { BIRD, DESIGN, PIPES } from '../config.js';
import { WORLD_PIPE_SPRITES } from '../data/sprites.js';
import { circleTouchesRect } from './collisions.js';
import { drawPipeShadow } from './shadows.js';

/** El cuerpo de la tubería es un píxel más estrecho por lado que su boca. */
const BODY_INSET = 1;
/** Las parejas se crean un poco antes de que asomen por la derecha. */
const SPAWN_MARGIN = 20;

/**
 * Parejas de tuberías. Cada una guarda la `x` de su borde izquierdo y el centro de su hueco,
 * en coordenadas del diseño: así la partida es idéntica en cualquier pantalla.
 */
export class PipeField {
  /** `difficulty` decide la separación; `onSpawn(pareja)` avisa de cada pareja creada, para colocar objetos en su hueco. */
  constructor(color, difficulty, onSpawn) {
    this.sprites = WORLD_PIPE_SPRITES[color];
    this.difficulty = difficulty;
    this.onSpawn = onSpawn;
    this.pairs = [];
    /** Parejas creadas desde el principio de la partida. */
    this.count = 0;
  }

  /**
   * Avanza las tuberías, crea las que entran por la derecha y quita las que salen.
   * Devuelve cuántas parejas acaba de superar el pájaro.
   */
  update(distance, birdX, leftEdge, rightEdge) {
    let passed = 0;
    for (const pair of this.pairs) {
      pair.x -= distance;
      if (!pair.passed && pair.x + PIPES.WIDTH / 2 <= birdX) {
        pair.passed = true;
        passed += 1;
      }
    }
    if (this.pairs.length > 0 && this.pairs[0].x + PIPES.WIDTH < leftEdge) this.pairs.shift();
    this.fill(rightEdge);
    return passed;
  }

  /** Crea parejas hasta pasar el borde derecho visible. */
  fill(rightEdge) {
    // La primera se crea siempre: en pantallas estrechas empieza lejos del borde.
    while (this.count === 0 || this.#getNextX() < rightEdge + SPAWN_MARGIN) {
      const previous = this.pairs.at(-1);
      const pair = { x: this.#getNextX(), center: chooseCenter(previous?.center), passed: false };
      this.pairs.push(pair);
      this.count += 1;
      this.onSpawn(pair);
    }
  }

  collidesWith(x, y, radius) {
    return this.pairs.some((pair) => {
      if (pair.x > x + radius || pair.x + PIPES.WIDTH < x - radius) return false;
      const gapTop = pair.center - PIPES.GAP / 2;
      const gapBottom = pair.center + PIPES.GAP / 2;
      return (
        // La tubería de arriba no tiene fin: no se puede pasar por encima de ella.
        circleTouchesRect(x, y, radius, pair.x, -Infinity, PIPES.WIDTH, gapTop) ||
        circleTouchesRect(x, y, radius, pair.x, gapBottom, PIPES.WIDTH, DESIGN.GROUND_Y)
      );
    });
  }

  /** Parejas que se ven en la pantalla. */
  getVisible(leftEdge, rightEdge) {
    return this.pairs.filter(({ x }) => x <= rightEdge && x + PIPES.WIDTH >= leftEdge);
  }

  draw(graphics, { top: topEdge, left, right }, surfaces) {
    for (const pair of this.getVisible(left, right)) {
      const gapTop = Math.round(pair.center - PIPES.GAP / 2);
      this.#drawTopPipe(graphics, pair.x, topEdge, gapTop);
      this.#drawBottomPipe(graphics, pair.x, gapTop + PIPES.GAP);
      graphics.sprite(surfaces.pipeSprite, pair.x, gapTop + PIPES.GAP + surfaces.pipeOffset);
    }
  }

  drawShadows(graphics, light) {
    for (const { x } of this.pairs) {
      drawPipeShadow(graphics, light, x + BODY_INSET, PIPES.WIDTH - BODY_INSET * 2);
    }
  }

  #drawTopPipe(graphics, x, topEdge, end) {
    const capY = end - PIPES.CAP_HEIGHT;
    graphics.sprite(this.sprites.body, x, topEdge, PIPES.WIDTH, capY - topEdge);
    graphics.sprite(this.sprites.capDown, x, capY);
  }

  #drawBottomPipe(graphics, x, start) {
    const bodyY = start + PIPES.CAP_HEIGHT;
    graphics.sprite(this.sprites.capUp, x, start);
    graphics.sprite(this.sprites.body, x, bodyY, PIPES.WIDTH, DESIGN.GROUND_Y - bodyY);
  }

  #getNextX() {
    const last = this.pairs.at(-1);
    return last ? last.x + this.difficulty.getSpacing(this.count) : BIRD.START_X + PIPES.FIRST_DISTANCE;
  }
}

/** Elige la altura del siguiente hueco sin alejarse demasiado del anterior. */
function chooseCenter(previous) {
  const min = Math.max(PIPES.MIN_CENTER, (previous ?? -Infinity) - PIPES.MAX_STEP);
  const max = Math.min(PIPES.MAX_CENTER, (previous ?? Infinity) + PIPES.MAX_STEP);
  return Math.round(min + Math.random() * (max - min));
}
