import { randomBetween } from '../../core/math.js';

/** Segundos entre rayos: nunca menos de cuatro, para no cansar la vista. */
const MIN_INTERVAL = 4;
const MAX_INTERVAL = 10;
/** Tormenta mínima (0 a 1) para que caigan. */
const MIN_LEVEL = 0.7;
const BOLT_TIME = 0.28;
const FLASH_TIME = 0.4;
const FLASH_ALPHA = 0.28;
const FLASH_COLOR = '#dfe6ff';
const BOLT_COLOR = '#fbfcff';
const GLOW_COLOR = '#a9b8ff';

/** Rayos al fondo del cielo. El trueno llega algo después, como en la realidad. */
export class Lightning {
  /** Con `reducedMotion` activo no hay rayo ni destello: solo se oye el trueno. */
  constructor({ reducedMotion, onThunder }) {
    this.reducedMotion = reducedMotion;
    this.onThunder = onThunder;
    this.nextStrike = MIN_INTERVAL;
    this.thunderDelay = null;
    this.age = Infinity;
    this.bolt = [];
  }

  resize(width, horizonY) {
    this.width = width;
    this.horizonY = horizonY;
  }

  update(dt, level) {
    this.age += dt;
    if (this.thunderDelay !== null && (this.thunderDelay -= dt) <= 0) {
      this.thunderDelay = null;
      this.onThunder();
    }
    if (level < MIN_LEVEL) return;
    this.nextStrike -= dt;
    if (this.nextStrike <= 0) this.strike();
  }

  strike() {
    this.nextStrike = randomBetween(MIN_INTERVAL, MAX_INTERVAL);
    this.thunderDelay = randomBetween(0.3, 1.4);
    if (this.reducedMotion.matches) return;
    this.age = 0;
    this.bolt = createBolt(Math.random() * this.width, this.horizonY);
  }

  drawBolt(graphics) {
    if (this.age >= BOLT_TIME) return;
    graphics.faded(1 - this.age / BOLT_TIME, () => {
      graphics.faded(0.4, () => {
        for (const { x, y, w, h } of this.bolt) graphics.rect(GLOW_COLOR, x - 1, y, w + 2, h);
      });
      for (const { x, y, w, h } of this.bolt) graphics.rect(BOLT_COLOR, x, y, w, h);
    });
  }

  /** Destello que ilumina el paisaje, por detrás de las tuberías para que no moleste al jugar. */
  drawFlash(graphics, height) {
    if (this.age >= FLASH_TIME) return;
    graphics.faded(FLASH_ALPHA * (1 - this.age / FLASH_TIME), () => {
      graphics.rect(FLASH_COLOR, 0, 0, this.width, height);
    });
  }
}

/** Traza el rayo a tramos verticales unidos por escalones, con alguna rama. */
function createBolt(startX, horizonY) {
  const pieces = [];
  const trace = (x, y, end, thickness, branchChance) => {
    while (y < end) {
      const length = Math.round(randomBetween(5, 14));
      pieces.push({ x, y, w: thickness, h: length });
      y += length;
      const step = Math.round(randomBetween(3, 9)) * (Math.random() < 0.5 ? -1 : 1);
      pieces.push({ x: Math.min(x, x + step), y: y - 1, w: Math.abs(step) + thickness, h: 1 });
      x += step;
      if (Math.random() < branchChance) trace(x, y, Math.min(y + randomBetween(20, 45), end), 1, 0);
    }
  };
  trace(Math.round(startX), 0, horizonY, 2, 0.25);
  return pieces;
}
