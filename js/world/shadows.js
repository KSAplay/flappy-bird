import { BIRD, DESIGN } from '../config.js';

/** La hierba, donde se ven las sombras, ocupa estas filas del suelo. */
const FIRST_ROW = DESIGN.GROUND_Y + 1;
const ROWS = 5;
const COLOR = '#1b1230';
const OPACITY = 0.38;
/** Largo de la sombra, en píxeles, con el sol junto al horizonte. */
const MAX_LENGTH = 22;
/** Cuánto se desplaza la sombra del pájaro por cada píxel de altura. */
const BIRD_SLANT = 0.22;

/** Sombra de una tubería: nace en su base y se alarga hacia el lado contrario a la luz. */
export function drawPipeShadow(graphics, light, x, width) {
  if (light.strength <= 0) return;
  const reach = light.side * MAX_LENGTH;
  graphics.faded(OPACITY * light.strength, () => {
    for (let row = 0; row < ROWS; row++) {
      const shift = Math.round((reach * (row + 1)) / ROWS);
      graphics.rect(COLOR, x + Math.min(shift, 0), FIRST_ROW + row, width + Math.abs(shift), 1);
    }
  });
}

/** Sombra del pájaro: más pequeña y suave cuanto más alto vuela. */
export function drawBirdShadow(graphics, light, bird) {
  if (light.strength <= 0) return;
  const altitude = Math.max(DESIGN.GROUND_Y - bird.y, 0);
  const closeness = 1 - Math.min(altitude / DESIGN.GROUND_Y, 1) * 0.6;
  const width = Math.round(BIRD.WIDTH * bird.size * 0.8 * closeness);
  const x = Math.round(bird.x + light.side * altitude * BIRD_SLANT - width / 2);
  graphics.faded(OPACITY * light.strength * closeness, () => {
    graphics.rect(COLOR, x + 1, FIRST_ROW + 1, width - 2, 1);
    graphics.rect(COLOR, x, FIRST_ROW + 2, width, 1);
    graphics.rect(COLOR, x + 1, FIRST_ROW + 3, width - 2, 1);
  });
}
