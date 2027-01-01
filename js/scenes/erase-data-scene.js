import { DESIGN } from '../config.js';
import { COLORS } from '../data/colors.js';
import { createButtonRow } from '../ui/button.js';
import { drawPanel } from '../ui/panel.js';
import { drawTitle } from '../ui/title.js';
import { Scene } from './scene.js';

const TITLE_Y = 30;
const PANEL = Object.freeze({ x: 10, y: 72, w: 124, h: 81 });
const CENTER_X = DESIGN.WIDTH / 2 + 0.5;
const QUESTION_Y = 82;
const WARNING_Y = 95;
const LINE_HEIGHT = 8;
const BUTTONS_Y = 131;
const BUTTON_GAP = 8;

/** Confirmación antes de borrar el progreso. Se abre encima de los ajustes. */
export class EraseDataScene extends Scene {
  createButtons() {
    const { fonts, scenes, texts } = this.game;
    // «Cancelar» va primero: es el que se marca al empezar a usar el teclado.
    const options = [
      { text: texts.eraseData.cancel, onPress: () => scenes.pop() },
      { text: texts.eraseData.confirm, onPress: () => this.#erase() },
    ];
    return createButtonRow(fonts.text, options, this.atMiddle(DESIGN.WIDTH / 2, BUTTONS_Y), BUTTON_GAP);
  }

  keyDown(action) {
    if (action === 'cancel') this.game.scenes.pop();
    else super.keyDown(action);
  }

  draw(graphics) {
    const { fonts: { text: font }, texts } = this.game;
    const { question, warning } = texts.eraseData;
    this.drawBackground(graphics);
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, texts.titles.settings, TITLE_Y);
      drawPanel(graphics, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
      font.draw(graphics, question, CENTER_X, QUESTION_Y, { color: COLORS.HIGHLIGHT, align: 'center' });
      warning.split('\n').forEach((line, i) => {
        font.draw(graphics, line, CENTER_X, WARNING_Y + i * LINE_HEIGHT, { color: COLORS.OUTLINE, align: 'center' });
      });
    });
    this.drawButtons(graphics);
  }

  /** Va al menú, porque si había una partida en pausa usaba lo que se acaba de borrar. */
  #erase() {
    const { achievementNotice, background, save } = this.game;
    save.eraseProgress();
    achievementNotice.clear();
    background.setDecor(save.decor);
    this.game.goTo('menu');
  }
}
