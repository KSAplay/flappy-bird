import { randomBetween, wrap } from '../../core/math.js';

/** Una hoja por cada tantos píxeles de ancho con el huracán al máximo. */
const SPACING = 9;
/** Velocidad en píxeles por segundo con el huracán al máximo. */
const SPEED = 380;
/** Espacio que recorren fuera de la pantalla antes de volver a entrar. */
const MARGIN = 12;
/** Vaivén: altura en píxeles y veces por segundo. */
const SWAY = 9;
const SWAY_RATE = 1.3;
/** Giros por segundo, y tamaño [ancho, alto] que enseña la hoja en cada cuarto de vuelta. */
const SPIN_RATE = 3;
const SPIN_SIZES = Object.freeze([[4, 2], [3, 2], [2, 3], [3, 2]]);

/** Hojas que arrastra un huracán por delante de la partida. */
export class FlyingLeaves {
  constructor() {
    this.leaves = [];
    this.strength = 0;
  }

  /** Un color por tipo de hoja, ya iluminados. */
  setColors(colors) {
    this.colors = colors;
  }

  resize(width, groundY) {
    this.period = width + MARGIN * 2;
    this.leaves = Array.from({ length: Math.ceil(width / SPACING) }, (_, i) => ({
      index: i,
      x: Math.random() * this.period,
      y: randomBetween(SWAY, groundY - SWAY),
      speed: randomBetween(0.65, 1.2),
      phase: Math.random(),
    }));
    this.time = 0;
  }

  /** `strength` es la fuerza del huracán, de 0 a 1. */
  update(dt, strength) {
    this.strength = strength;
    if (strength === 0) return;
    this.time += dt;
    for (const leaf of this.leaves) leaf.x = wrap(leaf.x + SPEED * strength * leaf.speed * dt, this.period);
  }

  draw(graphics) {
    const count = this.leaves.length * this.strength;
    for (let i = 0; i < count; i++) {
      const { index, x, y, phase } = this.leaves[i];
      const sway = SWAY * Math.sin((this.time * SWAY_RATE + phase) * Math.PI * 2);
      const quarter = Math.floor((this.time * SPIN_RATE + phase) * SPIN_SIZES.length) % SPIN_SIZES.length;
      const color = this.colors[index % this.colors.length];
      graphics.rect(color, Math.round(x) - MARGIN, Math.round(y + sway), ...SPIN_SIZES[quarter]);
    }
  }
}
