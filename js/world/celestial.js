import { mixColors, parseHex, toCss } from '../core/color.js';
import { CELESTIAL_SPRITES } from '../data/sprites.js';

/**
 * Sol, luna y estrellas. Salen por la izquierda, cruzan el cielo en arco y se ponen por la derecha.
 * Las horas van de 0 a 12, como en data/day-palettes.js; las que pasan de 12 son del día siguiente.
 */
const HOURS = 12;
const SUN = Object.freeze({ rise: 1.3, set: 8.9, radius: 9, strength: 1 });
const MOON = Object.freeze({ rise: 9.2, set: 13, radius: 7, strength: 0.45 });
/** Parte del recorrido que tarda la luz en aparecer y en apagarse. */
const TWILIGHT = 0.12;

/** Primera y última hora con estrellas, y lo que tardan en aparecer y desaparecer. */
const STARS = Object.freeze({ from: 8.9, to: 13.6, fade: 1 });
/** Una estrella por cada tantos píxeles de cielo. */
const STAR_AREA = 520;
const STAR_COLOR = '#f4f1ff';

/** Color de los halos: el del sol cambia entre lo alto y el horizonte. */
const HIGH_SUN_COLOR = parseHex('#ffe98f');
const LOW_SUN_COLOR = parseHex('#ff9d52');
const MOON_COLOR = '#c2c8ec';
/** Halos: cuánto sobresalen del sol o de la luna, y su opacidad. */
const HALOS = [
  { size: 9, alpha: 0.12 },
  { size: 4, alpha: 0.2 },
];

/** Astro que ilumina a esa hora, o null si no hay ninguno en el cielo. */
function findBody(hour) {
  for (const body of [SUN, MOON]) {
    // La luna pasa de medianoche: su recorrido sigue en la hora 0 del ciclo siguiente.
    for (const time of [hour, hour + HOURS]) {
      if (time > body.rise && time < body.set) {
        return { body, progress: (time - body.rise) / (body.set - body.rise) };
      }
    }
  }
  return null;
}

/**
 * De dónde llega la luz: `side` va de 1 (izquierda) a -1 (derecha) y `strength`, de 0 a 1,
 * es su fuerza. Cae a cero en cada relevo, y así el cambio de lado no se nota.
 */
export function getLightSource(hour) {
  const found = findBody(hour);
  if (!found) return { side: 0, strength: 0 };
  const { body, progress } = found;
  const edge = Math.min(progress, 1 - progress);
  return { side: Math.cos(progress * Math.PI), strength: body.strength * Math.min(edge / TWILIGHT, 1) };
}

/** Si el sol está bajo el horizonte. */
export function isNight(hour) {
  return hour < SUN.rise || hour > SUN.set;
}

export class Celestial {
  constructor() {
    this.time = 0;
    this.stars = [];
  }

  /** `horizonY` es la altura a la que asoman y se esconden los astros. */
  resize(width, horizonY) {
    this.width = width;
    this.horizonY = horizonY;
    const count = Math.round((width * horizonY) / STAR_AREA);
    this.stars = Array.from({ length: count }, () => ({
      x: Math.floor(Math.random() * width),
      // Más estrellas en lo alto que junto al horizonte.
      y: Math.floor(Math.random() ** 1.5 * horizonY * 0.9),
      phase: Math.random() * Math.PI * 2,
      rate: 0.6 + Math.random() * 1.6,
      isBig: Math.random() < 0.12,
    }));
  }

  update(dt) {
    this.time += dt;
  }

  /** `clarity` (0 a 1) es lo despejado que está el cielo. */
  draw(graphics, hour, clarity = 1) {
    this.#drawStars(graphics, getStarsAlpha(hour) * clarity);
    const found = findBody(hour);
    if (found && clarity > 0) graphics.faded(clarity, () => this.#drawBody(graphics, found));
  }

  #drawStars(graphics, visibility) {
    if (visibility <= 0) return;
    const { context } = graphics;
    context.save();
    for (const { x, y, phase, rate, isBig } of this.stars) {
      context.globalAlpha = visibility * (0.55 + 0.45 * Math.sin(this.time * rate + phase));
      graphics.rect(STAR_COLOR, x, y, 1, 1);
      if (!isBig) continue;
      context.globalAlpha *= 0.45;
      graphics.rect(STAR_COLOR, x - 1, y, 3, 1);
      graphics.rect(STAR_COLOR, x, y - 1, 1, 3);
    }
    context.restore();
  }

  #drawBody(graphics, { body, progress }) {
    const height = Math.sin(progress * Math.PI);
    const x = Math.round(this.width * (0.08 + 0.84 * progress));
    // Empieza y acaba escondido del todo bajo el horizonte.
    const y = Math.round(this.horizonY + body.radius - height * (this.horizonY * 0.82 + body.radius));

    const isSun = body === SUN;
    // Color del sol: 0 junto al horizonte y 1 en lo alto.
    const elevation = Math.min(height * 1.4, 1);
    const color = isSun ? toCss(mixColors(LOW_SUN_COLOR, HIGH_SUN_COLOR, elevation)) : MOON_COLOR;
    for (const { size, alpha } of HALOS) {
      graphics.faded(alpha, () => graphics.disc(color, x, y, body.radius + size));
    }
    const { highSun, lowSun, moon } = CELESTIAL_SPRITES;
    graphics.sprite(isSun ? lowSun : moon, x - body.radius, y - body.radius);
    if (isSun) graphics.faded(elevation, () => graphics.sprite(highSun, x - body.radius, y - body.radius));
  }
}

function getStarsAlpha(hour) {
  const time = hour < STARS.from ? hour + HOURS : hour;
  return Math.max(0, Math.min((time - STARS.from) / STARS.fade, (STARS.to - time) / STARS.fade, 1));
}
