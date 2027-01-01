import { DENSE_FOG } from '../../config.js';
import { approach, lerp, randomBetween, smoothstep, wrap } from '../../core/math.js';

/** Bruma del fondo: alto sobre el suelo, franjas en que se degrada y opacidad junto al suelo. */
const HAZE = Object.freeze({ height: 96, steps: 12, alpha: 0.7 });
/** Velo por delante de la partida: opacidad máxima, parte que nunca se disipa y ritmo al que varía. */
const VEIL = Object.freeze({ alpha: 0.64, minDensity: 0.72, rate: 0.35 });
/**
 * Bancos de niebla que cruzan despacio. `spacing` es la distancia entre ellos, `parallax`, la parte
 * de la velocidad del suelo a la que pasan, y `top`, la parte del cielo que dejan libre.
 */
const FAR_BANKS = Object.freeze({ spacing: 48, length: [44, 100], thickness: 4, parallax: 0.18, alpha: 0.3, top: 0.55 });
const NEAR_BANKS = Object.freeze({ spacing: 30, length: [60, 130], thickness: 9, parallax: 0.7, alpha: 0.24, top: 0.08 });
/** Espacio que recorren fuera de la pantalla antes de volver a entrar. */
const MARGIN = 140;

/**
 * Niebla en dos planos: bruma al fondo, y un velo con bancos por delante de tuberías y pájaro.
 * De vez en cuando el velo se cierra unos segundos y casi no se ve nada.
 */
export class Fog {
  constructor() {
    this.farBanks = [];
    this.nearBanks = [];
    this.color = '';
    this.time = 0;
    this.thin();
  }

  /** Deja la niebla normal y vuelve a contar hasta el próximo momento denso. */
  thin() {
    this.isClosing = false;
    /** Cuánto se ha cerrado el velo, de 0 a 1. */
    this.closeness = 0;
    /** Segundos hasta que empiece a cerrarse o a abrirse. */
    this.timeLeft = randomBetween(...DENSE_FOG.INTERVAL);
  }

  /** `height` es el alto de la pantalla, con el suelo incluido. */
  resize(width, height, groundY) {
    this.width = width;
    this.height = height;
    this.groundY = groundY;
    this.period = width + MARGIN;
    this.farBanks = this.#createBanks(FAR_BANKS);
    this.nearBanks = this.#createBanks(NEAR_BANKS);
  }

  /** `level` es la fuerza de la niebla, de 0 a 1. */
  update(dt, distance, level) {
    this.time += dt;
    this.#updateVeil(dt, level);
    this.#moveBanks(this.farBanks, FAR_BANKS, dt, distance);
    this.#moveBanks(this.nearBanks, NEAR_BANKS, dt, distance);
  }

  drawBehind(graphics, level) {
    if (level <= 0) return;
    const { height, steps, alpha } = HAZE;
    const stepHeight = height / steps;
    for (let step = 0; step < steps; step++) {
      const y = this.groundY - height + step * stepHeight;
      graphics.faded(alpha * level * ((step + 1) / steps) ** 1.4, () => {
        graphics.rect(this.color, 0, y, this.width, stepHeight);
      });
    }
    this.#drawBanks(graphics, this.farBanks, FAR_BANKS, level);
  }

  /** Tapa en parte tuberías y pájaro, más o menos según el momento. */
  drawInFront(graphics, level) {
    if (level <= 0) return;
    const swell = 0.5 + 0.5 * Math.sin(this.time * VEIL.rate);
    const density = VEIL.minDensity + (1 - VEIL.minDensity) * swell;
    const alpha = lerp(VEIL.alpha * density, DENSE_FOG.VEIL_ALPHA, smoothstep(this.closeness));
    graphics.faded(alpha * level, () => {
      graphics.rect(this.color, 0, 0, this.width, this.height);
    });
    this.#drawBanks(graphics, this.nearBanks, NEAR_BANKS, level);
  }

  #updateVeil(dt, level) {
    const { INTERVAL, RAMP_TIME, DURATION } = DENSE_FOG;
    this.timeLeft -= dt;
    if (level < 1) {
      // Mientras la niebla llega o se va, el velo no se cierra.
      this.isClosing = false;
      this.timeLeft = randomBetween(...INTERVAL);
    } else if (this.timeLeft <= 0) {
      this.isClosing = !this.isClosing;
      this.timeLeft = this.isClosing ? RAMP_TIME + randomBetween(...DURATION) : RAMP_TIME + randomBetween(...INTERVAL);
    }
    this.closeness = approach(this.closeness, this.isClosing ? 1 : 0, dt / RAMP_TIME);
  }

  #createBanks({ spacing, length, thickness, top }) {
    const highest = this.groundY * top;
    return Array.from({ length: Math.ceil(this.period / spacing) }, (_, i) => ({
      x: i * spacing + Math.random() * spacing * 0.6,
      y: Math.round(randomBetween(highest, this.groundY - thickness * 2 - 4)),
      length: Math.round(randomBetween(...length)),
      drift: randomBetween(2, 6),
    }));
  }

  #moveBanks(banks, { parallax }, dt, distance) {
    for (const bank of banks) bank.x = wrap(bank.x - distance * parallax - bank.drift * dt, this.period);
  }

  #drawBanks(graphics, banks, { thickness, alpha }, level) {
    graphics.faded(alpha * level, () => {
      for (const { x, y, length } of banks) this.#drawBank(graphics, Math.round(x) - MARGIN, y, length, thickness);
    });
  }

  /** Franja con los bordes escalonados. */
  #drawBank(graphics, x, y, length, thickness) {
    const edge = Math.ceil(thickness * 0.6);
    graphics.rect(this.color, x + edge * 3, y - edge, length - edge * 8, edge);
    graphics.rect(this.color, x, y, length, thickness);
    graphics.rect(this.color, x + edge * 2, y + thickness, length - edge * 5, edge);
  }
}
