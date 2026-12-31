import { WIND } from '../../config.js';
import { approach, randomBetween } from '../../core/math.js';

/** Parte de la fuerza de una ráfaga que tiene la brisa de fondo. */
const BREEZE = 0.35;
/** Cuánto cambia el flujo del aire por segundo. */
const FLOW_RATE = 2;

/**
 * Viento. Los signos indican hacia dónde sopla: positivo a favor (derecha) y negativo en contra.
 *
 * - flow: aire que se ve; inclina la lluvia y la nieve y mueve las líneas de viento.
 * - push: empuje sobre el pájaro, de -1 a 1. Cada ráfaga se ve y se oye antes de empujar.
 */
export class Wind {
  /** `onGust` se llama al anunciar cada ráfaga. */
  constructor(onGust) {
    this.onGust = onGust;
    this.flow = 0;
    this.push = 0;
    this.breezeSide = Math.random() < 0.5 ? -1 : 1;
    this.#calmDown();
  }

  /** `strength` es la fuerza del viento, de 0 a 1. Sin `allowsGusts` solo queda la brisa. */
  update(dt, strength, allowsGusts) {
    if (!allowsGusts && this.phase !== 'calm') this.#calmDown();
    this.timeLeft -= dt;
    if (this.phase === 'calm') this.#waitForGust(strength, allowsGusts);
    else if (this.timeLeft <= 0) this.#advanceGust();

    const isGusting = this.phase !== 'calm';
    this.push = this.phase === 'blowing' ? this.gust : 0;
    const target = isGusting ? Math.sign(this.gust) : this.breezeSide * strength * BREEZE;
    this.flow = approach(this.flow, target, FLOW_RATE * dt);
  }

  #calmDown() {
    this.phase = 'calm';
    this.gust = 0;
    this.timeLeft = randomBetween(WIND.MIN_CALM, WIND.MAX_CALM);
  }

  #waitForGust(strength, allowsGusts) {
    if (this.timeLeft > 0 || !allowsGusts || strength < WIND.MIN_STRENGTH) return;
    const side = Math.random() < 0.5 ? -1 : 1;
    this.gust = side * strength * randomBetween(WIND.MIN_GUST, 1);
    this.breezeSide = side;
    this.phase = 'warning';
    this.timeLeft = WIND.WARNING_TIME;
    this.onGust();
  }

  #advanceGust() {
    if (this.phase === 'blowing') {
      this.#calmDown();
      return;
    }
    this.phase = 'blowing';
    this.timeLeft = randomBetween(WIND.MIN_BLOW, WIND.MAX_BLOW);
  }
}
