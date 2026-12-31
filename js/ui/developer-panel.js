import { DESIGN, DEVELOPER } from '../config.js';
import { COLORS } from '../data/colors.js';
import {
  BIRD_FRAMES,
  DEVELOPER_ICONS,
  LOSE_BUTTON,
  OPTION_BUTTON,
  POWER_UP_SPRITES,
  WIDE_OPTION_BUTTON,
} from '../data/sprites.js';
import { WEATHER_TYPES } from '../data/weather-types.js';
import { Button } from './button.js';
import { PowerUpButton } from './power-up-button.js';

/**
 * Medidas del panel: tres filas de casillas, con el botón de perder a la derecha de las dos primeras,
 * y debajo una fila de power-ups.
 */
const PANEL = Object.freeze({ x: 2, height: 65, margin: 1 });
const COLUMN_STEP = 21;
const ROW_STEP = 16;
const COLUMNS = 5;
/** Última columna, más ancha: el botón de perder y, debajo, la casilla que no cabe en su fila. */
const WIDE_X = 106;
/** Separación entre los power-ups, que deja sitio para un número junto a cada uno. */
const POWER_UP_STEP = 24;
/** Distancia desde la parte de arriba de una casilla hasta su texto o su icono. */
const TEXT_OFFSET_Y = 4;
const ICON_OFFSET_Y = 3;
/** Contenido del botón de perder: el pájaro cayendo y el texto. */
const FALLING_BIRD_Y = 12;
const LOSE_TEXT_OFFSET_Y = 21;
/** Nombres de las filas: solo salen si a la izquierda del panel hay al menos este espacio. */
const LABEL_SPACE = 60;
const LABEL_GAP = 5;

/** Filas del panel. Cada casilla lleva un icono o, si no tiene, su valor escrito. */
const ROWS = Object.freeze([
  { name: 'weather', options: Object.keys(WEATHER_TYPES).map((type) => ({ value: type, icon: DEVELOPER_ICONS[type] })) },
  { name: 'speed', options: DEVELOPER.SPEEDS.map((percent) => ({ value: percent })) },
  { name: 'wind', options: DEVELOPER.WINDS.map(({ icon, level }) => ({ value: level, icon: DEVELOPER_ICONS[icon] })) },
]);

/** Casilla de una opción: verde mientras está fijada. */
class OptionButton extends Button {
  /** `isOn` es una función, porque cambia durante la partida sin rehacer los botones. */
  constructor({ icon, isOn, ...options }) {
    super(options);
    this.icon = icon;
    this.isOn = isOn;
  }

  draw(graphics, font, { isHovered, isPressed }) {
    const restState = this.isOn() ? 'selected' : isHovered ? 'hover' : 'normal';
    this.drawState(graphics, font, isPressed ? 'pressed' : restState);
  }

  drawContent(graphics, font, y) {
    if (this.icon) {
      graphics.sprite(this.icon, this.x + Math.ceil((this.w - this.icon.w) / 2), y + ICON_OFFSET_Y);
    } else {
      drawLabel(graphics, font, this.label, this.x + this.w / 2, y + TEXT_OFFSET_Y);
    }
  }
}

/** Botón que hace perder a la máquina. Se queda hundido, porque ya no hay vuelta atrás. */
class LoseButton extends Button {
  constructor({ birdColor, isLosing, ...options }) {
    super({ ...options, states: LOSE_BUTTON });
    this.birdSprite = BIRD_FRAMES[birdColor][1];
    this.isLosing = isLosing;
  }

  draw(graphics, font, { isHovered, isPressed }) {
    super.draw(graphics, font, { isHovered, isPressed: isPressed || this.isLosing() });
  }

  drawContent(graphics, font, y) {
    const centerX = this.x + this.w / 2;
    const { birdSprite: bird } = this;
    graphics.transformed(centerX, y + FALLING_BIRD_Y, { degrees: 90 }, () => {
      graphics.sprite(bird, -bird.w / 2, -bird.h / 2);
    });
    drawLabel(graphics, font, this.label, centerX, y + LOSE_TEXT_OFFSET_Y);
  }
}

/** Posición del panel en la vista: centrado en la franja del suelo o, si no cabe, pegado al borde de abajo. */
export function getDeveloperPanelPosition({ left, top, height }) {
  const groundY = top + DESIGN.GROUND_Y;
  const space = height - groundY - PANEL.height;
  return { x: left + PANEL.x, y: groundY + Math.floor(Math.min(space / 2, space - PANEL.margin)) };
}

/** `controls` es el DeveloperControls de la partida y `position`, la del panel. */
export function createDeveloperButtons(controls, { texts, birdColor, position }) {
  const { x, y } = position;
  const options = ROWS.flatMap(({ name, options }, row) =>
    options.map(
      ({ value, icon }, column) => {
        const isWide = column === COLUMNS;
        return new OptionButton({
          x: x + (isWide ? WIDE_X : column * COLUMN_STEP),
          y: y + row * ROW_STEP,
          states: isWide ? WIDE_OPTION_BUTTON : OPTION_BUTTON,
          icon,
          label: String(value),
          isOn: () => controls.isFixed(name, value),
          onPress: () => controls.toggle(name, value),
        });
      },
    ),
  );
  const loseButton = new LoseButton({
    x: x + WIDE_X,
    y,
    birdColor,
    label: texts.developer.lose,
    isLosing: () => controls.isLosing,
    onPress: () => controls.lose(),
  });
  const powerUps = Object.keys(POWER_UP_SPRITES).map(
    (type, column) =>
      new PowerUpButton({
        type,
        x: x + column * POWER_UP_STEP,
        y: y + ROWS.length * ROW_STEP,
        getCount: () => controls.countRequested(type),
        onPress: () => controls.requestPowerUp(type),
      }),
  );
  return [...options, loseButton, ...powerUps];
}

/** Nombre de cada fila, a la izquierda del panel. En pantallas estrechas no cabe. */
export function drawDeveloperLabels(graphics, font, texts, { x, y }) {
  if (x < LABEL_SPACE) return;
  [...ROWS.map(({ name }) => name), 'powerUps'].forEach((name, row) => {
    drawLabel(graphics, font, texts.developer[name], x - LABEL_GAP, y + row * ROW_STEP + TEXT_OFFSET_Y, 'right');
  });
}

function drawLabel(graphics, font, text, x, y, align = 'center') {
  font.draw(graphics, text, x, y, { color: COLORS.WHITE, shadow: COLORS.BUTTON_OUTLINE, align });
}
