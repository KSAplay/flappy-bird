import { POWER_UPS } from '../config.js';

/**
 * Power-up que lleva el pájaro. Solo hay uno activo a la vez, y al terminar deja un momento
 * de protección para que el cambio no haga perder la partida.
 */
export class PowerUps {
  constructor() {
    /** 'shield', 'giant', 'glide', 'magnet' o null. */
    this.active = null;
    /** Segundos que le quedan. El escudo dura hasta que se usa. */
    this.timeLeft = 0;
    /** Segundos de protección después de un power-up. */
    this.grace = 0;
  }

  /** Atraviesa o rompe lo que toque, sin perder. */
  get isInvulnerable() {
    return this.active === 'giant' || this.active === 'glide' || this.grace > 0;
  }

  /** Parte del tiempo que queda, de 0 a 1. */
  get share() {
    return this.active === 'shield' ? 1 : this.timeLeft / POWER_UPS.DURATIONS[this.active];
  }

  /** Está a punto de terminar. */
  get isEnding() {
    return this.timeLeft < POWER_UPS.WARNING_TIME;
  }

  collect(type) {
    this.active = type;
    this.timeLeft = POWER_UPS.DURATIONS[type] ?? Infinity;
    this.grace = 0;
  }

  /** `isTouching` indica si el pájaro está dentro de una tubería. Devuelve si se acaba el power-up. */
  update(dt, isTouching) {
    // La protección no se retira hasta salir de la tubería que se está atravesando.
    if (this.grace > dt || !isTouching) this.grace = Math.max(0, this.grace - dt);
    if (!this.active) return false;
    this.timeLeft -= dt;
    if (this.timeLeft > 0) return false;
    this.end();
    return true;
  }

  end() {
    this.active = null;
    this.timeLeft = 0;
    this.grace = POWER_UPS.GRACE_TIME;
  }
}
