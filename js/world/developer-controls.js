import { DEVELOPER } from '../config.js';
import { Autopilot } from './autopilot.js';

/**
 * Pone una partida en modo desarrollador: la juega la máquina, y el clima, el viento y la velocidad
 * se pueden fijar. Lo que no se fija sigue cambiando solo, como en cualquier partida. También se
 * pueden pedir power-ups.
 */
export class DeveloperControls {
  /** Lo que se ha fijado: tipo de clima, viento de -1 a 1 y velocidad en tanto por ciento. */
  #fixed = { weather: null, wind: null, speed: null };

  constructor(world) {
    this.world = world;
    world.autopilot = new Autopilot();
  }

  isFixed(name, value) {
    return this.#fixed[name] === value;
  }

  /** Fija un valor o, si ya lo estaba, lo suelta. */
  toggle(name, value) {
    this.#fix(name, this.isFixed(name, value) ? null : value);
  }

  /** Hace salir un power-up más adelante, si no hay ya demasiados iguales en camino ni toca perder. */
  requestPowerUp(type) {
    if (this.isLosing || this.countRequested(type) >= DEVELOPER.MAX_REQUESTS) return;
    this.world.collectibles.request(type);
  }

  /** Power-ups pedidos de un tipo a los que el pájaro aún no ha llegado. */
  countRequested(type) {
    const { bird, collectibles } = this.world;
    return collectibles.countRequested(type, bird.x);
  }

  get isLosing() {
    return this.world.autopilot.isClumsy;
  }

  /** Sin power-ups, para que nada proteja a la máquina. */
  lose() {
    this.world.removePowerUps();
    this.world.autopilot.makeClumsy();
  }

  /** Lo deja todo como en una partida normal. */
  release() {
    for (const name of Object.keys(this.#fixed)) this.#fix(name, null);
    this.world.autopilot = null;
  }

  #fix(name, value) {
    if (this.isFixed(name, value)) return;
    this.#fixed[name] = value;
    const { difficulty, weather } = this.world;
    if (name === 'weather') weather.forecast.fixType(value);
    else if (name === 'wind') weather.forecast.fixWind(value);
    else difficulty.fixSpeed(value);
  }
}
