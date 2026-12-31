import { RANKING } from '../config.js';
import { SPRITES } from '../data/sprites.js';
import { COLORS } from '../data/colors.js';
import { drawTitle } from '../ui/title.js';
import { Scene } from './scene.js';

const TITLE_Y = 30;
const PANEL = { x: 16, y: 60 };
const HEADER_Y = 69;
const FIRST_ROW_Y = 79;
const ROW_HEIGHT = 8;
/** Columnas: el puesto y los puntos se alinean a la derecha; el nombre, a la izquierda. */
const POSITION_RIGHT = 31;
const NAME_LEFT = 38;
const NAME_HEADER_LEFT = 40;
const SCORE_RIGHT = 115;
const SCORE_HEADER_X = 101;

/** Las 10 mejores puntuaciones guardadas en este dispositivo. */
export class RankingScene extends Scene {
  createButtons() {
    return [this.createBackButton(() => this.#goBack())];
  }

  keyDown(action) {
    if (action === 'cancel') this.#goBack();
    else super.keyDown(action);
  }

  draw(graphics) {
    const { texts } = this.game;
    this.drawBackground(graphics);
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, texts.titles.ranking, TITLE_Y);
      graphics.sprite(SPRITES.panelRanking, PANEL.x, PANEL.y);
      this.#drawHeader(graphics);
      for (let i = 0; i < RANKING.SIZE; i++) this.#drawRow(graphics, i);
    });
    this.drawOnGround(graphics, () => graphics.sprite(SPRITES.copyright, 28, 240));
    this.drawButtons(graphics);
  }

  #drawHeader(graphics) {
    const { fonts, texts } = this.game;
    const style = { color: COLORS.LABEL, shadow: COLORS.SAND_LIGHT };
    fonts.text.draw(graphics, texts.name, NAME_HEADER_LEFT, HEADER_Y, style);
    fonts.text.draw(graphics, texts.score, SCORE_HEADER_X, HEADER_Y, { ...style, align: 'center' });
  }

  #drawRow(graphics, index) {
    const { fonts, save } = this.game;
    const entry = save.ranking[index];
    const y = FIRST_ROW_Y + ROW_HEIGHT * index;
    // La última partida se destaca para encontrarla de un vistazo.
    const color = entry && entry === save.lastEntry ? COLORS.HIGHLIGHT : COLORS.OUTLINE;
    fonts.text.draw(graphics, String(index + 1), POSITION_RIGHT, y, { color, align: 'right' });
    fonts.text.draw(graphics, entry?.name || '---', NAME_LEFT, y, { color });
    fonts.text.draw(graphics, String(entry?.score ?? '-'), SCORE_RIGHT, y, { color, align: 'right' });
  }

  #goBack() {
    this.game.goTo('menu');
  }
}
