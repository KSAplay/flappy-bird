import { BIRD, DESIGN, PIPES, WIND } from '../config.js';
import { clamp, lerp, randomBetween, smoothstep } from '../core/math.js';
import { WORLD_PIPE_SPRITES } from '../data/sprites.js';
import { circleTouchesRect } from './collisions.js';
import { drawPipeShadow } from './shadows.js';

/** El cuerpo de la tubería es un píxel más estrecho por lado que su boca. */
const BODY_INSET = 1;
/**
 * Las parejas se crean antes de que asomen por la derecha: estos píxeles y, además,
 * lo que avanzan durante la antelación con la que se avisa de su hueco.
 */
const SPAWN_MARGIN = 20;
/** Holgura al pasar junto a una tubería por el camino del centro. */
const PATH_MARGIN = 3;
/** Parte del salto máximo que se permite aunque las parejas estén pegadas. */
const MIN_STEP_SHARE = 0.3;

/**
 * Parejas de tuberías. Cada una guarda la `x` de su borde izquierdo, el centro de su hueco y qué
 * partes ha roto el pájaro gigante. Van en coordenadas del diseño: así no dependen de la pantalla.
 */
export class PipeField {
  /**
   * `planNext(número, x)` da { spacing, speed }: la distancia desde la pareja que está en `x` hasta
   * la siguiente y la velocidad con la que se recorrerá. `onSpawn(pareja, anterior)` avisa de cada
   * pareja creada.
   */
  constructor(color, { planNext, onSpawn }) {
    this.sprites = WORLD_PIPE_SPRITES[color];
    this.planNext = planNext;
    this.onSpawn = onSpawn;
    this.pairs = [];
    /** Parejas creadas desde el principio de la partida. */
    this.count = 0;
  }

  /**
   * Avanza las tuberías, crea las que entran por la derecha y quita las que salen.
   * Devuelve cuántas parejas acaba de superar el pájaro.
   */
  update(dt, speed, birdX, { left: leftEdge, right: rightEdge }) {
    const distance = speed * dt;
    let passed = 0;
    for (const pair of this.pairs) {
      pair.x -= distance;
      if (!pair.passed && pair.x + PIPES.WIDTH / 2 <= birdX) {
        pair.passed = true;
        passed += 1;
      }
    }
    if (this.pairs.length > 0 && this.pairs[0].x + PIPES.WIDTH < leftEdge) this.pairs.shift();
    this.fill(rightEdge + SPAWN_MARGIN + speed * WIND.HINT_LEAD_TIME);
    return passed;
  }

  /** Crea parejas hasta pasar de `end`. */
  fill(end) {
    while ((this.pairs.at(-1)?.x ?? -Infinity) < end) {
      const previous = this.pairs.at(-1);
      const pair = { ...this.#placeNext(previous), passed: false, broken: {} };
      this.pairs.push(pair);
      this.count += 1;
      this.onSpawn(pair, previous);
    }
  }

  /** Sitio y altura del hueco de la pareja que sigue a `previous`, que falta en la primera. */
  #placeNext(previous) {
    const { MIN_CENTER, MAX_CENTER, FIRST_DISTANCE } = PIPES;
    if (!previous) {
      return { x: BIRD.START_X + FIRST_DISTANCE, center: Math.round(randomBetween(MIN_CENTER, MAX_CENTER)) };
    }
    const { spacing, speed } = this.planNext(this.count, previous.x);
    const seconds = (spacing - PIPES.WIDTH - BIRD.RADIUS * 2) / speed;
    return { x: previous.x + spacing, center: chooseCenter(previous.center, seconds) };
  }

