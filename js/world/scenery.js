import { LAMP_GLASS, SCENERY_SHEET } from '../art/scenery.js';
import { DESIGN, SCENERY } from '../config.js';
import { pickRandom, randomBetween } from '../core/math.js';
import { cropSprite } from '../core/pixel-art.js';

const SPRITES = SCENERY_SHEET.getSpritesFor('worldScenery');
/** Cristal con sus colores originales, para la farola encendida. */
const LIT_GLASS = cropSprite(SCENERY_SHEET.sprites.lamp, LAMP_GLASS);

/** Parte de la velocidad del suelo a la que se mueve cada plano. */
const PARALLAX = Object.freeze({ sky: 0.07, sea: 0.11, ground: 1 });
/** Línea de flotación de los barcos respecto al suelo. */
const WATERLINE = 181 - DESIGN.GROUND_Y;
/** Espacio libre a cada lado de una farola o un banco entre dos tuberías. */
const GROUND_MARGIN = 4;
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
  bench: {
    layer: 'ground',
    speed: 0,
    width: SPRITES.bench.w,
    chooseY: (groundY) => groundY - SPRITES.bench.h + 1,
    draw: (graphics, { x, y }) => graphics.sprite(SPRITES.bench, x, y),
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
 *
 * Las farolas son una excepción: de noche forman una calle y salen a distancias regulares.
 */
export class Scenery {
  constructor() {
    this.extras = [];
    this.items = [];
    /** Cuánto lucen las farolas, de 0 a 1. */
    this.lightLevel = 0;
    /** Adorno que hay que enseñar cuanto antes, porque se acaba de elegir. */
    this.featured = null;
    /** Farola o banco que espera un espacio libre entre dos tuberías, o null. */
    this.waiting = null;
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
    if (!extras.includes(this.waiting)) this.waiting = null;
    this.featured = featured;
    if (featured) this.timeUntilNext = SCENERY.FEATURED_DELAY;
  }

  /** Con tuberías (`hasPipes`), lo que va en el suelo espera a que offerSpace le dé un sitio. */
  update(dt, distance, hasPipes) {
    for (const item of this.items) {
      const { layer, speed } = TYPES[item.type];
      item.time += dt;
      item.x -= distance * PARALLAX[layer] + speed * dt;
    }
    this.items = this.items.filter(({ type, x }) => x + TYPES[type].width > 0);
    if (!hasPipes && distance > 0) this.#useGround(this.width);

    const isAlone = this.items.every(({ isStreetLamp }) => isStreetLamp);
    if (this.waiting || !(isAlone || this.featured)) return;
    this.timeUntilNext -= dt;
    if (this.timeUntilNext <= 0) this.#addNext();
  }

  /** Avisa de un espacio entre tuberías, de `start` a `end`, por si hay algo esperando. */
  offerSpace(start, end) {
    if (start >= this.width) this.#useGround(start, end - start);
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
      if (type === 'lamp') lights.addLamp(x + LAMP_GLASS.x + LAMP_GLASS.w / 2, y + LAMP_GLASS.y + LAMP_GLASS.h / 2);
    }
  }

  /** De noche salen farolas seguidas, aunque haya otros adornos. */
  get #isStreetLit() {
    return this.lightLevel > 0 && this.extras.includes('lamp');
  }

  /** Coloca en el suelo, desde `x`, lo que esté esperando o una farola de la calle. */
  #useGround(x, room = Infinity) {
    const type = this.waiting ?? (this.#needsStreetLamp(x) ? 'lamp' : null);
    if (!type || room < TYPES[type].width + GROUND_MARGIN * 2 || !this.#isGroundFree(x)) return;
    const shift = Number.isFinite(room) ? Math.round((room - TYPES[type].width) / 2) : 0;
    this.#add(type, x + shift, !this.waiting);
    this.waiting = null;
  }

  #isGroundFree(x) {
    return this.items.every((item) => {
      const { layer, width } = TYPES[item.type];
      return layer !== 'ground' || item.x + width + GROUND_MARGIN <= x;
    });
  }

  #needsStreetLamp(x) {
    if (!this.#isStreetLit) return false;
    const last = this.items.findLast(({ type }) => type === 'lamp');
    return !last || x - last.x >= SCENERY.STREET_LAMP_DISTANCE;
  }

  #addNext() {
    // De noche las farolas ya salen por su cuenta.
    const choices = this.#isStreetLit ? this.extras.filter((type) => type !== 'lamp') : this.extras;
    const type = this.featured ?? pickRandom(choices);
    this.featured = null;
    if (type && TYPES[type].layer === 'ground') this.waiting = type;
    else if (type) this.#add(type, this.width);
    this.#restartTimer();
  }

  #add(type, x, isStreetLamp = false) {
    const y = Math.round(TYPES[type].chooseY(this.groundY));
    this.items.push({ type, x, y, time: 0, isVariant: Math.random() < 0.5, isStreetLamp });
  }

  #restartTimer() {
    this.timeUntilNext = randomBetween(...SCENERY.INTERVAL);
  }
}
