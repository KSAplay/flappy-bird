import { DESIGN, SCENERY } from '../config.js';
import { pickRandom, randomBetween } from '../core/math.js';
import { cropSprite, cutSprite, findColumns } from '../core/pixels.js';
import {
  LIGHT_GLASSES,
  SCENERY_DRAWINGS,
  SCENERY_SPRITES,
  WORLD_SCENERY_SPRITES as SPRITES,
} from '../data/scenery.js';
import { createCapSprites, drawSnowCap } from './weather/snow-caps.js';

/** Cristales con sus colores originales, para dibujarlos encendidos. */
const LIT_GLASSES = Object.fromEntries(
  Object.entries(LIGHT_GLASSES).map(([name, glass]) => [name, cropSprite(SCENERY_SPRITES[name], glass)]),
);
/** Alto de adornos.png. */
const SHEET_HEIGHT = Math.max(...Object.values(SCENERY_DRAWINGS).map(({ h }) => h));

/** Parte de la velocidad del suelo a la que se mueve cada plano. */
const PARALLAX = Object.freeze({ sky: 0.07, sea: 0.11, ground: 1 });
/** Línea de flotación de los barcos, y pie del faro, respecto al suelo. */
const WATERLINE = 181 - DESIGN.GROUND_Y;
/** Espacio libre a cada lado de una farola o un banco entre dos tuberías. */
const GROUND_MARGIN = 4;
/**
 * Halo del faro: color, círculos y destello (velocidad y parte del brillo que pierde). Se dibuja
 * con él, y no con las demás luces, para que no brille por delante de árboles y tuberías.
 */
const BEACON = Object.freeze({
  color: '#ffe9a8',
  halos: [
    { radius: 11, alpha: 0.16 },
    { radius: 6, alpha: 0.26 },
  ],
  pulse: { speed: 1.8, depth: 0.6 },
});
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

const chooseGroundY = (groundY, height) => groundY - height + 1;
const chooseSeaY = (groundY, height) => groundY + WATERLINE - height;

/**
 * Tipos de adorno, con los nombres del catálogo:
 * - drawings: dibujos entre los que se elige al salir. Las gaviotas usan los suyos aparte.
 * - layer y speed: plano en el que va y velocidad propia, en píxeles por segundo.
 * - chooseY(groundY, height): altura a la que aparece.
 * - sway: balanceo, en píxeles y en velocidad.
 */
const TYPES = Object.freeze({
  lamp: { drawings: ['lamp'], layer: 'ground', speed: 0, chooseY: chooseGroundY },
  bench: { drawings: ['bench'], layer: 'ground', speed: 0, chooseY: chooseGroundY },
  boats: {
    drawings: ['sailboat', 'steamboat'],
    layer: 'sea',
    speed: 6,
    chooseY: chooseSeaY,
    sway: { height: 0.8, speed: 1.6 },
  },
  lighthouse: { drawings: ['lighthouse'], layer: 'sea', speed: 0, chooseY: chooseSeaY },
  birds: { drawings: [], layer: 'sky', speed: 13, chooseY: (groundY) => randomBetween(groundY * 0.12, groundY * 0.45) },
  balloon: {
    drawings: ['balloon'],
    layer: 'sky',
    speed: 7,
    chooseY: (groundY) => randomBetween(groundY * 0.12, groundY * 0.4),
    sway: { height: 3, speed: 0.7 },
  },
});

const getWidth = (type) => (type === 'birds' ? FLOCK_WIDTH : SPRITES[TYPES[type].drawings[0]].w);

/**
 * Adornos del fondo elegidos en la tienda. Aparecen por la derecha, de uno en uno y de vez en
 * cuando: hasta que no sale de la pantalla el último, no empieza a contar el siguiente.
 *
 * Las farolas son una excepción: de noche forman una calle y salen a distancias regulares.
 */