  /** Tubería que toca un círculo, como { pair, part }, donde `part` es 'top' o 'bottom'; o null. */
  findHit(x, y, radius) {
    for (const pair of this.pairs) {
      if (pair.x > x + radius || pair.x + PIPES.WIDTH < x - radius) continue;
      const gapTop = pair.center - PIPES.GAP / 2;
      const gapBottom = pair.center + PIPES.GAP / 2;
      // La tubería de arriba no tiene fin: no se puede pasar por encima de ella.
      const hitsTop = circleTouchesRect(x, y, radius, pair.x, -Infinity, PIPES.WIDTH, gapTop);
      if (hitsTop && !pair.broken.top) return { pair, part: 'top' };
      const hitsBottom = circleTouchesRect(x, y, radius, pair.x, gapBottom, PIPES.WIDTH, DESIGN.GROUND_Y);
      if (hitsBottom && !pair.broken.bottom) return { pair, part: 'bottom' };
    }
    return null;
  }

  /**
   * Altura del camino en `x`: pasa por el centro de cada hueco y va de uno a otro sin tocar nada.
   * Antes de crear la primera pareja es la altura de salida.
   */
  getPathY(x) {
    const margin = BIRD.RADIUS + PATH_MARGIN;
    const index = this.pairs.findIndex((pair) => pair.x + PIPES.WIDTH + margin > x);
    const next = this.pairs[index];
    const previous = this.pairs[index - 1];
    if (!next) return BIRD.START_Y;
    if (!previous) return next.center;
    const start = previous.x + PIPES.WIDTH + margin;
    return lerp(previous.center, next.center, smoothstep((x - start) / (next.x - margin - start)));
  }

  /** Parejas que se ven en la pantalla. */
  getVisible(leftEdge, rightEdge) {
    return this.pairs.filter(({ x }) => x <= rightEdge && x + PIPES.WIDTH >= leftEdge);
  }

  /** Igual, sin las que ha roto el pájaro gigante. */
  getWhole(leftEdge, rightEdge) {
    return this.getVisible(leftEdge, rightEdge).filter(({ broken }) => !broken.top && !broken.bottom);
  }

  draw(graphics, { top: topEdge, left, right }, surfaces) {
    for (const pair of this.getVisible(left, right)) {
      const gapTop = Math.round(pair.center - PIPES.GAP / 2);
      if (!pair.broken.top) this.#drawTopPipe(graphics, pair.x, topEdge, gapTop);
      if (pair.broken.bottom) continue;
      this.#drawBottomPipe(graphics, pair.x, gapTop + PIPES.GAP);
      graphics.sprite(surfaces.pipeSprite, pair.x, gapTop + PIPES.GAP + surfaces.pipeOffset);
    }
  }

  /** Tapa con las tuberías las luces que tienen detrás. (`offsetX`, `offsetY`) pasa a la vista. */
  blockLights(lights, { top: topEdge, left, right }, offsetX, offsetY) {
    for (const { x, center, broken } of this.getVisible(left, right)) {
      const gapTop = Math.round(center - PIPES.GAP / 2);
      const gapBottom = gapTop + PIPES.GAP;
      const block = (start, end, inset) => {
        lights.block(x + inset + offsetX, start + offsetY, PIPES.WIDTH - inset * 2, end - start);
      };
      if (!broken.top) {
        block(topEdge, gapTop - PIPES.CAP_HEIGHT, BODY_INSET);
        block(gapTop - PIPES.CAP_HEIGHT, gapTop, 0);
      }
      if (!broken.bottom) {
        block(gapBottom, gapBottom + PIPES.CAP_HEIGHT, 0);
        block(gapBottom + PIPES.CAP_HEIGHT, DESIGN.GROUND_Y, BODY_INSET);
      }
    }
  }

  drawShadows(graphics, light) {
    for (const { x, broken } of this.pairs) {
      if (broken.bottom) continue;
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
}

/**
 * Elige la altura de un hueco sin alejarse demasiado del anterior: cuanto menos tiempo
 * (`seconds`) hay para ir de uno a otro, menor es el salto.
 */
function chooseCenter(previousCenter, seconds) {
  const { MIN_CENTER, MAX_CENTER, MAX_STEP, FULL_STEP_TIME } = PIPES;
  const step = MAX_STEP * clamp(seconds / FULL_STEP_TIME, MIN_STEP_SHARE, 1);
  const min = Math.max(MIN_CENTER, previousCenter - step);
  const max = Math.min(MAX_CENTER, previousCenter + step);
  return Math.round(randomBetween(min, max));
}
