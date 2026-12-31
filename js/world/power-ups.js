import { POWER_UPS } from '../config.js';

/** Con estos se atraviesa o se rompe lo que se toque. Al terminar dejan un momento de protección. */
const INVULNERABLE_TYPES = Object.freeze(['giant', 'glide']);

/**
 * Power-ups que lleva el pájaro. Se pueden llevar varios a la vez, cada uno con su tiempo;
 * recoger otro igual lo reinicia.
 */
export class PowerUps {
  constructor() {
    /** Segundos que le quedan a cada uno, en el orden en que se recogieron. */
    this.timeLeft = new Map();
    /** Segundos de protección, sin perder por tocar nada. */
    this.grace = 0;
  }

  /** Nombres de los que lleva: 'shield', 'giant', 'glide', 'magnet', 'turbo' o 'double'. */
  get active() {
    return this.timeLeft.keys();
  }

  has(type) {
    return this.timeLeft.has(type);
  }

  /** Atraviesa o rompe lo que toque, sin perder. */
  get isInvulnerable() {
    return this.grace > 0 || INVULNERABLE_TYPES.some((type) => this.has(type));
  }

  /** Está protegido solo por el margen que queda al terminar un power-up. */
  get isInGrace() {
    return this.grace > 0 && !INVULNERABLE_TYPES.some((type) => this.has(type));
  }

  /** Segundos que le quedan, o 0 si no lo lleva. */
  getTimeLeft(type) {
    return this.timeLeft.get(type) ?? 0;
  }

  /** Parte del tiempo que le queda, de 0 a 1. */
  getShare(type) {
    return this.getTimeLeft(type) / POWER_UPS.DURATIONS[type];
  }

  /** En los últimos momentos parpadea: indica si toca ocultarlo. */
  isBlinkedOff(type) {
    const seconds = this.getTimeLeft(type);
    return seconds < POWER_UPS.WARNING_TIME && isBlinkedOff(seconds);
  }

  collect(type) {
    this.timeLeft.set(type, POWER_UPS.DURATIONS[type]);
  }

  /** `isTouching` indica si el pájaro está dentro de una tubería. Devuelve si ha terminado alguno. */
  update(dt, isTouching) {
    // La protección no se retira hasta salir de la tubería que se está atravesando.
    if (this.grace > dt || !isTouching) this.grace = Math.max(0, this.grace - dt);
    let hasEnded = false;
    for (const [type, seconds] of this.timeLeft) {
      this.timeLeft.set(type, seconds - dt);
      if (seconds > dt) continue;
      this.timeLeft.delete(type);
      if (INVULNERABLE_TYPES.includes(type)) this.grace = POWER_UPS.GRACE_TIME;
      hasEnded = true;
    }
    return hasEnded;
  }

  /** Gasta el escudo en un choque. Devuelve si lo llevaba. */
  useShield() {
    if (!this.timeLeft.delete('shield')) return false;
    this.grace = POWER_UPS.GRACE_TIME;
    return true;
  }

  /** Al perder se queda sin nada. */
  clear() {
    this.timeLeft.clear();
    this.grace = 0;
  }
}

/** Parpadeo común a todo lo que está a punto de terminar. */
export function isBlinkedOff(seconds) {
  return (seconds * POWER_UPS.BLINK_RATE) % 1 < 0.45;
}
