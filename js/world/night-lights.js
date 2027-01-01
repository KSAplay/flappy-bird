import { LIGHT_GLASSES, SCENERY_DRAWINGS } from '../data/scenery.js';

/** Color cálido de la luz, con poco azul para que no se vuelva rosada sobre el cielo morado. */
const LIGHT_COLOR = Object.freeze([255, 230, 76]);
/**
 * La luz se aplica dos veces: primero devuelve el color a lo que toca, en proporción al que
 * ya tiene, y después deja una bruma suave que la hace visible contra el cielo.
 */
const PASSES = Object.freeze([
  { blend: 'color-dodge', strength: 0.3 },
  { blend: 'screen', strength: 0.48 },
]);

/** Farola: halo alrededor del cristal, haz hacia abajo y charco de luz en el suelo. */
const LAMP = Object.freeze({
  halfWidth: 40,
  /** Altura del centro del cristal sobre el suelo. */
  height: SCENERY_DRAWINGS.lamp.h - LIGHT_GLASSES.lamp.y - Math.floor(LIGHT_GLASSES.lamp.h / 2),
  glowRadius: 20,
  glowBands: 5,
  coneMouth: 4,
  coneSpread: 0.95,
  coneLevel: 0.62,
  poolRows: 7,
});
/** Franjas del haz de una farola: parte del ancho que ocupan y su brillo. */
const BEAM_BANDS = Object.freeze([
  { width: 1, level: 0.4 },
  { width: 0.7, level: 0.7 },
  { width: 0.38, level: 1 },
]);
/** El haz se ensancha y se apaga a escalones de estos píxeles. */
const BEAM_STEP = 4;

/**
 * Luz de las farolas, que se encienden al oscurecer.
 *
 * Se juntan en una capa propia quedándose en cada píxel con la más intensa, y no con la suma:
 * así, aunque se crucen varias, nunca deslumbran. La capa tiene la resolución de la pantalla para
 * que cada luz siga a su farola, y cada tubería la tape, sin desfases.
 */
export class NightLights {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    this.lamp = createLampLight();
    /** De 0 (apagadas) a 1. */
    this.level = 0;
    this.isEmpty = true;
  }

  resize({ width, height, scale }) {
    const { canvas, context } = this;
    this.scale = scale;
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.imageSmoothingEnabled = false;
  }

  /** Vacía la capa al empezar cada fotograma. */
  clear() {
    this.isEmpty = true;
  }

  /** Luz de una farola. (x, y) es el píxel del centro de su cristal. */
  addLamp(x, y) {
    if (this.level <= 0) return;
    if (this.isEmpty) this.#cover(0, 0, this.canvas.width, this.canvas.height);
    this.isEmpty = false;
    this.context.globalCompositeOperation = 'lighten';
    this.context.drawImage(this.lamp, this.#snap(x) - LAMP.halfWidth, this.#snap(y) - LAMP.glowRadius);
  }

  /** Quita la luz de un rectángulo: algo que la tapa porque está delante. */
  block(x, y, width, height) {
    if (!this.isEmpty) this.#cover(this.#snap(x), this.#snap(y), width, height);
  }

  draw(graphics) {
    if (this.isEmpty || this.level <= 0) return;
    const { canvas, scale } = this;
    const { context } = graphics;
    context.save();
    for (const { blend, strength } of PASSES) {
      context.globalCompositeOperation = blend;
      context.globalAlpha = strength * this.level;
      context.drawImage(canvas, 0, 0, canvas.width / scale, canvas.height / scale);
    }
    context.restore();
  }

  /** Lo pinta de negro, que es la falta de luz. */
  #cover(x, y, width, height) {
    const { context } = this;
    context.globalCompositeOperation = 'source-over';
    context.fillStyle = '#000';
    context.fillRect(x, y, width, height);
  }

  /** Ajusta al píxel de la pantalla, igual que Graphics con los sprites. */
  #snap(value) {
    return Math.round(value * this.scale) / this.scale;
  }
}

/** Dibuja la luz de una farola, de más tenue a más intensa, en un lienzo negro. */
function createLampLight() {
  const { halfWidth, height, glowRadius, glowBands, coneMouth, coneSpread, coneLevel, poolRows } = LAMP;
  const canvas = document.createElement('canvas');
  canvas.width = halfWidth * 2 + 1;
  canvas.height = glowRadius + height + poolRows;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'lighten';

  for (const { width, level } of BEAM_BANDS) {
    for (let y = 0; y < height; y += BEAM_STEP) {
      const reach = Math.round((coneMouth + coneSpread * y) * width);
      context.fillStyle = shade(coneLevel * level * (1 - (y / height) * 0.55));
      context.fillRect(halfWidth - reach, glowRadius + y, reach * 2 + 1, BEAM_STEP);
    }
    // El charco sigue por el suelo, cada fila más estrecha.
    for (let row = 0; row < poolRows; row++) {
      const reach = Math.round((coneMouth + coneSpread * height) * width * Math.sqrt(1 - (row / poolRows) ** 2));
      context.fillStyle = shade(coneLevel * level * 0.8);
      context.fillRect(halfWidth - reach, glowRadius + height + row, reach * 2 + 1, 1);
    }
  }
  for (let band = 1; band <= glowBands; band++) {
    const radius = Math.round((glowRadius * (glowBands - band + 1)) / glowBands);
    context.fillStyle = shade((band / glowBands) ** 1.3);
    for (let row = -radius; row <= radius; row++) {
      const half = Math.floor(Math.sqrt((radius + 0.5) ** 2 - row ** 2));
      context.fillRect(halfWidth - half, glowRadius + row, half * 2 + 1, 1);
    }
  }
  return canvas;
}

/** Color de la luz con un brillo de 0 a 1, sobre negro. */
function shade(level) {
  return `rgb(${LIGHT_COLOR.map((channel) => Math.round(channel * level)).join(', ')})`;
}
