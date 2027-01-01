import { DESIGN, DIFFICULTY, ENGLISH_GUIDE_URL, REPOSITORY_URL } from '../config.js';
import { openLink } from '../core/open-link.js';
import { COLORS } from '../data/colors.js';
import { DEVELOPER_TAG, ICON_BUTTONS, SPRITES } from '../data/sprites.js';
import { createButtonRow, createIconButton } from '../ui/button.js';
import { drawTitle } from '../ui/title.js';
import { Bird } from '../world/bird.js';
import { Scene } from './scene.js';
import { SettingsScene } from './settings-scene.js';

/** El título, el pájaro y las dos filas de botones quedan separados 20 px entre sí. */
const TITLE_Y = 31;
const BIRD_POSITION = { x: 72.5, y: 79 };
/** Aviso de que el modo desarrollador está activado, entre el pájaro y los botones. */
const DEVELOPER_TAG_Y = 89;
const DEVELOPER_TEXT_OFFSET_Y = 4;
/**
 * «Jugar» es el principal: el más grande, verde y separado de los demás. La tienda va en medio y es
 * más ancha porque es donde más se entra. Cada botón lleva el nombre de la pantalla que abre.
 */
const SCENE_ROWS = Object.freeze([
  { y: 105, scenes: ['play'] },
  { y: 153, scenes: ['ranking', 'shop', 'achievements'] },
]);
const SCENE_BUTTON_GAP = 6;
/** Enlaces a GitHub: separación con «Ajustes» y lo que bajan de más, para quedar centrados con él. */
const LINK_GAP = 6;
const LINK_DROP = 2;

/** Pantalla de inicio. */
export class MenuScene extends Scene {
  enter() {
    super.enter();
    this.game.audio.playMenuMusic();
    const { birds, outfit } = this.game.save;
    this.bird = new Bird({ color: birds.selected, outfit, ...BIRD_POSITION });
  }

  createButtons() {
    const { game } = this;
    const [settings] = createButtonRow(
      game.fonts.text,
      [{ text: game.texts.settings, onPress: () => game.scenes.push(new SettingsScene(game)) }],
      this.atGround(DESIGN.WIDTH / 2, 233),
    );
    const [github, star] = this.#createLinks(settings);
    return [
      ...SCENE_ROWS.flatMap((row) => this.#createSceneRow(row)),
      github,
      settings,
      star,
      createIconButton('help', { x: 8, y: game.view.safeTop + 8 }, () => this.#openHelp()),
    ];
  }

  /** Fila centrada de botones que llevan a otras pantallas. */
  #createSceneRow({ y, scenes }) {
    const width = scenes.reduce((total, name) => total + ICON_BUTTONS[name].normal.w + SCENE_BUTTON_GAP, -SCENE_BUTTON_GAP);
    let x = (DESIGN.WIDTH - width) / 2;
    return scenes.map((name) => {
      const button = createIconButton(name, this.atMiddle(x, y), () => this.game.goTo(name));
      x += button.w + SCENE_BUTTON_GAP;
      return button;
    });
  }

  #openHelp() {
    const { pageInfo, settings } = this.game;
    if (settings.language === 'es') pageInfo.open();
    else openLink(ENGLISH_GUIDE_URL);
  }

  /** Enlaces al repositorio, a los lados de «Ajustes»: el logo a la izquierda y la estrella a la derecha. */
  #createLinks(settings) {
    const { w, h } = ICON_BUTTONS.github.hover;
    const y = settings.y + settings.h + LINK_DROP - h;
    const openRepository = () => openLink(REPOSITORY_URL);
    return [
      createIconButton('github', { x: settings.x - LINK_GAP - w, y }, openRepository),
      // GitHub no permite dar la estrella desde un enlace: se da en la página del repositorio.
      createIconButton('star', { x: settings.x + settings.w + LINK_GAP, y }, openRepository),
    ];
  }

  update(dt) {
    const { background } = this.game;
    background.update(dt, DIFFICULTY.START_SPEED);
    this.bird.hover(dt);
    this.bird.outfit.update(dt, background);
  }

  draw(graphics) {
    this.drawBackground(graphics);
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, this.game.texts.titles.home, TITLE_Y);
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
