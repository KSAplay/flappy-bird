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
    const { birds, outfit } = this.game.save;
    this.bird = new Bird({ color: birds.selected, outfit, ...BIRD_POSITION });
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
    const { background } = this.game;
    background.update(dt, DIFFICULTY.START_SPEED);
    this.bird.hover(dt);
    this.bird.outfit.update(dt, background);
  }

  draw(graphics) {
    const { left, middle } = this.game.view;
    this.drawBackground(graphics, (lights) => this.bird.addLight(lights, left, middle));
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, this.game.texts.titles.home, 35);
      this.bird.draw(graphics);
    });
    this.drawOnGround(graphics, () => graphics.sprite(SPRITES.copyright, 28, 220));
    this.drawButtons(graphics);
  }
}
