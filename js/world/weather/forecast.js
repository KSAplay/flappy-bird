import { WEATHER } from '../../config.js';
import { WEATHER_LEVELS, WEATHER_TYPES } from '../../data/weather-types.js';
import { approach, randomBetween } from '../../core/math.js';

/** Decide qué clima hace y pasa de uno a otro poco a poco. Siempre empieza despejado. */
export class Forecast {
  constructor() {
    /** Fuerza actual de cada fenómeno, de 0 a 1. */
    this.levels = Object.fromEntries(WEATHER_LEVELS.map((name) => [name, 0]));
    this.type = 'clear';
    this.timeLeft = WEATHER.FIRST_DURATION;
  }

  update(dt) {
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) this.change(chooseNext(this.type));

    const target = WEATHER_TYPES[this.type].levels;
    for (const name of WEATHER_LEVELS) {
      this.levels[name] = approach(this.levels[name], target[name] ?? 0, dt / WEATHER.TRANSITION);
    }
  }

  change(type) {
    this.type = type;
    this.timeLeft = randomBetween(WEATHER.MIN_DURATION, WEATHER.MAX_DURATION);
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
