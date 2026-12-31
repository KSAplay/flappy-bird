import { clamp } from '../core/math.js';

/** Color de las luces, de fuera adentro del haz. */
const LIGHT_COLOR = [255, 206, 122];
/** Intensidad máxima sobre el paisaje: suave, para que no tape nada. */
const INTENSITY = 0.46;

/** Haz de una tubería: largo, medio ancho en la boca y cuánto se abre por cada píxel que baja. */
const CONE = Object.freeze({ length: 104, mouth: 9, spread: 0.4, minSpread: 0.08 });
/** Franjas del haz: parte del ancho que ocupan y su brillo. */
const CONE_BANDS = Object.freeze([
  { width: 1, level: 0.42 },
  { width: 0.72, level: 0.7 },
  { width: 0.42, level: 1 },
]);
/** El haz se ensancha y se apaga a escalones de estas filas. */
const CONE_STEP = 4;
/** Las aperturas se redondean a este paso, para reutilizar los dibujos. */
const SPREAD_STEP = 0.02;
/** Halo redondo de una farola. */
const GLOW_RADIUS = 17;
const GLOW_BANDS = 4;

/**
 * Luces cálidas que se encienden al oscurecer: conos que salen de las tuberías de arriba
 * y halos de farolas.
 *
 * Se juntan en una capa propia quedándose en cada píxel con la más intensa, y no con la suma.
 * Así, aunque haya muchas tuberías juntas y sus haces se crucen, nunca deslumbran.
 */
export class NightLights {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    /** Dibujos de los conos por apertura. */
    this.cones = new Map();
    this.glow = createGlow();
    /** De 0 (apagadas) a 1. */
    this.level = 0;
    this.isEmpty = true;
  }

  resize(width, height) {
    this.canvas.width = Math.ceil(width) + 1;
    this.canvas.height = Math.ceil(height);
  }

  /** Vacía la capa al empezar cada fotograma. */
  clear() {
    this.isEmpty = true;
  }

  /**
   * Cono que sale hacia abajo desde (x, y), el centro de la boca de una tubería.
   * `room` es la distancia hasta el centro de la vecina más cercana: con poca, se abre menos.
   */
  addCone(x, y, room) {
    const widest = Math.max(room / 2 - CONE.mouth, 0) / (CONE.length / 2);
    const spread = clamp(widest, CONE.minSpread, CONE.spread);
    this.#add(this.#getCone(Math.round(spread / SPREAD_STEP) * SPREAD_STEP), x, y, 0);
  }

  /** Halo alrededor de (x, y). */
  addGlow(x, y) {
    this.#add(this.glow, x, y, this.glow.height / 2);
  }

  draw(graphics) {
    if (this.isEmpty || this.level <= 0) return;
    const { context } = graphics;
    context.save();
    // Aclara lo que hay debajo sin llegar a quemarlo: el negro de la capa no cambia nada.
    context.globalCompositeOperation = 'screen';
    context.globalAlpha = INTENSITY * this.level;
    context.drawImage(this.canvas, graphics.snap(this.offset), 0);
    context.restore();
  }

  #add(image, x, y, above) {
    if (this.level <= 0) return;
    const { context, canvas } = this;
    if (this.isEmpty) {
      this.isEmpty = false;
      // La capa tiene píxeles lógicos enteros: se desplaza la fracción que lleven las tuberías.
      this.offset = x - Math.floor(x) - 1;
      context.globalCompositeOperation = 'source-over';
      context.fillStyle = '#000';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = 'lighten';
    }
    context.drawImage(image, Math.round(x - this.offset - image.width / 2), Math.round(y - above));
  }

  #getCone(spread) {
    const key = spread.toFixed(2);
    if (!this.cones.has(key)) this.cones.set(key, createCone(spread));
    return this.cones.get(key);
  }
}

/** Dibuja el haz escalonado: más ancho y más tenue cuanto más se aleja de la boca. */
function createCone(spread) {
  const { length, mouth } = CONE;
  const half = Math.ceil(mouth + spread * length);
  const { canvas, context } = createLayer(half * 2, length);
  for (const { width, level } of CONE_BANDS) {
    for (let y = 0; y < length; y += CONE_STEP) {
      const reach = Math.round((mouth + spread * y) * width);
      context.fillStyle = shade(level * (1 - y / length) ** 1.2);
      context.fillRect(half - reach, y, reach * 2, CONE_STEP);
    }
  }
  return canvas;
}

function createGlow() {
  const { canvas, context } = createLayer(GLOW_RADIUS * 2, GLOW_RADIUS * 2);
  for (let band = 1; band <= GLOW_BANDS; band++) {
    const radius = Math.round((GLOW_RADIUS * (GLOW_BANDS - band + 1)) / GLOW_BANDS);
    context.fillStyle = shade((band / GLOW_BANDS) ** 1.3);
    for (let row = -radius; row < radius; row++) {
      const half = Math.round(Math.sqrt(radius * radius - (row + 0.5) ** 2));
      context.fillRect(GLOW_RADIUS - half, GLOW_RADIUS + row, half * 2, 1);
    }
  }
  return canvas;
}

/** Color de la luz con un brillo de 0 a 1, sobre negro. */
function shade(level) {
  return `rgb(${LIGHT_COLOR.map((channel) => Math.round(channel * level)).join(', ')})`;
}

function createLayer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, width, height);
  return { canvas, context };
}
