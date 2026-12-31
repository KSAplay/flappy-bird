import { randomBetween, wrap } from '../../core/math.js';

/** Una línea por cada tantos píxeles de ancho. */
const SPACING = 26;
const SPEED = 260;
/** Viento a partir del cual se ven, y opacidad con el viento al máximo. */
const MIN_FLOW = 0.15;
const MAX_ALPHA = 0.55;
const COLOR = '#ffffff';
/** Espacio que recorren fuera de la pantalla antes de volver a entrar. */
const MARGIN = 50;

/** Líneas que cruzan la pantalla con el viento. Avisan de cada ráfaga antes de que empuje. */
export class WindLines {
  constructor() {
    this.lines = [];
    this.flow = 0;
  }

  resize(width, groundY) {
    this.period = width + MARGIN * 2;
    this.lines = Array.from({ length: Math.ceil(width / SPACING) }, () => ({
      x: Math.random() * this.period,
      y: Math.round(randomBetween(12, groundY - 14)),
      length: Math.round(randomBetween(10, 30)),
      speed: randomBetween(0.7, 1.2),
      hasCurl: Math.random() < 0.4,
    }));
  }

  update(dt, flow) {
    this.flow = flow;
    for (const line of this.lines) line.x = wrap(line.x + flow * SPEED * line.speed * dt, this.period);
  }

  draw(graphics) {
    const strength = Math.abs(this.flow);
    if (strength <= MIN_FLOW) return;
    const side = Math.sign(this.flow);
    graphics.faded((MAX_ALPHA * (strength - MIN_FLOW)) / (1 - MIN_FLOW), () => {
      for (const { x, y, length, hasCurl } of this.lines) {
        const left = Math.round(x) - MARGIN;
        graphics.rect(COLOR, left, y, length, 1);
        if (hasCurl) this.#drawCurl(graphics, side > 0 ? left + length : left - 1, y, side);
      }
    });
  }

  /** Remate en forma de gancho, en la punta de la línea. */
  #drawCurl(graphics, x, y, side) {
    graphics.rect(COLOR, x, y - 2, 1, 2);
    graphics.rect(COLOR, side > 0 ? x - 2 : x + 1, y - 3, 2, 1);
  }
}
