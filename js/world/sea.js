import { wrap } from '../core/math.js';

/**
 * Mar animado a partir de mar.png. Cada fila de píxeles avanza a su propia velocidad:
 * lenta en el horizonte y más rápida cuanto más cerca, para dar sensación de profundidad.
 * Encima, unos destellos crecen y se encogen como el brillo del oleaje.
 *
 * Todo se mueve de píxel lógico en píxel lógico, para conservar el aspecto de pixel art.
 */

/** Alto de mar.png, y el que se dibuja para llegar hasta el suelo cuando no lo tapa la vegetación. */
const HEIGHT = 28;
const DEPTH = 33;
/** Filas de mar.png con dibujo propio; el resto es liso. */
const PATTERNED_ROWS = 2;
/** Filas con destellos: en todas las lejanas y, en primer término, una de cada NEAR_ROW_STEP. */
const FIRST_GLINT_ROW = 3;
const FIRST_NEAR_ROW = 13;
const LAST_GLINT_ROW = 31;
const NEAR_ROW_STEP = 3;
/** Fracción de la velocidad del suelo a la que se mueven la fila más lejana y la más cercana. */
const FAR_SPEED = 0.03;
const NEAR_SPEED = 0.29;

/** Ancho tras el que se repiten los destellos. */
const GLINT_PERIOD = 96;
const GLINTS_PER_ROW = 3;
/** Fotogramas por segundo del parpadeo. */
const SHIMMER_RATE = 5;

export class Sea {
  constructor(sprite) {
    this.width = sprite.width;
    this.time = 0;
    this.distance = 0;
    this.glints = createGlints();
    this.glintColors = ['', ''];
  }

  /** Colores de los destellos: suaves en las filas lisas y vivos en las crestas. */
  setColors(layers) {
    this.glintColors = [layers[1], layers[2]].map((color) => `rgb(${color.map(Math.round).join(', ')})`);
  }

  /** `distance` es lo que ha avanzado el suelo en este fotograma. */
  update(dt, distance) {
    this.time += dt;
    this.distance += distance;
  }

  draw(graphics, y, viewWidth) {
    const base = { sheet: 'sea', x: 0, w: this.width };
    for (let x = 0; x < viewWidth; x += this.width) {
      const plain = { ...base, y: PATTERNED_ROWS, h: HEIGHT - PATTERNED_ROWS };
      graphics.sprite(plain, x, y + PATTERNED_ROWS, this.width, DEPTH - PATTERNED_ROWS);
    }
    for (let row = 0; row < PATTERNED_ROWS; row++) this.#drawPatternedRow(graphics, base, row, y, viewWidth);
    for (const glint of this.glints) this.#drawGlint(graphics, glint, y, viewWidth);
  }

  #drawPatternedRow(graphics, base, row, y, viewWidth) {
    // Las crestas se mecen un píxel a cada lado mientras avanzan.
    const sway = Math.round(Math.sin(this.time * 1.4 + row * 2));
    const offset = Math.floor(this.distance * getRowSpeed(row)) + sway;
    for (let x = -wrap(offset, this.width); x < viewWidth; x += this.width) {
      graphics.sprite({ ...base, y: row, h: 1 }, x, y + row);
    }
  }

  #drawGlint(graphics, glint, y, viewWidth) {
    const frame = Math.floor(this.time * SHIMMER_RATE);
    const length = Math.round(glint.length * Math.sin(frame * glint.rate + glint.phase));
    if (length <= 0) return;

    const travelled = Math.floor(this.distance * getRowSpeed(glint.row));
    // Crece desde su centro hacia los dos lados.
    const start = wrap(glint.x - travelled, GLINT_PERIOD) - (length >> 1);
    const color = this.glintColors[glint.bright ? 1 : 0];
    for (let x = start - GLINT_PERIOD; x < viewWidth; x += GLINT_PERIOD) {
      graphics.rect(color, x, y + glint.row, length, 1);
    }
  }
}

/** Reparte los destellos por filas; los cercanos son más largos que los del horizonte. */
function createGlints() {
  const glints = [];
  for (let row = FIRST_GLINT_ROW; row <= LAST_GLINT_ROW; row += row < FIRST_NEAR_ROW ? 1 : NEAR_ROW_STEP) {
    for (let i = 0; i < GLINTS_PER_ROW; i++) {
      glints.push({
        row,
        x: ((i + Math.random() * 0.8) * GLINT_PERIOD) / GLINTS_PER_ROW,
        length: 2 + Math.random() * 3 + (row - FIRST_GLINT_ROW) * 0.5,
        rate: 0.25 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        bright: Math.random() < 0.35,
      });
    }
  }
  return glints;
}

function getRowSpeed(row) {
  return FAR_SPEED + (NEAR_SPEED - FAR_SPEED) * (row / LAST_GLINT_ROW);
}
