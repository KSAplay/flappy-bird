import { ICON_BUTTONS, STAR_BUTTON, TEXT_BUTTONS } from '../data/sprites.js';
import { COLORS } from '../data/colors.js';
import { HitArea } from './hit-area.js';

/** Margen del texto a cada lado del botón y distancia desde arriba. */
const TEXT_PADDING = 4;
const TEXT_OFFSET_Y = 4;
/** Botón de la estrella: centro del hueco para el texto y su altura, que acompaña al dibujo en cada estado. */
const STAR_TEXT_CENTER = 48;
const STAR_TEXT_OFFSET_Y = Object.freeze({ hover: 7, normal: 8, pressed: 9 });

/** Botón con tres estados: en reposo, elevado con el puntero encima y hundido al pulsarlo. */
export class Button extends HitArea {
  /**
   * @param {object} options
   * @param {{ normal, hover, pressed }} options.states Sprite de cada estado.
   * @param {string} [options.label]
   */
  constructor({ states, x, y, label = '', onPress }) {
    // Ocupa el alto del sprite elevado, que es el mayor.
    super({ x, y, w: states.hover.w, h: states.hover.h, onPress });
    this.states = states;
    this.label = label;
  }

  draw(graphics, font, { isHovered, isPressed }) {
    this.drawState(graphics, font, isPressed ? 'pressed' : isHovered ? 'hover' : 'normal');
  }

  /** `lift` son los píxeles que se separa de su sitio. */
  drawState(graphics, font, state, lift = 0) {
    const sprite = this.states[state];
    // Cada sprite tiene un alto: se apoyan en la misma base para que el botón suba y baje.
    const y = this.y + this.h - sprite.h - lift;
    graphics.sprite(sprite, this.x, y);

    this.drawContent(graphics, font, y, state);
  }

  /** Lo que va encima del sprite; `y` es su parte de arriba. */
  drawContent(graphics, font, y) {
    if (!this.label) return;
    font.draw(graphics, this.label, this.x + this.w / 2, y + TEXT_OFFSET_Y, {
      color: COLORS.WHITE,
      shadow: COLORS.BUTTON_SHADOW,
      align: 'center',
    });
  }
}

/** Botón blanco con una estrella delante del texto. */
export class StarButton extends Button {
  constructor(options) {
    super({ ...options, states: STAR_BUTTON });
  }

  drawContent(graphics, font, y, state) {
    font.draw(graphics, this.label, this.x + STAR_TEXT_CENTER, y + STAR_TEXT_OFFSET_Y[state], {
      color: COLORS.OUTLINE,
      align: 'center',
    });
  }
}

/** Interruptor: encendido se queda elevado y apagado, bajo y oscuro. */
export class ToggleButton extends Button {
  constructor({ isOn, ...options }) {
    super(options);
    this.isOn = isOn;
  }

  draw(graphics, font, { isHovered, isPressed }) {
    if (isPressed) this.drawState(graphics, font, 'pressed');
    else this.drawState(graphics, font, this.isOn ? 'hover' : 'normal', isHovered ? 1 : 0);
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
