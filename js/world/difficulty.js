import { DEVELOPER, DIFFICULTY } from '../config.js';
import { clamp, lerp } from '../core/math.js';

/**
 * Velocidad y separación de las tuberías según avanza la partida. El máximo depende de cuánto
 * se ve por delante del pájaro: con más margen para reaccionar, se puede ir más rápido.
 */
export class Difficulty {
  /** Parte de la mejora de pantalla ancha que se aplica, de 0 (móvil) a 1 (ordenador). */
  #wideness = 0;
  /** Avance hacia el máximo fijado a mano, de 0 a 1, o null si depende de la puntuación. */
  #fixedProgress = null;
  /** Cuánto cambia la velocidad por segundo hasta llegar a la que toca. */
  acceleration = DIFFICULTY.ACCELERATION;

  /** `distance` son los píxeles visibles por delante del pájaro. */
  setVisibleDistance(distance) {
    const { NARROW, WIDE } = DIFFICULTY;
    this.#wideness = clamp((distance - NARROW.VISIBLE) / (WIDE.VISIBLE - NARROW.VISIBLE), 0, 1);
  }

  /**
   * Fija la velocidad, en tanto por ciento de la inicial, y la separación que le corresponde.
   * Con null vuelven a depender de la puntuación.
   */
  fixSpeed(percent) {
    const { START_SPEED, WIDE } = DIFFICULTY;
    const speed = (START_SPEED * percent) / 100;
    this.#fixedProgress = percent === null ? null : (speed - START_SPEED) / (WIDE.MAX_SPEED - START_SPEED);
    this.acceleration = DEVELOPER.ACCELERATION;
  }

  /** Velocidad que corresponde a una puntuación, sin contar el viento. */
  getSpeed(score) {
    return this.#grow(DIFFICULTY.START_SPEED, 'MAX_SPEED', score);
  }

  /**
   * Distancia entre una pareja de tuberías y la siguiente, sin contar el viento. Depende de su número y no de la
   * puntuación del momento, porque en pantallas anchas se crean mucho antes de llegar a ellas.
   */
  getSpacing(pipeNumber) {
    return this.#grow(DIFFICULTY.START_SPACING, 'MAX_SPACING', pipeNumber);
  }

  /** Crece deprisa al principio y se suaviza al acercarse al máximo. */
  #grow(start, maxName, points) {
    const { NARROW, WIDE, MAX_AT_SCORE, EASING } = DIFFICULTY;
    if (this.#fixedProgress !== null) return lerp(start, WIDE[maxName], this.#fixedProgress);
    const max = NARROW[maxName] + (WIDE[maxName] - NARROW[maxName]) * this.#wideness;
    const progress = 1 - (1 - clamp(points / MAX_AT_SCORE, 0, 1)) ** EASING;
    return start + (max - start) * progress;
  }
}
