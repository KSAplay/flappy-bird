import { lerp, pickRandom, randomBetween, wrap } from '../../core/math.js';
import { getGale, getHurricane } from './wind.js';

/** Una línea por cada tantos píxeles de ancho en un huracán, y parte que se ve con menos viento. */
const SPACING = 6;
const NORMAL_SHARE = 0.2;
const STRONG_SHARE = 0.4;
/** Velocidad en píxeles por segundo con viento fuerte. */
const SPEED = 330;
/** Viento a partir del cual se ven. */
const MIN_WIND = 0.12;
const COLOR = '#ffffff';
/** Espacio que recorren fuera de la pantalla antes de volver a entrar. */
const MARGIN = 60;
/** Cuánto se alargan con viento fuerte y, además, en un huracán. */
const GALE_STRETCH = 0.8;
const HURRICANE_STRETCH = 0.9;
/** Tramo de una línea ondulada, y altura de cada uno. */
const WAVE_STEP = 6;
const WAVE_HEIGHTS = [0, -1, -1, 0, 1, 1];

/** Líneas que cruzan la pantalla e indican hacia dónde sopla el viento. Cada una es distinta. */
export class WindLines {
  constructor() {
    this.lines = [];
    this.wind = 0;
  }

  resize(width, groundY) {
    this.period = width + MARGIN * 2;
    this.lowest = groundY - 14;
    this.lines = Array.from({ length: Math.ceil(width / SPACING) }, () => {
      const line = {};
      this.#restart(line);
      line.age = Math.random() * line.life;
      return line;
    });
  }

  update(dt, wind) {
    this.wind = wind;
    for (const line of this.lines) {
      line.age += dt;
      line.x = wrap(line.x + wind * SPEED * line.speed * dt, this.period);
      if (line.age >= line.life) this.#restart(line);
    }
  }

  draw(graphics) {
    const strength = Math.abs(this.wind);
    if (strength <= MIN_WIND) return;
    const gale = getGale(this.wind);
    const hurricane = getHurricane(this.wind);
    const count = this.lines.length * lerp(lerp(NORMAL_SHARE, STRONG_SHARE, gale), 1, hurricane);
    const stretch = 1 + GALE_STRETCH * gale + HURRICANE_STRETCH * hurricane;
    const visibility = Math.min((strength - MIN_WIND) * 3, 1);
    for (let i = 0; i < count; i++) {
      const line = this.lines[i];
      // Aparece y se desvanece a lo largo de su vida.
      const alpha = visibility * line.alpha * Math.sin((line.age / line.life) * Math.PI);
      graphics.faded(alpha, () => this.#drawLine(graphics, line, gale, stretch));
    }
  }

  /** Vuelve a sortear la línea: altura, largo, grosor, opacidad, ritmo y forma. */
  #restart(line) {
    line.x = Math.random() * this.period;
    line.y = Math.round(randomBetween(12, this.lowest));
    line.length = Math.round(randomBetween(8, 34));
    line.alpha = randomBetween(0.2, 0.85);
    line.speed = randomBetween(0.6, 1.3);
    line.isThick = Math.random() < 0.3;
    line.shape = pickRandom(['straight', 'straight', 'curl', 'wave']);
    line.life = randomBetween(0.5, 1.6);
    line.age = 0;
  }

  #drawLine(graphics, { x, y, length, isThick, shape }, gale, stretch) {
    const side = Math.sign(this.wind);
    const left = Math.round(x) - MARGIN;
    const width = Math.round(length * stretch);
    // Las líneas gruesas solo salen con viento fuerte.
    const height = isThick && gale > 0.5 ? 2 : 1;
    if (shape === 'wave') {
      this.#drawWave(graphics, left, y, width);
      return;
    }
    graphics.rect(COLOR, left, y, width, height);
    if (shape === 'curl') this.#drawCurl(graphics, side > 0 ? left + width : left - 1, y, side);
  }

  #drawWave(graphics, left, y, width) {
    for (let start = 0, i = 0; start < width; start += WAVE_STEP, i++) {
      graphics.rect(COLOR, left + start, y + WAVE_HEIGHTS[i % WAVE_HEIGHTS.length], Math.min(WAVE_STEP, width - start), 1);
    }
  }

  /** Remate en forma de gancho, en la punta de la línea. */
  #drawCurl(graphics, x, y, side) {
    graphics.rect(COLOR, x, y - 2, 1, 2);
    graphics.rect(COLOR, side > 0 ? x - 2 : x + 1, y - 3, 2, 1);
  }
}