export class Scenery {
  constructor(images) {
    this.roofs = readRoofs(images);
    this.extras = [];
    this.items = [];
    /** Cuánto lucen las farolas y el faro, de 0 a 1. */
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
    this.items = this.items.filter(({ type, x }) => x + getWidth(type) > 0);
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

  /** `layer` es 'sky', 'sea' o 'ground', y `snow`, la nieve acumulada, de 0 a 1. */
  draw(graphics, layer, snow) {
    for (const item of this.items) {
      if (TYPES[item.type].layer !== layer) continue;
      if (item.type === 'birds') drawFlock(graphics, item);
      else this.#drawItem(graphics, item, snow);
    }
  }

  /** Llama a `action` con cada adorno que se moja: su posición, sus columnas y hasta dónde caen sus gotas. */
  forEachRoof(action) {
    for (const item of this.items) {
      if (!item.drawing) continue;
      const { layer } = TYPES[item.type];
      const y = getTop(item);
      const floor = layer === 'sky' ? Infinity : y + SPRITES[item.drawing].h;
      action({ x: item.x, y, columns: this.roofs[item.drawing].columns, parallax: PARALLAX[layer], floor });
    }
  }

  addLights(lights) {
    const glass = LIGHT_GLASSES.lamp;
    for (const { type, x, y } of this.items) {
      if (type !== 'lamp') continue;
      lights.addLamp(x + glass.x + Math.floor(glass.w / 2), y + glass.y + Math.floor(glass.h / 2));
    }
  }

  #drawItem(graphics, item, snow) {
    const { drawing, x } = item;
    const y = getTop(item);
    graphics.sprite(SPRITES[drawing], x, y);
    drawSnowCap(graphics, this.roofs[drawing].caps, snow, x, y);
    const glass = LIGHT_GLASSES[drawing];
    if (!glass || this.lightLevel === 0) return;
    graphics.faded(this.lightLevel, () => {
      graphics.sprite(LIT_GLASSES[drawing], x + glass.x, y + glass.y);
      if (drawing === 'lighthouse') drawBeacon(graphics, x + glass.x, y + glass.y, item.time);
    });
  }

  /** De noche salen farolas seguidas, aunque haya otros adornos. */
  get #isStreetLit() {
    return this.lightLevel > 0 && this.extras.includes('lamp');
  }

  /** Coloca en el suelo, desde `x`, lo que esté esperando o una farola de la calle. */
  #useGround(x, room = Infinity) {
    const type = this.waiting ?? (this.#isStreetLit ? 'lamp' : null);
    if (!type || room < getWidth(type) + GROUND_MARGIN * 2 || !this.#isGroundFree(x)) return;
    // Entre dos tuberías va en el centro.
    const position = Number.isFinite(room) ? x + Math.round((room - getWidth(type)) / 2) : x;
    if (!this.waiting && !this.#needsStreetLamp(position)) return;
    this.#add(type, position, !this.waiting);
    this.waiting = null;
  }

  #isGroundFree(x) {
    return this.items.every(
      (item) => TYPES[item.type].layer !== 'ground' || item.x + getWidth(item.type) + GROUND_MARGIN <= x,
    );
  }

  #needsStreetLamp(x) {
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
    const { drawings, chooseY } = TYPES[type];
    // Las gaviotas no tienen un dibujo propio.
    const drawing = pickRandom(drawings);
    const y = Math.round(chooseY(this.groundY, SPRITES[drawing]?.h));
    this.items.push({ type, drawing, x, y, time: 0, isStreetLamp });
  }

  #restartTimer() {
    this.timeUntilNext = randomBetween(...SCENERY.INTERVAL);
  }
}

/** Altura actual de un adorno, con su balanceo. */
function getTop({ type, y, time }) {
  const { sway } = TYPES[type];
  return sway ? y + Math.round(Math.sin(time * sway.speed) * sway.height) : y;
}

/** Halo que crece y mengua alrededor del cristal del faro, cuya esquina está en (x, y). */
function drawBeacon(graphics, x, y, time) {
  const { color, halos, pulse } = BEACON;
  const { w, h } = LIGHT_GLASSES.lighthouse;
  const brightness = 1 - (pulse.depth * (1 + Math.sin(time * pulse.speed))) / 2;
  for (const { radius, alpha } of halos) {
    graphics.faded(alpha * brightness, () => {
      graphics.disc(color, x + Math.floor(w / 2), y + Math.floor(h / 2), radius);
    });
  }
}

function drawFlock(graphics, { x, y, time }) {
  FLOCK.forEach((bird, i) => {
    const isUp = Math.floor(time / GULL_FLAP_TIME + i * 0.6) % 2 === 0;
    graphics.sprite(isUp ? SPRITES.gullUp : SPRITES.gullDown, x + bird.x, y + bird.y);
  });
}

/** Datos de cada dibujo en el que se posan la nieve y el agua, por nombre: { columns, caps }. */
function readRoofs(images) {
  const names = Object.values(TYPES).flatMap(({ drawings }) => drawings);
  return Object.fromEntries(
    names.map((name) => {
      const sprite = SCENERY_SPRITES[name];
      const columns = findColumns(cutSprite(images, sprite));
      return [name, { columns, caps: createCapSprites(sprite, 'scenerySnow', SHEET_HEIGHT) }];
    }),
  );
}
