import { BIRD } from '../config.js';
import { clamp, randomBetween } from '../core/math.js';
import { BIRD_FRAMES } from '../data/sprites.js';
import { indexByPalette, RecoloredSheet } from './recolored-sheet.js';

/** Lo que gana por segundo bajo la lluvia o la nieve, y lo que conserva tras cada aleteo. */
const SOAK_RATE = 0.9;
const SNOW_RATE = 0.7;
const DRY_RATE = 0.12;
const KEPT_WATER = 0.5;
const KEPT_SNOW = 0.35;
/** Partículas que suelta como mucho en cada aleteo. */
const MAX_DROPS = 9;
const MAX_FLAKES = 11;
const DRIP_RATE = 2.5;

/** Cantidad de nieve (0 a 1) desde la que se ve cada uno de los tres grosores. */
const SNOW_STEPS = [0.15, 0.4, 0.7];
/** Espacio por encima y por debajo del pájaro en birdSnow, para que la nieve sobresalga. */
const PADDING = 2;
const CELL_HEIGHT = BIRD.HEIGHT + PADDING * 2;
/** La nieve solo cuaja en las partes altas: cabeza y lomo. */
const LOWEST_SNOW_ROW = 4;

/** Agua y nieve que lleva encima el pájaro y que se sacude al aletear. */
export class BirdCoating {
  constructor() {
    /** De 0 a 1. */
    this.water = 0;
    this.snow = 0;
  }

  /** `weather` es una instancia de Weather. */
  update(dt, bird, weather, particles) {
    const { rain, snow } = weather.levels;
    // La sombrilla abierta para el agua y la nieve.
    const { water: exposure } = bird.outfit.exposure;
    this.water = clamp(this.water + (rain * exposure * SOAK_RATE - DRY_RATE) * dt, 0, 1);
    this.snow = clamp(this.snow + (snow * exposure * SNOW_RATE - DRY_RATE) * dt, 0, 1);
    if (Math.random() < this.water * DRIP_RATE * dt) {
      const x = bird.x + randomBetween(-5, 4);
      particles.emit({ x, y: bird.y + 6, gravity: 260, life: 1.2, color: weather.rainColor, height: 2 });
    }
  }

  /** Al aletear salpica el agua y la nieve que llevaba. */
  shake(bird, weather, particles) {
    const drops = Math.round(MAX_DROPS * this.water);
    for (let i = 0; i < drops; i++) scatter(bird, particles, { color: weather.rainColor, gravity: 330, size: 1 });
    const flakes = Math.round(MAX_FLAKES * this.snow);
    for (let i = 0; i < flakes; i++) {
      scatter(bird, particles, { color: weather.snowColor, gravity: 130, size: i % 3 === 0 ? 2 : 1 });
    }
    this.water *= KEPT_WATER;
    this.snow *= KEPT_SNOW;
  }

  /** Dibujo de la nieve que lleva encima en ese fotograma, o null si no lleva. */
  getSnowSprite(frame) {
    const step = SNOW_STEPS.findLastIndex((amount) => this.snow >= amount);
    return step < 0 ? null : SNOW_SPRITES[frame][step];
  }
}

const SNOW_SPRITES = BIRD_FRAMES[0].map((_, frame) =>
  SNOW_STEPS.map((__, step) => ({
    sheet: 'birdSnow',
    x: BIRD.WIDTH * frame,
    y: CELL_HEIGHT * step,
    w: BIRD.WIDTH,
    h: CELL_HEIGHT,
  })),
);

/** Lanza una partícula desde el lomo, hacia arriba y hacia atrás. */
function scatter(bird, particles, { color, gravity, size }) {
  particles.emit({
    x: bird.x + randomBetween(-7, 5),
    y: bird.y + randomBetween(-6, 1),
    vx: randomBetween(-60, 45),
    vy: randomBetween(-75, 5),
    gravity,
    life: randomBetween(0.35, 0.7),
    color,
    width: size,
    height: size,
  });
}

/** Crea la nieve de cada fotograma siguiendo el contorno superior del pájaro. */
export function createBirdSnowSheet(birdsImage) {
  const canvas = document.createElement('canvas');
  canvas.width = BIRD.WIDTH * SNOW_SPRITES.length;
  canvas.height = CELL_HEIGHT * SNOW_STEPS.length;
  const context = canvas.getContext('2d', { willReadFrequently: true });

  const color = '#ffffff';
  BIRD_FRAMES[0].forEach((sprite, frame) => {
    const tops = findTops(birdsImage, sprite);
    context.fillStyle = color;
    SNOW_SPRITES[frame].forEach((cell, step) => {
      tops.forEach((top, x) => {
        if (top > LOWEST_SNOW_ROW) return;
        // El primer grosor deja huecos; el último sobresale un píxel.
        if (step === 0 && x % 3 === 0) return;
        const rise = step === 2 ? 1 : 0;
        context.fillRect(cell.x + x, cell.y + PADDING + top - rise, 1, 1 + rise);
      });
    });
  });
  return new RecoloredSheet(canvas, indexByPalette([color]));
}

/** Primera fila con dibujo de cada columna del sprite. */
function findTops(image, { x, y, w, h }) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, x, y, w, h, 0, 0, w, h);
  const { data } = context.getImageData(0, 0, w, h);
  return Array.from({ length: w }, (_, column) => {
    for (let row = 0; row < h; row++) if (data[(row * w + column) * 4 + 3] > 0) return row;
    return Infinity;
  });
}
