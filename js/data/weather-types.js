/**
 * Tipos de clima.
 *
 * - weight: frecuencia con la que salen respecto a los demás.
 * - levels: fuerza de cada fenómeno, de 0 a 1; lo que no se indica vale 0.
 * - wind: probabilidades de su viento, de 0 a 1. Con nieve, el viento es una ventisca.
 *   - chance: el clima empieza ya con viento.
 *   - strongChance: ese viento es fuerte desde el principio.
 *   - riseChance: empieza en calma y el viento se levanta después.
 *   - hurricaneChance: toca huracán, y las fases del viento pasan deprisa hasta llegar a él.
 *     Con 0, tampoco puede salir de un viento fuerte.
 */
export const WEATHER_TYPES = Object.freeze({
  clear: {
    weight: 4,
    levels: {},
    wind: { chance: 0.12, strongChance: 0.2, riseChance: 0.12, hurricaneChance: 0.04 },
  },
  rain: {
    weight: 2,
    levels: { rain: 0.5, clouds: 0.6 },
    wind: { chance: 0.35, strongChance: 0.2, riseChance: 0.25, hurricaneChance: 0.06 },
  },
  storm: {
    weight: 1.5,
    levels: { rain: 1, clouds: 1, lightning: 1 },
    wind: { chance: 1, strongChance: 0.4, riseChance: 0, hurricaneChance: 0.1 },
  },
  snow: {
    weight: 2,
    levels: { snow: 1, clouds: 0.5 },
    wind: { chance: 0.4, strongChance: 0.35, riseChance: 0.25, hurricaneChance: 0 },
  },
  fog: {
    weight: 1.5,
    levels: { fog: 1, clouds: 0.35 },
    wind: { chance: 0, strongChance: 0, riseChance: 0, hurricaneChance: 0 },
  },
});

export const WEATHER_LEVELS = Object.freeze(['rain', 'snow', 'fog', 'clouds', 'lightning']);
