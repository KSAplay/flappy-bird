import { DESIGN, RANKING } from '../config.js';
import { COLORS } from '../data/colors.js';
import { createButtonRow } from '../ui/button.js';
import { drawCell, drawPanel } from '../ui/panel.js';
import { Scene } from './scene.js';

/** Tapa por completo el panel del resultado, que queda debajo. */
const PANEL = { x: 16, y: 66, w: 113, h: 89 };
/** En la mitad superior de la pantalla, para que el teclado del móvil no la cubra. */
const FIELD = { x: 33, y: 110, w: 78, h: 13 };
const CENTER_X = DESIGN.WIDTH / 2 + 0.5;
const HEADING_Y = 76;
const SCORE_Y = 85;
const PROMPT_Y = 101;
const BUTTON_Y = 130;
const CURSOR_BLINK_TIME = 0.5;

/** Pide el nombre para la clasificación, relleno con el último que se usó. */
export class NameScene extends Scene {
  isOpaque = false;

  constructor(game, entry, isRecord) {
    super(game);
    this.entry = entry;
    this.isRecord = isRecord;
    this.time = 0;
  }

  enter() {
    super.enter();
    const { nameInput, save, texts } = this.game;
    nameInput.open({
      value: save.playerName,
      label: texts.yourName,
      onSubmit: () => this.#confirm(),
      onCancel: () => this.game.scenes.pop(),
    });
  }

  exit() {
    this.game.nameInput.close();
  }

  refresh() {
    super.refresh();
    const { nameInput, view } = this.game;
    nameInput.place({ ...FIELD, ...this.atMiddle(FIELD.x, FIELD.y) }, view.cssPixelsPerUnit);
  }

  createButtons() {
    const { fonts, texts } = this.game;
    const save = { text: texts.save, onPress: () => this.#confirm() };
    return createButtonRow(fonts.text, [save], this.atMiddle(DESIGN.WIDTH / 2, BUTTON_Y));
  }

  keyDown(action) {
    if (action === 'cancel') this.game.scenes.pop();
    else super.keyDown(action);
  }

  update(dt) {
    super.update(dt);
    this.time += dt;
  }

  draw(graphics) {
    const { fonts, texts } = this.game;
    const heading = { color: COLORS.LABEL, shadow: COLORS.SAND_LIGHT, align: 'center' };
    this.drawInMiddle(graphics, () => {
      drawPanel(graphics, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
      fonts.text.draw(graphics, this.isRecord ? texts.newRecord : texts.topTen, CENTER_X, HEADING_Y, heading);
      fonts.score.draw(graphics, String(this.entry.score), CENTER_X, SCORE_Y, { align: 'center' });
      fonts.text.draw(graphics, texts.yourName, CENTER_X, PROMPT_Y, { color: COLORS.OUTLINE, align: 'center' });
      drawCell(graphics, FIELD.x, FIELD.y, FIELD.w, FIELD.h, true);
      this.#drawName(graphics);
    });
    this.drawButtons(graphics);
  }

  #drawName(graphics) {
    const { fonts, nameInput } = this.game;
    const name = nameInput.value;
    const y = FIELD.y + 4;
    fonts.text.draw(graphics, name, CENTER_X, y, { color: COLORS.OUTLINE, align: 'center' });

    const isCursorOn = Math.floor(this.time / CURSOR_BLINK_TIME) % 2 === 0;
    if (nameInput.isFocused && isCursorOn && name.length < RANKING.NAME_MAX_LENGTH) {
      const cursorX = Math.round(CENTER_X + fonts.text.measure(name) / 2) + 1;
      graphics.rect(COLORS.HIGHLIGHT, cursorX, y, 1, 5);
    }
  }

  #confirm() {
    const { nameInput, save, scenes, audio } = this.game;
    save.renameEntry(this.entry, nameInput.value);
    audio.play('medal');
    scenes.pop();
  }
}
