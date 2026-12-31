import { LAMP_GLASS, SCENERY_SHEET } from '../art/scenery.js';
import { DESIGN, SCENERY_TIMES } from '../config.js';
import { pickRandom, randomBetween } from '../core/math.js';

const SPRITES = SCENERY_SHEET.getSpritesFor('worldScenery');
/** Cristal con sus colores originales, para la farola encendida. */
const LIT_GLASS = Object.freeze({
  ...SCENERY_SHEET.sprites.lamp,
  ...LAMP_GLASS,
  x: SCENERY_SHEET.sprites.lamp.x + LAMP_GLASS.x,
});

/** Parte de la velocidad del suelo a la que se mueve cada plano. */
const PARALLAX = Object.freeze({ sky: 0.07, sea: 0.11, ground: 1 });
/** Línea de flotación de los barcos respecto al suelo. */
const WATERLINE = 181 - DESIGN.GROUND_Y;
/** Espacio libre a cada lado de una farola entre dos tuberías. */
const LAMP_MARGIN = 4;
/** Segundos por aleteo de las gaviotas, y su formación en uve. */
const GULL_FLAP_TIME = 0.28;
const FLOCK = Object.freeze([
  { x: 0, y: 7 },
  { x: 10, y: 3 },
  { x: 11, y: 12 },
  { x: 21, y: 0 },
  { x: 23, y: 17 },
]);
const FLOCK_WIDTH = 30;

/**
 * Tipos de adorno, con los nombres del catálogo: plano en el que van, velocidad propia, ancho,
 * altura a la que aparecen y cómo se dibujan. En los barcos, `y` es la línea de flotación.
 */
const TYPES = Object.freeze({
  lamp: {
    layer: 'ground',
    speed: 0,
    width: SPRITES.lamp.w,
    chooseY: (groundY) => groundY - SPRITES.lamp.h + 1,
    draw: (graphics, { x, y }, lightLevel) => {
      graphics.sprite(SPRITES.lamp, x, y);
      if (lightLevel <= 0) return;
      graphics.faded(lightLevel, () => graphics.sprite(LIT_GLASS, x + LAMP_GLASS.x, y + LAMP_GLASS.y));
    },
  },
  boats: {
    layer: 'sea',
    speed: 6,
    width: SPRITES.sailboat.w,
    chooseY: (groundY) => groundY + WATERLINE,
    draw: (graphics, { x, y, time, isVariant }) => {
      const sprite = isVariant ? SPRITES.steamboat : SPRITES.sailboat;
      // Se mece un píxel con el oleaje.
      graphics.sprite(sprite, x, y - sprite.h + Math.round(Math.sin(time * 1.6) * 0.8));
    },
  },
  birds: {
    layer: 'sky',
    speed: 13,
    width: FLOCK_WIDTH,
    chooseY: (groundY) => randomBetween(groundY * 0.12, groundY * 0.45),
    draw: (graphics, { x, y, time }) => {
      FLOCK.forEach((bird, i) => {
        const isUp = Math.floor(time / GULL_FLAP_TIME + i * 0.6) % 2 === 0;
        graphics.sprite(isUp ? SPRITES.gullUp : SPRITES.gullDown, x + bird.x, y + bird.y);
      });
    },
  },
  balloon: {
    layer: 'sky',
    speed: 7,
    width: SPRITES.balloon.w,
    chooseY: (groundY) => randomBetween(groundY * 0.12, groundY * 0.4),
    draw: (graphics, { x, y, time }) => {
      graphics.sprite(SPRITES.balloon, x, y + Math.round(Math.sin(time * 0.7) * 3));
    },
  },
});

/**
 * Adornos del fondo elegidos en la tienda. Aparecen por la derecha, de uno en uno y de vez en
 * cuando: hasta que no sale de la pantalla el último, no empieza a contar el siguiente.
 */
export class Scenery {
  constructor() {
    this.extras = [];
    this.items = [];
    /** Cuánto lucen las farolas, de 0 a 1. */
    this.lightLevel = 0;
    /** Adorno que hay que enseñar cuanto antes, porque se acaba de elegir. */
    this.featured = null;
    /** Farola que espera un espacio libre entre dos tuberías. */
    this.isLampPending = false;
    this.#restartTimer();
  }

  resize(width, groundY) {
    // Lo que ya está en pantalla se mueve con el suelo si cambia de altura.
    const shift = groundY - (this.groundY ?? groundY);
    for (const item of this.items) item.y += shift;
    this.width = width;
    this.groundY = groundY;
  }

  /** Cambia los adornos que pueden salir. `featured` es el que se acaba de añadir, si lo hay. */
  setExtras(extras, featured = null) {
    this.extras = extras;
    this.items = this.items.filter(({ type }) => extras.includes(type));
    this.isLampPending &&= extras.includes('lamp');
    this.featured = featured;
    if (featured) this.timeUntilNext = SCENERY_TIMES.FEATURED;
  }

  /** Con tuberías (`hasPipes`), las farolas esperan a que offerSpace les dé un sitio. */
  update(dt, distance, hasPipes) {
    for (const item of this.items) {
      const { layer, speed } = TYPES[item.type];
      item.time += dt;
      item.x -= distance * PARALLAX[layer] + speed * dt;
    }
    this.items = this.items.filter(({ type, x }) => x + TYPES[type].width > 0);

    if (this.isLampPending) {
      if (!hasPipes && distance > 0) this.#add('lamp', this.width);
    } else if (this.items.length === 0 || this.featured) {
      this.timeUntilNext -= dt;
      if (this.timeUntilNext <= 0) this.#addNext();
    }
  }

  /** Avisa de un espacio entre tuberías, de `start` a `end`, por si hay una farola esperando. */
  offerSpace(start, end) {
    const { width } = TYPES.lamp;
    const isOutside = start >= this.width;
    if (!this.isLampPending || !isOutside || end - start < width + LAMP_MARGIN * 2) return;
    this.#add('lamp', start + Math.round((end - start - width) / 2));
  }

  /** `layer` es 'sky', 'sea' o 'ground'. */
  draw(graphics, layer) {
    for (const item of this.items) {
      const type = TYPES[item.type];
      if (type.layer === layer) type.draw(graphics, item, this.lightLevel);
    }
  }

  addLights(lights) {
    for (const { type, x, y } of this.items) {
      if (type === 'lamp') lights.addGlow(x + LAMP_GLASS.x + LAMP_GLASS.w / 2, y + LAMP_GLASS.y + LAMP_GLASS.h / 2);
    }
  }

  #addNext() {
    const type = this.featured ?? pickRandom(this.extras);
    this.featured = null;
    if (type === 'lamp') this.isLampPending = true;
    else if (type) this.#add(type, this.width);
    this.#restartTimer();
  }

  #add(type, x) {
    if (type === 'lamp') this.isLampPending = false;
    const y = Math.round(TYPES[type].chooseY(this.groundY));
    this.items.push({ type, x, y, time: 0, isVariant: Math.random() < 0.5 });
  }

  #restartTimer() {
    this.timeUntilNext = randomBetween(...SCENERY_TIMES.INTERVAL);
  }
}
