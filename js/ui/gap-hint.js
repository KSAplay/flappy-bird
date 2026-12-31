import { PIPES, WIND } from '../config.js';
import { clamp } from '../core/math.js';
import { COLORS } from '../data/colors.js';

/** Distancia al borde derecho de la pantalla. */
const MARGIN = 4;
/** Segundos que tarda en aparecer. */
const FADE_TIME = 0.15;
const ALPHA = 0.9;
/** Vaivén: píxeles hacia el borde y veces por segundo. */
const SWAY = 1.5;
const SWAY_RATE = 2.5;
/** Flecha de 7×9 que apunta al hueco: ancho de cada fila, con su borde aparte. */
const ARROW_ROWS = [1, 2, 3, 4, 5, 4, 3, 2, 1];

/**
 * Aviso de la altura del próximo hueco. Sale cuando las tuberías llegan tan deprisa que,
 * en una pantalla estrecha, no daría tiempo a colocarse después de verlas.
 */
export class GapHint {
  constructor() {
    this.visibility = 0;
    this.y = 0;
    this.time = 0;
  }

  /** `rightEdge` es el borde visible y `speed`, la velocidad del suelo. */
  update(dt, { pipes, birdX, rightEdge, speed }) {
    this.time += dt;
    const pair = this.#findHiddenPair(pipes, birdX, rightEdge, speed);
    if (pair) this.y = pair.center;
    this.visibility = clamp(this.visibility + (pair ? dt : -dt) / FADE_TIME, 0, 1);
  }

  /** Se dibuja en coordenadas del diseño. */
  draw(graphics, rightEdge) {
    if (this.visibility <= 0) return;
    const sway = Math.round(SWAY * Math.abs(Math.sin(this.time * SWAY_RATE * Math.PI)));
    const x = Math.floor(rightEdge) - MARGIN - ARROW_ROWS.length + sway;
    const top = this.y - (ARROW_ROWS.length >> 1);
    graphics.faded(this.visibility * ALPHA, () => {
      ARROW_ROWS.forEach((width, row) => graphics.rect(COLORS.OUTLINE, x - 1, top + row, width + 2, 1));
      graphics.rect(COLORS.OUTLINE, x - 1, top - 1, 2, ARROW_ROWS.length + 2);
      ARROW_ROWS.forEach((width, row) => graphics.rect(COLORS.WHITE, x, top + row, width, 1));
    });
  }

  /** Próxima pareja que aún no se ve, si va a aparecer pronto y sin margen para reaccionar. */
  #findHiddenPair(pipes, birdX, rightEdge, speed) {
    if (speed <= 0 || (rightEdge - birdX) / speed >= WIND.HINT_REACTION_TIME) return null;
    const pair = pipes.pairs.find(({ x }) => x + PIPES.WIDTH / 2 > rightEdge);
    return pair && (pair.x - rightEdge) / speed < WIND.HINT_LEAD_TIME ? pair : null;
  }
}
