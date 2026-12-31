/**
 * Tipos de clima. `weight` es la frecuencia con la que salen respecto a los demás y `levels`,
 * la fuerza de cada fenómeno, de 0 a 1; lo que no se indica vale 0.
 */
export const WEATHER_TYPES = Object.freeze({
  clear: { weight: 4, levels: {} },
  windy: { weight: 2, levels: { wind: 0.8, clouds: 0.15 } },
  rain: { weight: 2, levels: { rain: 0.5, clouds: 0.6, wind: 0.35 } },
  storm: { weight: 1.5, levels: { rain: 1, clouds: 1, wind: 1, lightning: 1 } },
  snow: { weight: 2, levels: { snow: 1, clouds: 0.5, wind: 0.35 } },
  fog: { weight: 1.5, levels: { fog: 1, clouds: 0.35 } },
});

export const WEATHER_LEVELS = Object.freeze(['rain', 'snow', 'fog', 'clouds', 'wind', 'lightning']);
