import { COLORS } from '../data/colors.js';
import { POWER_UP_SPRITES } from '../data/sprites.js';
import { HitArea } from './hit-area.js';

/** Lo que se separa el disco de su sombra en cada estado, en píxeles. */
const LIFT = Object.freeze({ normal: 1, hover: 2, pressed: 0 });
const MAX_LIFT = Math.max(...Object.values(LIFT));
/** Posición del número respecto al disco. */
const COUNT_GAP = 1;
const COUNT_OFFSET_Y = 5;

/** Botón redondo con el dibujo de un power-up y, a su derecha, cuántos se han pedido. */
export class PowerUpButton extends HitArea {
  /** `getCount` es una función, porque cambia durante la partida sin rehacer los botones. */
  constructor({ type, getCount, x, y, onPress }) {
    const sprite = POWER_UP_SPRITES[type];
    super({ x, y, w: sprite.w, h: sprite.h + MAX_LIFT, onPress });
    this.sprite = sprite;
    this.getCount = getCount;
  }

  draw(graphics, font, { isHovered, isPressed }) {
    const { sprite, x } = this;
    const lift = LIFT[isPressed ? 'pressed' : isHovered ? 'hover' : 'normal'];
    const shadowY = this.y + MAX_LIFT;
    const radius = sprite.w >> 1;
    graphics.disc(COLORS.BUTTON_OUTLINE, x + radius, shadowY + radius, radius);
    graphics.sprite(sprite, x, shadowY - lift);

    const count = this.getCount();
    if (count === 0) return;
    font.draw(graphics, String(count), x + sprite.w + COUNT_GAP, this.y + COUNT_OFFSET_Y, {
      color: COLORS.WHITE,
      shadow: COLORS.BUTTON_OUTLINE,
    });
  }
}
