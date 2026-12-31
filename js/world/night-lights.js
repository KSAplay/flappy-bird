/** Color cálido de la luz, con poco azul para que no se vuelva rosada sobre el cielo morado. */
const LIGHT_COLOR = Object.freeze([255, 230, 76]);
/**
 * La luz se aplica dos veces: primero devuelve el color a lo que toca, en proporción al que
 * ya tiene, y después deja una bruma suave que hace visible el haz contra el cielo.
 */
const REVEAL_STRENGTH = 0.3;
const HAZE_STRENGTH = 0.48;

/** Farola: halo alrededor del cristal, haz hacia abajo y charco de luz en el suelo. */
const LAMP = Object.freeze({
  halfWidth: 40,
  /** Altura del cristal sobre el suelo. */
  height: 29,
  glowRadius: 20,
  glowBands: 5,
  coneMouth: 4,
  coneSpread: 0.95,
  coneLevel: 0.62,
  poolRows: 7,
});
/** Linterna del casco: largo del haz, medio ancho al salir y cuánto se abre por cada píxel. */
const BEAM = Object.freeze({ length: 116, mouth: 3, spread: 0.3 });
/** Franjas de un haz: parte del ancho que ocupan y su brillo. */
const BEAM_BANDS = Object.freeze([
  { width: 1, level: 0.4 },
  { width: 0.7, level: 0.7 },
  { width: 0.38, level: 1 },
]);
/** Los haces se ensanchan y se apagan a escalones de estos píxeles. */
const BEAM_STEP = 4;

/**
 * Luces que se encienden al oscurecer: las farolas y la linterna del casco.
 *
 * Se juntan en una capa propia quedándose en cada píxel con la más intensa, y no con la suma:
 * así, aunque se crucen varias, nunca deslumbran.
 */
export class NightLights {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    this.lamp = createLampLight();
    this.beam = createBeam();
    /** De 0 (apagadas) a 1. */
    this.level = 0;
    this.isEmpty = true;
  }

  resize(width, height) {
    this.canvas.width = Math.ceil(width) + 1;
    this.canvas.height = Math.ceil(height);
    this.context.imageSmoothingEnabled = false;
  }

  /** Vacía la capa al empezar cada fotograma. */
  clear() {
    this.isEmpty = true;
  }

  /** Luz de una farola con el cristal en (x, y). */
  addLamp(x, y) {
    if (!this.#prepare(x)) return;
    const { lamp } = this;
    this.context.drawImage(lamp, Math.round(x - this.offset - lamp.width / 2), Math.round(y) - LAMP.glowRadius);
  }

  /** Haz que sale de (x, y) girado unos grados; con 0 apunta a la derecha y con 90, hacia abajo. */
  addBeam(x, y, degrees) {
    if (!this.#prepare(x)) return;
    const { beam, context } = this;
    context.save();
    context.translate(Math.round(x - this.offset), Math.round(y));
    context.rotate((degrees * Math.PI) / 180);
    context.drawImage(beam, 0, -beam.height / 2);
    context.restore();
  }

  draw(graphics) {
    if (this.isEmpty || this.level <= 0) return;
    const { context } = graphics;
    const x = graphics.snap(this.offset);
    context.save();
    context.globalCompositeOperation = 'color-dodge';
    context.globalAlpha = REVEAL_STRENGTH * this.level;
    context.drawImage(this.canvas, x, 0);
    context.globalCompositeOperation = 'screen';
    context.globalAlpha = HAZE_STRENGTH * this.level;
    context.drawImage(this.canvas, x, 0);
    context.restore();
  }

  /** Deja la capa lista para la primera luz del fotograma. Devuelve si hay que dibujarla. */
  #prepare(x) {
    if (this.level <= 0) return false;
    if (!this.isEmpty) return true;
    const { context, canvas } = this;
    this.isEmpty = false;
    // La capa tiene píxeles lógicos enteros: se desplaza la fracción que lleve el suelo.
    this.offset = x - Math.floor(x) - 1;
    context.globalCompositeOperation = 'source-over';
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = 'lighten';
    return true;
  }
}

function createLampLight() {
  const { halfWidth, height, glowRadius, glowBands, coneMouth, coneSpread, coneLevel, poolRows } = LAMP;
  const { canvas, context } = createLayer(halfWidth * 2, glowRadius + height + poolRows);
  context.globalCompositeOperation = 'lighten';

  for (const { width, level } of BEAM_BANDS) {
    for (let y = 0; y < height; y += BEAM_STEP) {
      const reach = Math.round((coneMouth + coneSpread * y) * width);
      context.fillStyle = shade(coneLevel * level * (1 - (y / height) * 0.55));
      context.fillRect(halfWidth - reach, glowRadius + y, reach * 2, BEAM_STEP);
    }
    // El charco sigue por el suelo, cada fila más estrecha.
    for (let row = 0; row < poolRows; row++) {
      const reach = Math.round((coneMouth + coneSpread * height) * width * Math.sqrt(1 - (row / poolRows) ** 2));
      context.fillStyle = shade(coneLevel * level * 0.8);
      context.fillRect(halfWidth - reach, glowRadius + height + row, reach * 2, 1);
    }
  }
  for (let band = 1; band <= glowBands; band++) {
    const radius = Math.round((glowRadius * (glowBands - band + 1)) / glowBands);
    context.fillStyle = shade((band / glowBands) ** 1.3);
    for (let row = -radius; row < radius; row++) {
      const half = Math.round(Math.sqrt(radius * radius - (row + 0.5) ** 2));
      context.fillRect(halfWidth - half, glowRadius + row, half * 2, 1);
    }
  }
  return canvas;
}

/** Haz horizontal: más ancho y más tenue cuanto más se aleja. */
function createBeam() {
  const { length, mouth, spread } = BEAM;
  const half = Math.ceil(mouth + spread * length);
  const { canvas, context } = createLayer(length, half * 2);
  for (const { width, level } of BEAM_BANDS) {
    for (let x = 0; x < length; x += BEAM_STEP) {
      const reach = Math.round((mouth + spread * x) * width);
      context.fillStyle = shade(level * (1 - x / length) ** 1.1);
      context.fillRect(x, half - reach, BEAM_STEP, reach * 2);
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
