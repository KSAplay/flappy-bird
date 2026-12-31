/**
 * Tipos de clima.
 *
 * - weight: frecuencia con la que salen respecto a los demás.
 * - levels: fuerza de cada fenómeno, de 0 a 1; lo que no se indica vale 0.
 * - wind: probabilidad de que sople viento mientras dura ese clima y, si sopla, de que sea fuerte.
 *   Con nieve, el viento es una ventisca.
 */
export const WEATHER_TYPES = Object.freeze({
  clear: { weight: 4, levels: {}, wind: { chance: 0.08, strongChance: 0 } },
  rain: { weight: 2, levels: { rain: 0.5, clouds: 0.6 }, wind: { chance: 0.45, strongChance: 0.25 } },
  storm: { weight: 1.5, levels: { rain: 1, clouds: 1, lightning: 1 }, wind: { chance: 1, strongChance: 0.5 } },
  snow: { weight: 2, levels: { snow: 1, clouds: 0.5 }, wind: { chance: 0.5, strongChance: 0.4 } },
  fog: { weight: 1.5, levels: { fog: 1, clouds: 0.35 }, wind: { chance: 0, strongChance: 0 } },
});

export const WEATHER_LEVELS = Object.freeze(['rain', 'snow', 'fog', 'clouds', 'lightning']);
