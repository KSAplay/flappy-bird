import { WEATHER, WIND } from '../../config.js';
import { WEATHER_TYPES } from '../../data/weather-types.js';
import { randomBetween } from '../../core/math.js';

const PHASE = Object.freeze({ CALM: 0, NORMAL: 1, STRONG: 2, HURRICANE: 3 });
/** Fuerza del viento en cada fase. */
const LEVELS = Object.freeze([0, WIND.NORMAL_LEVEL, 1, WIND.HURRICANE_LEVEL]);

/**
 * Viento que hace durante un clima. Avanza por fases, de una en una: calma, normal, fuerte y
 * huracán. En cada una hay una pequeña probabilidad de pasar a la siguiente, y al pasar empieza
 * a contar otra vez la duración del clima.
 */
export class WindPhases {
  constructor() {
    this.phase = PHASE.CALM;
    /** 1 a favor (hacia la derecha) y -1 en contra. */
    this.side = 1;
    this.odds = WEATHER_TYPES.clear.wind;
    /** Ha tocado un huracán: recorre las fases deprisa hasta llegar a él. */
    this.isRushing = false;
    /** Segundos que dura el clima con el viento de esta fase. */
    this.duration = WEATHER.FIRST_DURATION;
    /** Segundos que faltan para subir de fase, o infinito si no va a subir. */
    this.timeToRise = Infinity;
  }

  /** Viento de la fase actual: positivo a favor y negativo en contra. */
  get level() {
    return this.side * LEVELS[this.phase];
  }

  /** Viento de la fase siguiente. */
  get nextLevel() {
    return this.side * LEVELS[Math.min(this.phase + 1, PHASE.HURRICANE)];
  }

  /** Sortea el viento de un clima que empieza. */
  start(type) {
    this.odds = WEATHER_TYPES[type].wind;
    this.isRushing = Math.random() < this.odds.hurricaneChance;
    // Los huracanes son siempre a favor.
    this.side = this.isRushing || Math.random() < WIND.TAIL_CHANCE ? 1 : -1;
    this.phase = this.#chooseFirstPhase();
    this.#plan();
  }

  /** Avanza el tiempo y devuelve si acaba de subir de fase. */
  update(dt) {
    this.timeToRise -= dt;
    if (this.timeToRise > 0) return false;
    this.phase += 1;
    this.#plan();
    return true;
  }

  /** Deja de subir de fase. */
  hold() {
    this.timeToRise = Infinity;
  }

  /** Si hay un huracán, lo deja en viento normal. Devuelve si lo había. */
  calmHurricane() {
    if (this.phase !== PHASE.HURRICANE) return false;
    this.phase = PHASE.NORMAL;
    this.#plan();
    return true;
  }

  #chooseFirstPhase() {
    const { chance, strongChance } = this.odds;
    if (Math.random() >= chance) return PHASE.CALM;
    // Un huracán no se salta ninguna fase.
    return !this.isRushing && Math.random() < strongChance ? PHASE.STRONG : PHASE.NORMAL;
  }

  /** Decide lo que dura la fase y si subirá, y cuándo. */
  #plan() {
    const isHurricane = this.phase === PHASE.HURRICANE;
    if (isHurricane) this.isRushing = false;
    const { MIN_DURATION, MAX_DURATION } = WEATHER;
    this.duration = randomBetween(...(isHurricane ? WIND.HURRICANE_DURATION : [MIN_DURATION, MAX_DURATION]));
    if (this.isRushing) this.timeToRise = randomBetween(...WIND.RUSH_TIME);
    else if (Math.random() < this.#riseChance) this.timeToRise = this.duration * randomBetween(...WIND.RISE_MOMENT);
    else this.timeToRise = Infinity;
  }

  /** Probabilidad de pasar a la fase siguiente. */
  get #riseChance() {
    if (this.phase === PHASE.CALM) return this.odds.riseChance;
    if (this.phase === PHASE.NORMAL) return WIND.RISE_CHANCES.STRONG;
    const canBeHurricane = this.phase === PHASE.STRONG && this.side > 0 && this.odds.hurricaneChance > 0;
    return canBeHurricane ? WIND.RISE_CHANCES.HURRICANE : 0;
  }
}
