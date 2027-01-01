import { mixColors, packColor, parseHex, unpackColor } from '../core/color.js';
import { SOURCE_OUTLINES } from '../data/outline-tones.js';
import { RecoloredSheet } from './recolored-sheet.js';

const OUTLINE_PIXELS = new Set(SOURCE_OUTLINES.map((color) => packColor(parseHex(color))));

/**
 * Versión para el paisaje de una hoja de sprites: cambia con la luz y da a cada variante
 * su propio borde. La interfaz sigue usando la hoja original.
 */
export class LitSheet {
  /**
   * @param {object} layout
   * @param {string[]} layout.outlineTones Color del que sale el borde de cada variante.
   * @param {number} [layout.variantWidth] Ancho que ocupa cada variante en la hoja.
   * @param {number} [layout.exposure] Cuánto le afecta la luz, de 0 a 1.
   * @param {boolean} [layout.getsWet] Se oscurece cuando está mojada.
   * @param {(x: number) => number} [layout.mirrorX] Columna opuesta dentro del mismo sprite.
   *   Con ella, la cara iluminada pasa de un lado al otro según de dónde llegue la luz.
   */
  constructor(image, layout) {
    const { outlineTones, variantWidth = image.width, exposure = 1, getsWet = false } = layout;
    const { mirrorX = (x) => x } = layout;
    this.outlineTones = outlineTones.map(parseHex);
    this.exposure = exposure;
    this.getsWet = getsWet;
    /** Cuánto lo alumbra una luz propia, de 0 a 1: con 1 conserva los colores del día. */
    this.lampLevel = 0;
    /** Combinaciones distintas de variante, color y color opuesto. */
    this.swatches = [];

    const indexes = new Map();
    this.sheet = new RecoloredSheet(image, (pixel, x, y, readPixel) => {
      const variant = Math.floor(x / variantWidth);
      const opposite = readPixel(mirrorX(x), y);
      const key = `${variant}-${pixel}-${opposite}`;
      if (!indexes.has(key)) {
        indexes.set(key, this.swatches.length);
        this.swatches.push({
          variant,
          color: unpackColor(pixel),
          opposite: unpackColor(opposite),
          isOutline: OUTLINE_PIXELS.has(pixel),
        });
      }
      return indexes.get(key);
    });
  }

  get canvas() {
    return this.sheet.canvas;
  }

  /** `light` es una instancia de Lighting. */
  setLight(light) {
    const ambientShare = 1 - this.lampLevel;
    const exposure = this.exposure * ambientShare;
    const outlines = this.outlineTones.map((tone) => light.getOutline(tone, ambientShare));
    // Los sprites están dibujados con la luz a la izquierda (side = 1).
    const oppositeShare = (1 - light.side) / 2;
    this.sheet.setColors(
      this.swatches.map(({ variant, color, opposite, isOutline }) => {
        if (isOutline) return outlines[variant];
        const face = mixColors(color, opposite, oppositeShare);
        return this.getsWet ? light.applyWet(face, exposure) : light.apply(face, exposure);
      }),
    );
  }
}
