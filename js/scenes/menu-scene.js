import { DESIGN, DIFFICULTY } from '../config.js';
import { SPRITES } from '../data/sprites.js';
import { createButtonRow, createIconButton } from '../ui/button.js';
import { drawTitle } from '../ui/title.js';
import { Bird } from '../world/bird.js';
import { Scene } from './scene.js';
import { SettingsScene } from './settings-scene.js';

const BIRD_POSITION = { x: 72.5, y: 73 };

/** Pantalla de inicio. */
export class MenuScene extends Scene {
  enter() {
    super.enter();
    this.game.audio.playGameMusic();
    this.bird = new Bird(this.game.save.birds.selected, BIRD_POSITION.x, BIRD_POSITION.y);
  }

  createButtons() {
    const { game } = this;
    return [
      createIconButton('play', this.atMiddle(23, 115), () => game.goTo('play')),
      createIconButton('ranking', this.atMiddle(77, 115), () => game.goTo('ranking')),
      createIconButton('shop', this.atMiddle(39, 148), () => game.goTo('shop')),
      ...createButtonRow(
        game.fonts.text,
        [{ text: game.texts.settings, onPress: () => game.scenes.push(new SettingsScene(game)) }],
        this.atGround(DESIGN.WIDTH / 2, 233),
      ),
    ];
  }

  update(dt) {
    this.game.background.update(dt, DIFFICULTY.START_SPEED);
    this.bird.hover(dt);
  }

  draw(graphics) {
    this.drawBackground(graphics);
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, this.game.texts.titles.home, 35);
      this.bird.draw(graphics);
    });
    this.drawOnGround(graphics, () => graphics.sprite(SPRITES.copyright, 28, 220));
    this.drawButtons(graphics);
  }
}
