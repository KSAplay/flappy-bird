import { DAY_CYCLE } from '../config.js';
import { DAY_PALETTES, SEA_LAYERS } from '../data/day-palettes.js';
import { mixColors, parseHex } from '../core/color.js';

/** Paletas del diseño con los colores ya convertidos a números. */
const PALETTES = DAY_PALETTES.map((palette) => ({
  sky: palette.sky.map(parseHex),
  sea: parseHex(palette.sea),
  seaGlow: palette.seaGlow,
  bushes: palette.bushes.map(parseHex),
  clouds: palette.clouds.map(parseHex),
  light: parseHex(palette.light),
}));

/** Reloj del ciclo de día. Mezcla las dos paletas más cercanas a la hora actual. */
export class DayCycle {
  constructor(startHour = DAY_CYCLE.START_HOUR) {
    /** Hora actual, de 0 a 12 con decimales. */
    this.hour = startHour;
  }

  advance(seconds) {
    this.hour = (this.hour + (seconds * PALETTES.length) / DAY_CYCLE.DURATION) % PALETTES.length;
  }

  getColors() {
    const index = Math.floor(this.hour);
    const amount = this.hour - index;
    const from = PALETTES[index];
    const to = PALETTES[(index + 1) % PALETTES.length];
    const mixList = (key) => from[key].map((color, i) => mixColors(color, to[key][i], amount));

    const sea = mixColors(from.sea, to.sea, amount);
    const glow = from.seaGlow + (to.seaGlow - from.seaGlow) * amount;
    return {
      sky: mixList('sky'),
      bushes: mixList('bushes'),
      clouds: mixList('clouds'),
      light: mixColors(from.light, to.light, amount),
      sea: SEA_LAYERS.map(({ add }) => sea.map((channel, i) => channel + add[i] * glow)),
    };
  }
}
