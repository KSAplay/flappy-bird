import { getLuminance, mixColors, multiplyColors } from '../core/color.js';
import { clamp } from '../core/math.js';
import { ACCESSORIES, ACCESSORY_STEP } from '../data/accessories.js';
import { BIRD_OUTLINE_TONES, PIPE_OUTLINE_TONES } from '../data/outline-tones.js';
import { SCENERY_DRAWINGS, SCENERY_STEP } from '../data/scenery.js';
import { getLightSource } from './celestial.js';
import { LitSheet } from './lit-sheet.js';

/** Brillo del borde respecto al tono del que sale, y cuánto toma del contorno del paisaje. */
const OUTLINE_DARKNESS = 0.42;
const OUTLINE_BLEND = 0.35;
/** Parte del tinte que recibe el pájaro: algo menos, para que siempre destaque. */
const BIRD_EXPOSURE = 0.65;

/** Lo que oscurece el agua una superficie. */
const WET_DARKNESS = 0.16;

/** Brillo del ambiente (0 a 255) con el que se encienden las luces, y con el que lucen del todo. */
const LIGHTS_ON = Object.freeze({ from: 208, full: 158 });

const WHITE = [255, 255, 255];

/** Columna opuesta en tuberias.png: cada sprite mide 26 px, separados 2 y con 1 de margen. */
function mirrorPipeX(x) {
  const column = (x - 1) % 28;
  return x + 25 - 2 * column;
}

const getTones = (drawings) => Object.values(drawings).map(({ tone }) => tone);

/** Luz de la escena: tiñe tuberías, pájaro y adornos según la hora, y también el suelo de terrain.js. */
export class Lighting {
  /** Añade a `images` las hojas iluminadas, con el prefijo «world». */
  constructor(images) {
    this.sheets = {
      worldBirds: new LitSheet(images.birds, {
        outlineTones: BIRD_OUTLINE_TONES,
        variantWidth: 20,
        exposure: BIRD_EXPOSURE,
      }),
      worldPipes: new LitSheet(images.pipes, {
        outlineTones: PIPE_OUTLINE_TONES,
        variantWidth: 56,
        mirrorX: mirrorPipeX,
        getsWet: true,
      }),
      worldAccessories: new LitSheet(images.accessories, {
        outlineTones: getTones(ACCESSORIES),
        variantWidth: ACCESSORY_STEP,
        exposure: BIRD_EXPOSURE,
      }),
      worldScenery: new LitSheet(images.scenery, {
        outlineTones: getTones(SCENERY_DRAWINGS),
        variantWidth: SCENERY_STEP,
        getsWet: true,
      }),
    };
    for (const [name, sheet] of Object.entries(this.sheets)) images[name] = sheet.canvas;
    /** Si el pájaro lleva puesto el casco con el foco. */
    this.hasBirdLamp = false;
  }

  /**
   * Recalcula la luz a partir de los colores del paisaje. `clarity` es lo despejado que está
   * el cielo y `wetness`, lo mojadas que están las superficies; los dos van de 0 a 1.
   */
  refresh(colors, hour, { clarity, wetness }) {
    const source = getLightSource(hour);
    const strength = source.strength * clarity;
    this.ambient = colors.light;
    this.wetLight = 1 - wetness * WET_DARKNESS;
    this.landscapeOutline = colors.bushes[0];
    /** De dónde llega la luz: 1 desde la izquierda, -1 desde la derecha. */
    this.side = source.side * strength;
    /** Fuerza de la luz directa, de 0 a 1: decide cuánto se marcan las sombras. */
    this.strength = strength;
    /** Cuánto lucen las luces artificiales, de 0 a 1. */
    this.nightLevel = clamp((LIGHTS_ON.from - getLuminance(this.ambient)) / (LIGHTS_ON.from - LIGHTS_ON.full), 0, 1);
    /** Cuánto alumbra el foco al pájaro y a lo que lleva puesto: más cuanto más oscuro está. */
    this.birdLampLevel = this.hasBirdLamp ? this.nightLevel : 0;
    this.sheets.worldBirds.lampLevel = this.birdLampLevel;
    this.sheets.worldAccessories.lampLevel = this.birdLampLevel;
    for (const sheet of Object.values(this.sheets)) sheet.setLight(this);
  }

  /** Color de una superficie con la luz actual. `exposure` (0 a 1) es cuánto le afecta. */
  apply(color, exposure = 1) {
    return multiplyColors(color, mixColors(WHITE, this.ambient, exposure));
  }

  /** Igual, para superficies que se empapan: mojadas son más oscuras. */
  applyWet(color, exposure) {
    return this.apply(color, exposure).map((channel) => channel * this.wetLight);
  }

  /** Borde de un sprite cuyo tono oscuro es `tone`. `exposure` es lo que le afecta la luz del paisaje. */
  getOutline(tone, exposure = 1) {
    const own = this.apply(tone, exposure).map((channel) => channel * OUTLINE_DARKNESS);
    return mixColors(own, this.landscapeOutline, OUTLINE_BLEND * exposure);
  }
}
