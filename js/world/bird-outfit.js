import { BIRD, UMBRELLA } from '../config.js';
import { approach, clamp } from '../core/math.js';
import { cropSprite } from '../core/pixels.js';
import { ACCESSORIES, ACCESSORY_SPRITES, HELMET_GLASS, WORLD_ACCESSORY_SPRITES } from '../data/accessories.js';
import { drawGlow } from './glow.js';
import { createCapSprites, drawSnowCap } from './weather/snow-caps.js';

/** Alto de accesorios.png. */
const SHEET_HEIGHT = Math.max(...Object.values(ACCESSORIES).map(({ h }) => h));
/** Nieve de cada accesorio, por nombre. */
const SNOW_CAPS = Object.fromEntries(
  Object.entries(ACCESSORY_SPRITES).map(([name, sprite]) => [name, createCapSprites(sprite, 'accessoriesSnow', SHEET_HEIGHT)]),
);
/** Orden en que se dibujan los que giran con el pájaro. */
const LAYERS = Object.freeze(['neck', 'eyes', 'head']);
/** Inclinación de la sombrilla: parte del giro del pájaro que sigue y grados con el viento al máximo. */
const UMBRELLA_TILT = 0.3;
const UMBRELLA_WIND_TILT = 12;

/** Cristal del casco con sus colores originales, para dibujarlo encendido. */
const LIT_GLASS = cropSprite(ACCESSORY_SPRITES.helmet, HELMET_GLASS);
/** Esquina y centro del cristal respecto al centro del pájaro. */
const GLASS_X = ACCESSORIES.helmet.x + HELMET_GLASS.x - BIRD.WIDTH / 2;
const GLASS_Y = ACCESSORIES.helmet.y + HELMET_GLASS.y - BIRD.HEIGHT / 2;
const LAMP_X = GLASS_X + HELMET_GLASS.w / 2;
const LAMP_Y = GLASS_Y + HELMET_GLASS.h / 2;

/** Dibuja un accesorio en su sitio, con el origen en el centro del pájaro. */
export function drawAccessory(graphics, name, sprites = ACCESSORY_SPRITES) {
  const { x, y, alpha = 1 } = ACCESSORIES[name];
  graphics.faded(alpha, () => graphics.sprite(sprites[name], x - BIRD.WIDTH / 2, y - BIRD.HEIGHT / 2));
}

/** Si el accesorio va detrás del pájaro y gira con él, como la capa. */
export function isWornBehind(name) {
  return Boolean(ACCESSORIES[name].isBehind);
}

function drawAccessorySnow(graphics, name, amount) {
  const { x, y } = ACCESSORIES[name];
  drawSnowCap(graphics, SNOW_CAPS[name], amount, x - BIRD.WIDTH / 2, y - BIRD.HEIGHT / 2);
}

/**
 * Accesorios que lleva puestos el pájaro. La sombrilla se abre sola cuando llueve o nieva,
 * y el foco del casco se enciende al oscurecer.
 */
export class BirdOutfit {
  /**
   * `items` son los nombres de cada tipo, o null: { head, eyes, neck, umbrella }.
   * En un escaparate (`isShowcase`), la sombrilla está siempre abierta y el foco, encendido.
   */
  constructor(items = {}, { isShowcase = false } = {}) {
    this.items = items;
    this.isShowcase = isShowcase;
    /** Cuánto está abierta la sombrilla, de 0 a 1. */
    this.umbrellaOpening = 0;
    this.wind = 0;
    /** Nieve acumulada en el paisaje y en la sombrilla, de 0 a 1. */
    this.umbrellaSnow = 0;
    /** Cuánto luce el foco, de 0 a 1. */
    this.lampLevel = 0;
  }

  /** Parte de la lluvia, la nieve y el viento que llega al pájaro. */
  get exposure() {
    return { water: 1 - this.umbrellaOpening, wind: 1 - this.umbrellaOpening * UMBRELLA.WIND_SHELTER };
  }

  /** Cambia los accesorios. Una sombrilla recién puesta empieza cerrada. */
  wear(items) {
    if (!this.items.umbrella) this.umbrellaOpening = 0;
    this.items = items;
  }

  /** `background` es una instancia de Background: da el clima y la oscuridad, y alumbra al pájaro. */
  update(dt, background) {
    const { weather, nightLights } = background;
    background.setBirdLamp(this.#hasLamp);
    this.lampLevel = this.isShowcase ? 1 : nightLights.level;
    if (!this.items.umbrella) return;
    const { rain, snow } = weather.levels;
    const isNeeded = this.isShowcase || Math.max(rain, snow) > UMBRELLA.MIN_LEVEL;
    this.umbrellaOpening = approach(this.umbrellaOpening, isNeeded ? 1 : 0, dt / UMBRELLA.OPENING_TIME);
    this.wind = weather.wind;
    this.umbrellaSnow = weather.surfaces.snow;
  }

  /** Va detrás del pájaro y casi derecha, aunque él se incline. `angle` es el giro del pájaro. */
  drawUmbrella(graphics, bird, angle) {
    if (!this.items.umbrella || this.umbrellaOpening <= 0) return;
    const degrees = clamp(-angle * UMBRELLA_TILT, -25, 25) + this.wind * UMBRELLA_WIND_TILT;
    graphics.transformed(bird.x, bird.y, { degrees, scale: bird.size * this.umbrellaOpening }, () => {
      drawAccessory(graphics, this.items.umbrella, WORLD_ACCESSORY_SPRITES);
      drawAccessorySnow(graphics, this.items.umbrella, this.umbrellaSnow);
    });
  }

  /** Lo que va detrás del pájaro, con su mismo giro. */
  drawBehind(graphics) {
    this.#drawLayers(graphics, true);
  }

  /** Se dibuja sobre el pájaro, con el mismo giro. `snow` es la nieve que lleva encima, de 0 a 1. */
  draw(graphics, snow = 0) {
    this.#drawLayers(graphics, false);
    if (this.items.head) drawAccessorySnow(graphics, this.items.head, snow);
    if (this.#hasLampOn()) {
      graphics.faded(this.lampLevel, () => graphics.sprite(LIT_GLASS, GLASS_X, GLASS_Y));
    }
  }

  /**
   * Halo del foco, alrededor del cristal. Va detrás del pájaro para no velar sus colores, y lo
   * sigue sin girar: girado, el círculo se deforma.
   */
  drawHalo(graphics, bird, angle) {
    if (!this.#hasLampOn()) return;
    const radians = (-angle * Math.PI) / 180;
    const x = LAMP_X * Math.cos(radians) - LAMP_Y * Math.sin(radians);
    const y = LAMP_X * Math.sin(radians) + LAMP_Y * Math.cos(radians);
    graphics.faded(this.lampLevel, () => {
      // drawGlow pide la esquina del píxel del centro.
      drawGlow(graphics, bird.x + x * bird.size - 0.5, bird.y + y * bird.size - 0.5, bird.time, bird.size);
    });
  }

  #drawLayers(graphics, isBehind) {
    for (const layer of LAYERS) {
      const name = this.items[layer];
      if (name && isWornBehind(name) === isBehind) drawAccessory(graphics, name, WORLD_ACCESSORY_SPRITES);
    }
  }

  get #hasLamp() {
    return this.items.head === 'helmet';
  }

  #hasLampOn() {
    return this.#hasLamp && this.lampLevel > 0;
  }
}
