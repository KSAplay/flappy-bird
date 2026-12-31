import { DEVELOPER, WEATHER, WIND } from '../../config.js';
import { WEATHER_LEVELS, WEATHER_TYPES } from '../../data/weather-types.js';
import { approach } from '../../core/math.js';
import { getHurricane } from './wind.js';
import { WindPhases } from './wind-phases.js';

/** Decide qué clima y qué viento hace, y pasa de uno a otro poco a poco. Siempre empieza despejado. */
export class Forecast {
  constructor() {
    /** Fuerza actual de cada fenómeno, de 0 a 1. */
    this.levels = Object.fromEntries(WEATHER_LEVELS.map((name) => [name, 0]));
    /**
     * Viento: positivo a favor (hacia la derecha) y negativo en contra. El fuerte vale 1 o -1,
     * y el huracán, WIND.HURRICANE_LEVEL.
     */
    this.wind = 0;
    this.targetWind = 0;
    this.windPhases = new WindPhases();
    this.type = 'clear';
    this.timeLeft = WEATHER.FIRST_DURATION;
    /** Clima y viento fijados a mano en el modo desarrollador, o null si se eligen solos. */
    this.fixedType = null;
    this.fixedWind = null;
    /** Segundos que tarda un clima en convertirse en otro. */
    this.transition = WEATHER.TRANSITION;
  }

  update(dt) {
    this.timeLeft -= dt;
    // Un clima fijado se repite, para que su viento siga cambiando.
    if (this.timeLeft <= 0) this.change(this.fixedType ?? chooseNext(this.type));
    else if (this.windPhases.update(dt)) this.#followWind();

    const target = WEATHER_TYPES[this.type].levels;
    for (const name of WEATHER_LEVELS) {
      this.levels[name] = approach(this.levels[name], target[name] ?? 0, dt / this.transition);
    }
    // Un huracán trae sus nubes aunque el cielo estuviera despejado.
    this.levels.clouds = Math.max(this.levels.clouds, WIND.HURRICANE.CLOUDS * getHurricane(this.wind));
    this.wind = approach(this.wind, this.targetWind, dt / this.transition);
  }

  /** Viento que hará dentro de unos segundos si no cambia el clima. Tiene en cuenta la próxima subida. */
  getWindIn(seconds) {
    const { timeToRise, nextLevel } = this.windPhases;
    const secondsBefore = Math.min(seconds, timeToRise);
    const wind = approach(this.wind, this.targetWind, secondsBefore / this.transition);
    return approach(wind, nextLevel, (seconds - secondsBefore) / this.transition);
  }

  change(type) {
    this.type = type;
    this.windPhases.start(type);
    this.#followWind();
  }

  /** Pone un clima y lo mantiene; con null, los siguientes vuelven a elegirse solos. */
  fixType(type) {
    this.fixedType = type;
    this.#updateTransition();
    if (type !== null) this.change(type);
  }

  /** Mantiene un viento, haga el clima que haga; con null, el clima actual vuelve a elegir el suyo. */
  fixWind(wind) {
    this.fixedWind = wind;
    this.#updateTransition();
    this.windPhases.start(this.type);
    this.#followWind();
  }

  /** Una partida nunca empieza en pleno huracán: si lo hay, se queda en viento normal. */
  calmHurricane() {
    if (this.windPhases.calmHurricane()) this.#followWind();
    this.wind = Math.min(this.wind, 1);
  }

  /** Aplica el viento de la fase actual, o el fijado, y reinicia la duración del clima. */
  #followWind() {
    this.targetWind = this.fixedWind ?? this.windPhases.level;
    this.timeLeft = this.windPhases.duration;
    if (this.fixedWind !== null) this.windPhases.hold();
  }

  /** Los cambios hechos a mano son más rápidos. */
  #updateTransition() {
    const isFixed = this.fixedType !== null || this.fixedWind !== null;
    this.transition = isFixed ? DEVELOPER.WEATHER_TRANSITION : WEATHER.TRANSITION;
  }
}

/** Elige otro clima según su frecuencia. */
function chooseNext(current) {
  const options = Object.entries(WEATHER_TYPES).filter(([type]) => isPossible(current, type));
  let roll = Math.random() * options.reduce((total, [, { weight }]) => total + weight, 0);
  return options.find(([, { weight }]) => (roll -= weight) < 0)?.[0] ?? 'clear';
}

/** No se repite el mismo clima, ni se pasa de la lluvia a la nieve de golpe. */
function isPossible(current, next) {
  const { levels: from } = WEATHER_TYPES[current];
  const { levels: to } = WEATHER_TYPES[next];
  return next !== current && !(from.rain && to.snow) && !(from.snow && to.rain);
}
