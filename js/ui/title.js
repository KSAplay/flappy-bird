import { DESIGN } from '../config.js';
import { SPRITES } from '../data/sprites.js';

/** Alto de las letras con borde. Las tildes sobresalen por encima y las colas por debajo. */
const ACCENT_HEIGHT = 5;
const ACCENTED_TITLES = new Set(['titlePreparate', 'titleClasificacion']);

/** Dibuja un título centrado en la columna, con la parte alta de las letras en `y`. */
export function drawTitle(graphics, { sprites, gap }, y) {
  const parts = sprites.map((name) => ({ sprite: SPRITES[name], isAccented: ACCENTED_TITLES.has(name) }));
  const width = parts.reduce((total, { sprite }) => total + sprite.w + gap, -gap);

  let x = Math.floor((DESIGN.WIDTH - width) / 2);
  for (const { sprite, isAccented } of parts) {
    graphics.sprite(sprite, x, isAccented ? y - ACCENT_HEIGHT : y);
    x += sprite.w + gap;
  }
}
