import { DESIGN, DIFFICULTY, REPOSITORY_URL } from '../config.js';
import { openLink } from '../core/open-link.js';
import { COLORS } from '../data/colors.js';
import { DEVELOPER_TAG, SPRITES, STAR_BUTTON } from '../data/sprites.js';
import { createButtonRow, createIconButton, StarButton } from '../ui/button.js';
import { drawTitle } from '../ui/title.js';
import { Bird } from '../world/bird.js';
import { Scene } from './scene.js';
import { SettingsScene } from './settings-scene.js';

const BIRD_POSITION = { x: 72.5, y: 73 };
/** Aviso de que el modo desarrollador está activado, entre el pájaro y los botones. */
const DEVELOPER_TAG_Y = 95;
const DEVELOPER_TEXT_OFFSET_Y = 4;
/** Separación entre los enlaces a GitHub y los bordes de la pantalla. */
const CORNER_MARGIN = 8;

/** Pantalla de inicio. */
export class MenuScene extends Scene {
  showsPageInfo = true;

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
      ...this.#createLinks(),
    ];
  }

  /** Enlaces al repositorio: el logo a la izquierda y la estrella a la derecha. */
  #createLinks() {
    const { view, texts } = this.game;
    const y = view.safeTop + CORNER_MARGIN;
    const right = Math.floor(view.width) - CORNER_MARGIN;
    const openRepository = () => openLink(REPOSITORY_URL);
    return [
      createIconButton('github', { x: CORNER_MARGIN, y }, openRepository),
      // GitHub no permite dar la estrella desde un enlace: se da en la página del repositorio.
      new StarButton({ x: right - STAR_BUTTON.normal.w, y, label: texts.giveStar, onPress: openRepository }),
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
      if (this.game.settings.developer) this.#drawDeveloperTag(graphics);
    });
    this.drawOnGround(graphics, () => graphics.sprite(SPRITES.copyright, 28, 220));
    this.drawButtons(graphics);
  }

  #drawDeveloperTag(graphics) {
    const { fonts, texts } = this.game;
    const label = texts.developerMode.replace('\n', ' ');
    graphics.sprite(DEVELOPER_TAG, (DESIGN.WIDTH - DEVELOPER_TAG.w) / 2, DEVELOPER_TAG_Y);
    fonts.text.draw(graphics, label, DESIGN.WIDTH / 2, DEVELOPER_TAG_Y + DEVELOPER_TEXT_OFFSET_Y, {
      color: COLORS.WHITE,
      align: 'center',
    });
  }
}
