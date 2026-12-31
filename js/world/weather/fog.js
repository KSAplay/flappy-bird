import { randomBetween, wrap } from '../../core/math.js';

/** Alto de la bruma sobre el suelo y número de franjas en que se degrada. */
const HEIGHT = 96;
const STEPS = 12;
const MAX_ALPHA = 0.7;
/** Bancos de niebla que cruzan despacio. */
const BANK_SPACING = 48;
const BANK_ALPHA = 0.3;
const BANK_PARALLAX = 0.18;
const MARGIN = 110;

/** Niebla al fondo del paisaje. Queda por detrás de las tuberías para no taparlas. */
export class Fog {
  constructor() {
    this.banks = [];
    this.color = '';
  }

  resize(width, groundY) {
    this.width = width;
    this.groundY = groundY;
    this.period = width + MARGIN;
    this.banks = Array.from({ length: Math.ceil(this.period / BANK_SPACING) }, (_, i) => ({
      x: i * BANK_SPACING + Math.random() * 30,
      y: Math.round(groundY - randomBetween(14, HEIGHT - 16)),
      length: Math.round(randomBetween(44, 100)),
      drift: randomBetween(2, 6),
    }));
  }

  update(dt, distance) {
    for (const bank of this.banks) {
      bank.x = wrap(bank.x - distance * BANK_PARALLAX - bank.drift * dt, this.period);
    }
  }

  draw(graphics, level) {
    if (level <= 0) return;
    const stepHeight = HEIGHT / STEPS;
    for (let step = 0; step < STEPS; step++) {
      const alpha = MAX_ALPHA * level * ((step + 1) / STEPS) ** 1.4;
      const y = this.groundY - HEIGHT + step * stepHeight;
      graphics.faded(alpha, () => graphics.rect(this.color, 0, y, this.width, stepHeight));
    }
    graphics.faded(BANK_ALPHA * level, () => {
      for (const { x, y, length } of this.banks) this.#drawBank(graphics, Math.round(x) - MARGIN, y, length);
    });
  }

  /** Franja con los bordes escalonados. */
  #drawBank(graphics, x, y, length) {
    graphics.rect(this.color, x + 10, y - 3, length - 26, 3);
    graphics.rect(this.color, x, y, length, 4);
    graphics.rect(this.color, x + 6, y + 4, length - 18, 2);
  }
}
