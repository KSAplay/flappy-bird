import { LIGHT_GLASSES, SCENERY_DRAWINGS } from '../data/scenery.js';

/** Color cálido de las farolas, con poco azul para que no se vuelva rosado sobre el cielo morado. */
const LAMP_COLOR = Object.freeze([255, 230, 76]);
/** El foco del casco es casi blanco, para que se vean los colores de verdad. */
const HALO_COLOR = Object.freeze([255, 246, 226]);
/**
 * La luz se aplica dos veces: primero devuelve el color a lo que toca, en proporción al que
 * ya tiene, y después deja una bruma suave que la hace visible contra el cielo.
 */
const REVEAL = Object.freeze({ blend: 'color-dodge', strength: 0.3 });
const HAZE = Object.freeze({ blend: 'screen', strength: 0.48 });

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
/**
 * Foco del casco: un círculo alrededor del pájaro, igual de claro en casi todo su tamaño para que
 * no moleste al jugar. `reveal` y `haze` son el brillo de cada pasada: casi no deja bruma, que
 * taparía el cielo. Los anillos del borde llevan la parte del radio y del brillo que les toca.
 */
const HALO = Object.freeze({
  radius: 64,
  reveal: 0.7,
  haze: 0.1,
  rings: [
    { size: 1, level: 0.4 },
    { size: 0.94, level: 0.65 },
    { size: 0.88, level: 0.85 },
    { size: 0.82, level: 1 },
  ],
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
 * Luces que se encienden al oscurecer: las farolas y el foco del casco.
 *
 * Se juntan en una capa por pasada quedándose en cada píxel con la más intensa, y no con la
 * suma: así, aunque se crucen varias, nunca deslumbran. Las capas tienen la resolución de la
 * pantalla para que cada luz siga a su sprite, y cada tubería la tape, sin desfases.
 */
export class NightLights {
  constructor() {
    const lamp = createLampLight();
    this.layers = [
      { ...REVEAL, ...createLayer(1, 1), lamp, halo: createHalo(HALO.reveal) },
      { ...HAZE, ...createLayer(1, 1), lamp, halo: createHalo(HALO.haze) },
    ];
    /** De 0 (apagadas) a 1. */
    this.level = 0;
    this.isEmpty = true;
  }

  resize({ width, height, scale }) {
    this.scale = scale;
    for (const { canvas, context } of this.layers) {
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.imageSmoothingEnabled = false;
    }
  }

  /** Vacía las capas al empezar cada fotograma. */
  clear() {
    this.isEmpty = true;
  }

  /** Luz de una farola. (x, y) es el píxel del centro de su cristal. */
  addLamp(x, y) {
    if (!this.#prepare()) return;
    const left = this.#snap(x) - LAMP.halfWidth;
    const top = this.#snap(y) - LAMP.glowRadius;
    for (const { context, lamp } of this.layers) context.drawImage(lamp, left, top);
  }

  /** Quita la luz añadida hasta ahora de un rectángulo: algo que la tapa porque está delante. */
  block(x, y, width, height) {
    if (this.isEmpty) return;
    for (const { context } of this.layers) {
      context.globalCompositeOperation = 'source-over';
      context.fillStyle = '#000';
      context.fillRect(this.#snap(x), this.#snap(y), width, height);
      context.globalCompositeOperation = 'lighten';
    }
  }

  /** Luz del foco del casco, con el centro en (x, y). */
  addHalo(x, y) {
    if (!this.#prepare()) return;
    const left = this.#snap(x) - HALO.radius;
    const top = this.#snap(y) - HALO.radius;
    for (const { context, halo } of this.layers) context.drawImage(halo, left, top);
  }

  draw(graphics) {
    if (this.isEmpty || this.level <= 0) return;
    const { context } = graphics;
    context.save();
    for (const { canvas, blend, strength } of this.layers) {
      context.globalCompositeOperation = blend;
      context.globalAlpha = strength * this.level;
      context.drawImage(canvas, 0, 0, canvas.width / this.scale, canvas.height / this.scale);
    }
    context.restore();
  }

  /** Deja las capas listas para la primera luz del fotograma. Devuelve si hay que dibujarla. */
  #prepare() {
    if (this.level <= 0) return false;
    if (!this.isEmpty) return true;
    this.isEmpty = false;
    for (const { context, canvas } of this.layers) {
      context.globalCompositeOperation = 'source-over';
      context.fillStyle = '#000';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = 'lighten';
    }
    return true;
  }

  /** Ajusta al píxel de la pantalla, igual que Graphics con los sprites. */
  #snap(value) {
    return Math.round(value * this.scale) / this.scale;
  }
}

function createLampLight() {
  const { halfWidth, height, glowRadius, glowBands, coneMouth, coneSpread, coneLevel, poolRows } = LAMP;
  const { canvas, context } = createLayer(halfWidth * 2 + 1, glowRadius + height + poolRows);
  context.globalCompositeOperation = 'lighten';

  for (const { width, level } of BEAM_BANDS) {
    for (let y = 0; y < height; y += BEAM_STEP) {
      const reach = Math.round((coneMouth + coneSpread * y) * width);
      context.fillStyle = shade(LAMP_COLOR, coneLevel * level * (1 - (y / height) * 0.55));
      context.fillRect(halfWidth - reach, glowRadius + y, reach * 2 + 1, BEAM_STEP);
    }
    // El charco sigue por el suelo, cada fila más estrecha.
    for (let row = 0; row < poolRows; row++) {
      const reach = Math.round((coneMouth + coneSpread * height) * width * Math.sqrt(1 - (row / poolRows) ** 2));
      context.fillStyle = shade(LAMP_COLOR, coneLevel * level * 0.8);
      context.fillRect(halfWidth - reach, glowRadius + height + row, reach * 2 + 1, 1);
    }
  }
  for (let band = 1; band <= glowBands; band++) {
    const radius = Math.round((glowRadius * (glowBands - band + 1)) / glowBands);
    context.fillStyle = shade(LAMP_COLOR, (band / glowBands) ** 1.3);
    fillCircle(context, halfWidth, glowRadius, radius);
  }
  return canvas;
}

/** `brightness` es el brillo del centro, de 0 a 1. */
function createHalo(brightness) {
  const { radius, rings } = HALO;
  const { canvas, context } = createLayer(radius * 2 + 1, radius * 2 + 1);
  for (const { size, level } of rings) {
    context.fillStyle = shade(HALO_COLOR, brightness * level);
    fillCircle(context, radius, radius, Math.round(radius * size));
  }
  return canvas;
}

/** Círculo sin suavizado, fila a fila, alrededor de un píxel. */
function fillCircle(context, centerX, centerY, radius) {
  for (let row = -radius; row <= radius; row++) {
    const half = Math.floor(Math.sqrt((radius + 0.5) ** 2 - row ** 2));
    context.fillRect(centerX - half, centerY + row, half * 2 + 1, 1);
  }
}

/** Color de una luz con un brillo de 0 a 1, sobre negro. */
function shade(color, level) {
  return `rgb(${color.map((channel) => Math.round(channel * level)).join(', ')})`;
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
