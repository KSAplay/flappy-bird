import { getLuminance, mixColors, multiplyColors, parseHex } from '../../core/color.js';

/** Gris azulado de un cielo cubierto y de sus nubes, respecto al brillo que tendrían despejados. */
const OVERCAST_TINT = [0.7, 0.75, 0.84];
const STORM_CLOUD_TINT = [0.52, 0.57, 0.68];
/** Cuánto se acerca cada elemento a ese gris con el cielo del todo cubierto. */
const OVERCAST_SHARE = Object.freeze({ sky: 0.85, clouds: 0.8, sea: 0.65, bushes: 0.45 });
/** Luz que queda con el cielo cubierto. */
const OVERCAST_LIGHT = [0.72, 0.76, 0.86];

const MIST = [238, 243, 248];
/** Cuánto aclara la niebla el paisaje. */
const FOG_SHARE = Object.freeze({ sky: 0.35, clouds: 0.3, sea: 0.4, bushes: 0.35 });

const SNOW = parseHex('#f4f8ff');
/** Nieve posada en los arbustos: contorno, zona clara, transición y zona oscura. */
const BUSH_SNOW = [0, 0.85, 0.5, 0.12];
/** Cuánto blanquea la nieve los demás dibujos de vegetación, que además la acumulan encima. */
const PLANT_SNOW = 0.15;

/**
 * Colores del paisaje con el efecto del clima. Los de la hora siguen mandando: la niebla
 * o la nieve de noche son más oscuras que de día.
 */
export function applyWeather(colors, levels, snowCover) {
  const daylight = getLuminance(colors.light) / 255;
  const mist = MIST.map((channel, i) => (channel * colors.light[i] * (0.35 + 0.65 * daylight)) / 255);

  const grade = (color, part) => {
    const brightness = getLuminance(color);
    const tint = part === 'clouds' ? STORM_CLOUD_TINT : OVERCAST_TINT;
    const overcast = tint.map((channel) => channel * brightness);
    const covered = mixColors(color, overcast, OVERCAST_SHARE[part] * levels.clouds);
    return mixColors(covered, mist, FOG_SHARE[part] * levels.fog);
  };

  const snowColor = SNOW.map((channel, i) => (channel * colors.light[i]) / 255);
  return {
    sky: colors.sky.map((color) => grade(color, 'sky')),
    clouds: colors.clouds.map((color) => grade(color, 'clouds')),
    sea: colors.sea.map((color) => grade(color, 'sea')),
    bushes: colors.bushes.map((color, i) => mixColors(grade(color, 'bushes'), snowColor, BUSH_SNOW[i] * snowCover)),
    light: colors.light.map((channel, i) => channel * (1 + (OVERCAST_LIGHT[i] - 1) * levels.clouds)),
    mist,
    /** Tono de una flor o un tronco con la luz y el clima de este momento. */
    shadePlant: (color) => {
      return mixColors(grade(multiplyColors(color, colors.light), 'bushes'), snowColor, PLANT_SNOW * snowCover);
    },
  };
}
