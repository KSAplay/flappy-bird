import { AUTOPILOT, BIRD, PIPES } from '../config.js';
import { approach, clamp, randomBetween } from '../core/math.js';

/** Lo que puede separarse el pájaro del centro de un hueco sin rozar la tubería, con un píxel de margen. */
const SAFE_DISTANCE = PIPES.GAP / 2 - BIRD.RADIUS - 1;

/**
 * Juega la partida en el modo desarrollador. Aletea como una persona para seguir el camino que
 * pasa por el centro de los huecos y nunca pierde, hasta que se le pide que juegue mal.
 */
export class Autopilot {
  constructor() {
    this.startDelay = AUTOPILOT.START_DELAY;
    this.isClumsy = false;
    /** Al jugar mal: error máximo, lo que se desvía ahora del camino y segundos hasta el próximo cambio. */
    this.maxError = AUTOPILOT.START_ERROR;
    this.error = 0;
    this.errorTime = 0;
  }

  /** Mientras juega bien no puede perder, aunque un cambio brusco lo lleve contra una tubería. */
  get isSafe() {
    return !this.isClumsy;
  }

  /** Empieza a jugar mal, cada vez peor, hasta que pierda. */
  makeClumsy() {
    this.isClumsy = true;
  }

  /** Espera un momento en «Prepárate» y avisa de que toca empezar. */
  wantsToStart(dt) {
    this.startDelay -= dt;
    return this.startDelay <= 0;
  }

  /** Decide si toca aletear. `speed` es la velocidad de la partida. */
  wantsToFlap(dt, { bird, pipes, speed }) {
    if (this.isClumsy) this.#updateError(dt);
    const target = pipes.getPathY(bird.x + speed * AUTOPILOT.LOOKAHEAD) + this.error;
    return bird.y > target + AUTOPILOT.FLAP_OFFSET && bird.speed > AUTOPILOT.MIN_FALL_SPEED;
  }

  /**
   * Corrige la altura si el vuelo no llega a tiempo a un hueco. Pasa al cambiar de golpe la
   * velocidad o el viento, porque las tuberías que ya estaban puestas quedan demasiado juntas.
   */
  correct(dt, { bird, pipes }) {
    if (this.isClumsy) return;
    const path = pipes.getPathY(bird.x);
    const safeY = clamp(bird.y, path - SAFE_DISTANCE, path + SAFE_DISTANCE);
    bird.y = approach(bird.y, safeY, AUTOPILOT.CORRECTION_SPEED * dt);
  }

  #updateError(dt) {
    this.maxError += AUTOPILOT.ERROR_GROWTH * dt;
    this.errorTime -= dt;
    if (this.errorTime > 0) return;
    this.errorTime = AUTOPILOT.ERROR_TIME;
    const side = Math.random() < 0.5 ? -1 : 1;
    this.error = side * randomBetween(this.maxError / 2, this.maxError);
  }
}
