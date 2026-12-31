import { mixColors, multiplyColors, parseHex, getLuminance, toCss } from '../core/color.js';
import { BIRD_OUTLINE_TONES, GROUND_OUTLINE_TONES, PIPE_OUTLINE_TONES } from '../data/outline-tones.js';
import { clamp } from '../core/math.js';
import { COLORS } from '../data/colors.js';
import { getLightSource } from './celestial.js';
import { LitSheet } from './lit-sheet.js';

/** Brillo del borde respecto al tono del que sale, y cuánto toma del contorno del paisaje. */
const OUTLINE_DARKNESS = 0.42;
const OUTLINE_BLEND = 0.35;
/**
 * Un sprite casi negro se perdería en el cielo de la noche: su borde pasa poco a poco a ser
 * un filo de luz. Los brillos van de 0 a 255.
 */
const RIM = Object.freeze({ color: parseHex('#aeb8f0'), amount: 0.55, maxTone: 55, darkSky: 40, lightSky: 110 });
/** Parte del tinte que reciben el pájaro y las tintas: algo menos, para que siempre destaquen. */
const BIRD_EXPOSURE = 0.65;

/** Lo que oscurece el agua una superficie. */
const WET_DARKNESS = 0.16;

const WHITE = [255, 255, 255];

const SAND = parseHex(COLORS.SAND);

/** Columna opuesta en tuberias.png: cada sprite mide 26 px, separados 2 y con 1 de margen. */
function mirrorPipeX(x) {
  const column = (x - 1) % 28;
  return x + 25 - 2 * column;
}

/** Luz de la escena: tiñe tuberías, suelo, pájaro y tintas según la hora. */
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
      // De los objetos solo se iluminan las tintas: las monedas brillan por sí mismas.
      worldItems: new LitSheet(images.items, {
        outlineTones: BIRD_OUTLINE_TONES,
        variantWidth: 16,
        exposure: BIRD_EXPOSURE,
        firstRow: 48,
      }),
      worldGround: new LitSheet(images.ground, { outlineTones: GROUND_OUTLINE_TONES, getsWet: true }),
    };
    for (const [name, sheet] of Object.entries(this.sheets)) images[name] = sheet.canvas;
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
    this.skyLuminance = getLuminance(colors.sky[Math.floor(colors.sky.length / 2)]);
    /** De dónde llega la luz: 1 desde la izquierda, -1 desde la derecha. */
    this.side = source.side * strength;
    /** Fuerza de la luz directa, de 0 a 1: decide cuánto se marcan las sombras. */
    this.strength = strength;
    this.sandColor = toCss(this.applyWet(SAND));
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

  /** Borde de un sprite cuyo tono oscuro es `tone`. */
  getOutline(tone) {
    const own = this.apply(tone).map((channel) => channel * OUTLINE_DARKNESS);
    const outline = mixColors(own, this.landscapeOutline, OUTLINE_BLEND);
    if (getLuminance(tone) > RIM.maxTone) return outline;
    const darkness = (RIM.lightSky - this.skyLuminance) / (RIM.lightSky - RIM.darkSky);
    return mixColors(outline, RIM.color, RIM.amount * clamp(darkness, 0, 1));
  }
}
