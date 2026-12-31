import { DEVELOPER, WEATHER, WIND } from '../../config.js';
import { WEATHER_LEVELS, WEATHER_TYPES } from '../../data/weather-types.js';
import { approach, randomBetween } from '../../core/math.js';

/** Decide qué clima hace y pasa de uno a otro poco a poco. Siempre empieza despejado. */
export class Forecast {
  constructor() {
    /** Fuerza actual de cada fenómeno, de 0 a 1. */
    this.levels = Object.fromEntries(WEATHER_LEVELS.map((name) => [name, 0]));
    /** Viento, de -1 a 1: positivo a favor (hacia la derecha) y negativo en contra. */
    this.wind = 0;
    this.targetWind = 0;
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
    if (this.timeLeft <= 0 && this.fixedType === null) this.change(chooseNext(this.type));

    const target = WEATHER_TYPES[this.type].levels;
    for (const name of WEATHER_LEVELS) {
      this.levels[name] = approach(this.levels[name], target[name] ?? 0, dt / this.transition);
    }
    this.wind = approach(this.wind, this.targetWind, dt / this.transition);
  }

  /** Viento que hará dentro de unos segundos si no cambia el clima. */
  getWindIn(seconds) {
    return approach(this.wind, this.targetWind, seconds / this.transition);
  }

  change(type) {
    this.type = type;
    this.targetWind = this.fixedWind ?? chooseWind(type);
    this.timeLeft = randomBetween(WEATHER.MIN_DURATION, WEATHER.MAX_DURATION);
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
    this.targetWind = wind ?? chooseWind(this.type);
  }

  /** Los cambios hechos a mano son más rápidos. */
  #updateTransition() {
    const isFixed = this.fixedType !== null || this.fixedWind !== null;
    this.transition = isFixed ? DEVELOPER.WEATHER_TRANSITION : WEATHER.TRANSITION;
  }
}

/** Decide si soplará viento, hacia dónde y si será normal o fuerte. */
function chooseWind(type) {
  const { chance, strongChance } = WEATHER_TYPES[type].wind;
  if (Math.random() >= chance) return 0;
  const side = Math.random() < 0.5 ? -1 : 1;
  return side * (Math.random() < strongChance ? 1 : WIND.NORMAL_LEVEL);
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
