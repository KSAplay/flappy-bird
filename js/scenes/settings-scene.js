import { COLORS } from '../data/colors.js';
import { LANGUAGES } from '../data/texts.js';
import { Button, chooseTextButton, ToggleButton } from '../ui/button.js';
import { drawPanel } from '../ui/panel.js';
import { drawTitle } from '../ui/title.js';
import { Scene } from './scene.js';

const TITLE_Y = 30;
const PANEL = { x: 16, y: 62, w: 113, h: 94 };
const LABEL_X = 27;
const FIRST_LABEL_Y = 75;
const FIRST_BUTTON = { x: 78, y: 71 };
const ROW_HEIGHT = 20;
/** Ancho de texto que da el botón de 40 px, común a los cuatro ajustes. */
const BUTTON_TEXT_WIDTH = 32;

const canVibrate = 'vibrate' in navigator;

/** Ajustes. Se abre encima del menú o de la pausa y al cerrarse vuelve allí. */
export class SettingsScene extends Scene {
  createButtons() {
    const { texts, settings } = this.game;
    const states = chooseTextButton(BUTTON_TEXT_WIDTH);
    const inRow = (i) => ({ states, ...this.atMiddle(FIRST_BUTTON.x, FIRST_BUTTON.y + ROW_HEIGHT * i) });
    return [
      this.#createToggle('music', settings.music, inRow(0)),
      this.#createToggle('effects', settings.effects, inRow(1)),
      this.#createToggle('vibration', canVibrate && settings.vibration, inRow(2)),
      new Button({ ...inRow(3), label: texts.languageName, onPress: () => this.#changeLanguage() }),
      this.createBackButton(() => this.game.scenes.pop()),
    ];
  }

  keyDown(action) {
    if (action === 'cancel') this.game.scenes.pop();
    else super.keyDown(action);
  }

  draw(graphics) {
    const { fonts, texts } = this.game;
    this.drawBackground(graphics);
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, texts.titles.settings, TITLE_Y);
      drawPanel(graphics, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
      [texts.music, texts.effects, texts.vibration, texts.language].forEach((label, i) => {
        fonts.text.draw(graphics, label, LABEL_X, FIRST_LABEL_Y + ROW_HEIGHT * i, {
          color: COLORS.LABEL,
          shadow: COLORS.SAND_LIGHT,
        });
      });
    });
    this.drawButtons(graphics);
  }

  #createToggle(name, isOn, placement) {
    const { save, texts, audio } = this.game;
    return new ToggleButton({
      ...placement,
      label: isOn ? texts.on : texts.off,
      isOn,
      onPress: () => {
        save.changeSetting(name, !isOn);
        if (name === 'vibration') audio.vibrate(40);
        this.refresh();
      },
    });
  }

  #changeLanguage() {
    const { settings } = this.game;
    const next = (LANGUAGES.indexOf(settings.language) + 1) % LANGUAGES.length;
    this.game.setLanguage(LANGUAGES[next]);
  }
}
