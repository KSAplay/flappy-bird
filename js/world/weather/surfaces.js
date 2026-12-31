import { PIPES } from '../../config.js';
import { approach, clamp } from '../../core/math.js';
import { toCss } from '../../core/color.js';

/** Segundos que tarda cada superficie en mojarse, secarse, nevarse y derretirse. */
const WET_TIME = 9;
const DRY_TIME = 22;
const SNOW_TIME = 20;
const MELT_TIME = 24;
/** La lluvia deshace la nieve mucho antes. */
const RAIN_MELT_TIME = 6;

/** La capa del suelo se repite con este ancho, y sobresale estos píxeles por encima de él. */
const GROUND_PERIOD = 175;
const RISE = 3;
/** Filas de hierba que puede llegar a cubrir la nieve. */
const GROUND_DEPTH = 5;
/** Nieve sobre la boca de las tuberías: grosor por encima y largo de los goterones. */
const CAP_RISE = 3;
const CAP_DEPTH = 4;
/** Ondas del borde de la nieve: vueltas completas en el ancho, para que el dibujo se pueda repetir. */
const GROUND_WAVES = Object.freeze({ mound: 5, drips: [7, 12, 19] });
const CAP_WAVES = Object.freeze({ mound: 1, drips: [1, 2, 3] });

/** Charcos: centro, medio ancho máximo y humedad a partir de la que aparecen. */
const PUDDLES = Object.freeze([
  { x: 22, half: 11, from: 0.25 },
  { x: 61, half: 6, from: 0.5 },
  { x: 98, half: 13, from: 0.35 },
  { x: 141, half: 8, from: 0.6 },
]);

/**
 * Agua y nieve acumuladas en el suelo y en las tuberías. Se pintan en dos sprites propios,
 * que solo cambian cuando se recalculan los colores del paisaje.
 */
export class Surfaces {
  /** Añade a `images` las hojas `groundCover` y `pipeCover`. */
  constructor(images) {
    /** De 0 a 1. */
    this.wetness = 0;
    this.snow = 0;

    this.ground = createLayer(GROUND_PERIOD, RISE + 1 + GROUND_DEPTH);
    this.pipe = createLayer(PIPES.WIDTH, CAP_RISE + CAP_DEPTH);
    images.groundCover = this.ground.canvas;
    images.pipeCover = this.pipe.canvas;
    this.groundSprite = { sheet: 'groundCover', x: 0, y: 0, w: GROUND_PERIOD, h: this.ground.canvas.height };
    this.pipeSprite = { sheet: 'pipeCover', x: 0, y: 0, w: PIPES.WIDTH, h: this.pipe.canvas.height };
  }

  /** Distancia desde la superficie hasta el borde superior de cada sprite. */
  get groundOffset() {
    return -RISE;
  }

  get pipeOffset() {
    return -CAP_RISE;
  }

  update(dt, { rain, snow }) {
    const isRaining = rain > 0.1;
    this.wetness = approach(this.wetness, isRaining ? 1 : 0, dt / (isRaining ? WET_TIME : DRY_TIME));
    if (snow > 0.1) this.snow = approach(this.snow, 1, (snow * dt) / SNOW_TIME);
    else this.snow = approach(this.snow, 0, dt / (isRaining ? RAIN_MELT_TIME : MELT_TIME));
  }

  /** Vuelve a pintar las dos capas. Los colores llegan ya iluminados, como [rojo, verde, azul]. */
  repaint({ snow, snowShade, water, waterGlint }) {
    this.#paintGround(toCss(snow), toCss(snowShade), toCss(water), toCss(waterGlint));
    this.#paintPipe(toCss(snow), toCss(snowShade));
  }

  #paintGround(snow, shade, water, glint) {
    const { canvas, context } = this.ground;
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const { x, half, from } of PUDDLES) {
      const size = Math.round(half * clamp((this.wetness - from) / (1 - from), 0, 1));
      if (size < 2) continue;
      const top = RISE + 2;
      context.fillStyle = water;
      context.fillRect(x - size + 1, top, size * 2 - 2, 3);
      context.fillRect(x - size, top + 1, size * 2, 1);
      context.fillStyle = glint;
      context.fillRect(x - Math.round(size / 2), top, size, 1);
    }
    const size = { width: GROUND_PERIOD, rise: RISE, depth: GROUND_DEPTH + 1 };
    paintSnow(context, { ...size, waves: GROUND_WAVES, amount: this.snow, snow, shade });
  }

  #paintPipe(snow, shade) {
    const { canvas, context } = this.pipe;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const size = { width: PIPES.WIDTH, rise: CAP_RISE, depth: CAP_DEPTH };
    paintSnow(context, { ...size, waves: CAP_WAVES, hasEnds: true, amount: this.snow, snow, shade });
  }
}

/**
 * Pinta la nieve columna a columna: crece hacia arriba y cuelga por debajo de forma irregular.
 * Con `hasEnds` se redondea en los dos extremos.
 */
function paintSnow(context, { width, rise, depth, waves, hasEnds = false, amount, snow, shade }) {
  if (amount <= 0) return;
  for (let x = 0; x < width; x++) {
    const angle = (x / width) * Math.PI * 2;
    const mound = 0.75 + 0.25 * Math.sin(angle * waves.mound + 1);
    const [slow, medium, fast] = waves.drips.map((turns, i) => Math.sin(angle * turns + i * 2));
    const drip = 0.5 + 0.2 * slow + 0.2 * medium + 0.1 * fast;

    const edge = hasEnds ? Math.min(x, width - 1 - x) + 1 : rise;
    const above = Math.round(Math.min(rise * mound * amount, edge));
    const below = Math.round(depth * drip * clamp(amount * 1.4 - 0.2, 0, 1));
    if (above + below === 0) continue;
    context.fillStyle = snow;
    context.fillRect(x, rise - above, 1, above + below);
    if (below === 0) continue;
    context.fillStyle = shade;
    context.fillRect(x, rise + below - 1, 1, 1);
  }
}

function createLayer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, context: canvas.getContext('2d') };
}
