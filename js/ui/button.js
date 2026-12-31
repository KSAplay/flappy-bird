import { ICON_BUTTONS, TEXT_BUTTONS } from '../data/sprites.js';
import { COLORS } from '../data/colors.js';
import { HitArea } from './hit-area.js';

/** Margen del texto a cada lado del botón y distancia desde arriba. */
const TEXT_PADDING = 4;
const TEXT_OFFSET_Y = 4;

/** Botón con tres estados: normal, con el puntero encima y pulsado. */
export class Button extends HitArea {
  /**
   * @param {object} options
   * @param {{ normal, hover, pressed }} options.states Sprite de cada estado.
   * @param {string} [options.label]
   * @param {boolean} [options.isDimmed] Aspecto oscuro de los interruptores apagados.
   */
  constructor({ states, x, y, label = '', isDimmed = false, onPress }) {
    super({ x, y, w: states.normal.w, h: states.normal.h, onPress });
    this.states = states;
    this.label = label;
    this.isDimmed = isDimmed;
  }

  draw(graphics, font, { isHovered, isPressed }) {
    const isRaised = !isHovered && !isPressed;
    const state = isPressed ? 'pressed' : isHovered || this.isDimmed ? 'hover' : 'normal';
    const sprite = this.states[state];
    // Los sprites hundidos son más bajos: se apoyan en la base para que el botón baje.
    const y = isRaised ? this.y : this.y + this.h - sprite.h;
    graphics.sprite(sprite, this.x, y);

    if (!this.label) return;
    font.draw(graphics, this.label, this.x + this.w / 2, y + TEXT_OFFSET_Y, {
      color: COLORS.WHITE,
      shadow: COLORS.BUTTON_SHADOW,
      align: 'center',
    });
  }
}

export function createIconButton(icon, { x, y }, onPress) {
  return new Button({ states: ICON_BUTTONS[icon], x, y, onPress });
}

/** Estados del botón de texto más estrecho en el que cabe un texto de ese ancho. */
export function chooseTextButton(textWidth) {
  const needed = textWidth + TEXT_PADDING * 2;
  return TEXT_BUTTONS.find((states) => states.normal.w >= needed) ?? TEXT_BUTTONS.at(-1);
}

/** Crea una fila de botones de texto centrada en `centerX`. Cada elemento es { text, onPress }. */
export function createButtonRow(font, items, { x: centerX, y }, gap = 12) {
  const states = items.map(({ text }) => chooseTextButton(font.measure(text)));
  const width = states.reduce((total, { normal }) => total + normal.w + gap, -gap);
  let x = Math.round(centerX - width / 2);
  return items.map(({ text, onPress }, i) => {
    const button = new Button({ states: states[i], x, y, label: text, onPress });
    x += button.w + gap;
    return button;
  });
}
