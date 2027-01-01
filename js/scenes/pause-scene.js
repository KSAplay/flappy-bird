import { COLORS } from '../data/colors.js';
import { Button, chooseTextButton, createIconButton } from '../ui/button.js';
import { drawTitle } from '../ui/title.js';
import { Scene } from './scene.js';
import { SettingsScene } from './settings-scene.js';

const FIRST_BUTTON = { x: 44, y: 100 };
const BUTTON_STEP = 21;
/** Ancho de texto que obliga a usar el botón de 56 px, para que los cuatro midan igual. */
const BUTTON_TEXT_WIDTH = 48;

/** Menú de pausa, encima de la partida. `onResume` la cierra y continúa. */
export class PauseScene extends Scene {
  isOpaque = false;
  isFrozen = true;

  constructor(game, onResume) {
    super(game);
    this.onResume = onResume;
  }

  createButtons() {
    const { game, onResume } = this;
    const { texts, scenes, view } = game;
    const options = [
      { label: texts.resume, onPress: onResume },
      { label: texts.restart, onPress: () => game.goTo('play') },
      { label: texts.settings, onPress: () => scenes.push(new SettingsScene(game)) },
      { label: texts.home, onPress: () => game.goTo('menu') },
    ];
    const states = chooseTextButton(BUTTON_TEXT_WIDTH);
    return [
      ...options.map(
        (option, i) =>
          new Button({ ...option, states, ...this.atMiddle(FIRST_BUTTON.x, FIRST_BUTTON.y + BUTTON_STEP * i) }),
      ),
      createIconButton('resume', { x: 8, y: view.safeTop + 8 }, onResume),
    ];
  }

  keyDown(action) {
    if (action === 'cancel') this.onResume();
    else super.keyDown(action);
  }

  /** En pausa no avanza nada, tampoco el paisaje. */
  update() {}

  draw(graphics) {
    const { texts, view } = this.game;
    graphics.rect(COLORS.VEIL, 0, 0, view.width, view.height);
    this.drawInMiddle(graphics, () => drawTitle(graphics, texts.titles.pause, 62));
    this.drawButtons(graphics);
  }
}
