import { canUseFullscreen, isFullscreen, toggleFullscreen } from '../core/screen-mode.js';
import { COLORS } from '../data/colors.js';
import { LANGUAGES } from '../data/texts.js';
import { Button, chooseTextButton, ToggleButton } from '../ui/button.js';
import { drawPanel } from '../ui/panel.js';
import { drawTitle } from '../ui/title.js';
import { EraseDataScene } from './erase-data-scene.js';
import { Scene } from './scene.js';

const TITLE_Y = 30;
/** Panel de los ajustes. Su alto depende de las filas; `padding` es lo que suman sus bordes. */
const PANEL = Object.freeze({ x: 10, y: 58, w: 124, padding: 14 });
const LABEL_X = 17;
const FIRST_LABEL_Y = 71;
const FIRST_BUTTON = Object.freeze({ x: 87, y: 67 });
const ROW_HEIGHT = 20;
/** Separación entre las líneas de los nombres que ocupan dos. */
const LINE_HEIGHT = 8;
/** Ancho de texto que da el botón de 40 px, común a todos los ajustes. */
const BUTTON_TEXT_WIDTH = 32;

const canVibrate = 'vibrate' in navigator;

/** Ajustes. Se abre encima del menú o de la pausa y al cerrarse vuelve allí. */
export class SettingsScene extends Scene {
  /** Filas del panel: { label, createButton(posición) }. */
  #rows = [];

  createButtons() {
    this.#rows = this.#createRows();
    const states = chooseTextButton(BUTTON_TEXT_WIDTH);
    const buttons = this.#rows.map(({ createButton }, i) =>
      createButton({ states, ...this.atMiddle(FIRST_BUTTON.x, FIRST_BUTTON.y + ROW_HEIGHT * i) }),
    );
    return [...buttons, this.createBackButton(() => this.game.scenes.pop())];
  }

  keyDown(action) {
    if (action === 'cancel') this.game.scenes.pop();
    else super.keyDown(action);
  }

  draw(graphics) {
    const { texts } = this.game;
    this.drawBackground(graphics);
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, texts.titles.settings, TITLE_Y);
      drawPanel(graphics, PANEL.x, PANEL.y, PANEL.w, PANEL.padding + ROW_HEIGHT * this.#rows.length);
      this.#rows.forEach(({ label }, i) => this.#drawLabel(graphics, label, FIRST_LABEL_Y + ROW_HEIGHT * i));
    });
    this.drawButtons(graphics);
  }

  #createRows() {
    const { texts, settings } = this.game;
    const fullscreen = {
      label: texts.fullscreen,
      createButton: (placement) => this.#createToggle(isFullscreen(), placement, toggleFullscreen),
    };
    return [
      this.#createSettingRow(texts.music, 'music'),
      this.#createSettingRow(texts.effects, 'effects'),
      this.#createSettingRow(texts.vibration, 'vibration', canVibrate && settings.vibration),
      ...(canUseFullscreen ? [fullscreen] : []),
      {
        label: texts.language,
        createButton: (placement) =>
          new Button({ ...placement, label: texts.languageName, onPress: () => this.#changeLanguage() }),
      },
      this.#createSettingRow(texts.developerMode, 'developer'),
      {
        label: texts.eraseData.label,
        createButton: (placement) =>
          new Button({ ...placement, label: texts.eraseData.confirm, onPress: () => this.#askToErase() }),
      },
    ];
  }

  /** Fila de un ajuste de SaveData que se enciende y se apaga. */
  #createSettingRow(label, name, isOn = this.game.settings[name]) {
    const onPress = () => {
      this.game.save.changeSetting(name, !isOn);
      if (name === 'vibration') this.game.audio.vibrate(40);
      this.refresh();
    };
    return { label, createButton: (placement) => this.#createToggle(isOn, placement, onPress) };
  }

  #createToggle(isOn, placement, onPress) {
    const { texts } = this.game;
    return new ToggleButton({ ...placement, label: isOn ? texts.on : texts.off, isOn, onPress });
  }

  /** Los nombres largos van en dos líneas, centradas en la altura de una. */
  #drawLabel(graphics, label, y) {
    const { text: font } = this.game.fonts;
    const lines = label.split('\n');
    const top = y - ((lines.length - 1) * LINE_HEIGHT) / 2;
    lines.forEach((line, i) => {
      font.draw(graphics, line, LABEL_X, top + i * LINE_HEIGHT, { color: COLORS.LABEL, shadow: COLORS.SAND_LIGHT });
    });
  }

  #askToErase() {
    this.game.scenes.push(new EraseDataScene(this.game));
  }

  #changeLanguage() {
    const { settings } = this.game;
    const next = (LANGUAGES.indexOf(settings.language) + 1) % LANGUAGES.length;
    this.game.setLanguage(LANGUAGES[next]);
  }
}
