import { ACCESSORY_SHEET } from '../art/accessories.js';
import { SCENERY_SHEET } from '../art/scenery.js';
import { COLORS } from '../data/colors.js';
import { CATALOG, SHOP_TABS } from '../data/shop-catalog.js';
import { BIRD_FRAMES, SPRITES } from '../data/sprites.js';
import { drawCoins } from '../ui/hud.js';
import { drawPanel } from '../ui/panel.js';
import { ArrowButton, BirdCell, DecorCell, PipeCell, Tab } from '../ui/shop-widgets.js';
import { drawTitle } from '../ui/title.js';
import { Scene } from './scene.js';

const TITLE_Y = 22;
const PANEL = { x: 16, y: 62, w: 113, h: 111 };
const TABS = { x: 22, y: 47, step: 26 };

/** Rejilla de cada colección: origen, tamaño de casilla, distancia entre ellas y columnas. */
const GRIDS = Object.freeze({
  birds: { Cell: BirdCell, x: 22, y: 68, w: 32, h: 30, stepX: 34, stepY: 33, columns: 3 },
  pipes: { Cell: PipeCell, x: 22, y: 68, w: 49, h: 46, stepX: 51, stepY: 49, columns: 2 },
});
const DECOR_GRID = Object.freeze({ Cell: DecorCell, x: 22, y: 78, w: 32, h: 43, stepX: 34, stepY: 45, columns: 3 });

/** Cabecera con el nombre de la categoría y una flecha a cada lado. */
const HEADER = Object.freeze({ textY: 69, arrowY: 67, arrowWidth: 16, arrowHeight: 9 });

/** Tiempo y amplitud con que tiemblan las monedas cuando no alcanzan. */
const SHAKE_TIME = 0.35;
const SHAKE_AMPLITUDE = 2;

/** Tienda. Las pestañas con varias colecciones las enseñan de una en una, con flechas para cambiar. */
export class ShopScene extends Scene {
  constructor(game) {
    super(game);
    this.tab = SHOP_TABS[0];
    /** Colección abierta en cada pestaña. */
    this.pages = Object.fromEntries(SHOP_TABS.map(({ name }) => [name, 0]));
    this.shakeTime = 0;
  }

  /** Colección que se está viendo. */
  get collection() {
    return this.tab.collections[this.pages[this.tab.name]];
  }

  createButtons() {
    return [
      ...this.#createCells(),
      ...this.#createArrows(),
      ...this.#createTabs(),
      this.createBackButton(() => this.#goBack()),
    ];
  }

  keyDown(action) {
    if (action === 'cancel') this.#goBack();
    else super.keyDown(action);
  }

  update(dt) {
    super.update(dt);
    this.shakeTime = Math.max(0, this.shakeTime - dt);
  }

  draw(graphics) {
    const { fonts, save, texts, view } = this.game;
    this.drawBackground(graphics);
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, texts.titles.shop, TITLE_Y);
      drawPanel(graphics, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
      if (this.#hasPages()) {
        const name = texts.collections[this.collection];
        fonts.text.draw(graphics, name, PANEL.x + PANEL.w / 2, HEADER.textY, { color: COLORS.OUTLINE, align: 'center' });
      }
    });
    this.drawButtons(graphics);
    drawCoins(graphics, fonts.score, save.coins, view, this.#getShake());
  }

  #hasPages() {
    return this.tab.collections.length > 1;
  }

  #createTabs() {
    const icons = {
      birds: BIRD_FRAMES[this.game.save.birds.selected][1],
      pipes: SPRITES.miniPipe,
      outfit: ACCESSORY_SHEET.sprites.topHat,
      decor: SCENERY_SHEET.sprites.tree,
    };
    return SHOP_TABS.map((tab, i) => {
      return new Tab({
        ...this.atMiddle(TABS.x + i * TABS.step, TABS.y),
        isActive: tab === this.tab,
        icon: icons[tab.name],
        onPress: () => {
          this.tab = tab;
          this.refresh();
        },
      });
    });
  }

  #createArrows() {
    if (!this.#hasPages()) return [];
    const { arrowY, arrowWidth: w, arrowHeight: h } = HEADER;
    const createArrow = (direction, x) =>
      new ArrowButton({ ...this.atMiddle(x, arrowY), w, h, direction, onPress: () => this.#turnPage(direction) });
    const grid = DECOR_GRID;
    const right = grid.x + grid.stepX * (grid.columns - 1) + grid.w;
    return [createArrow(-1, grid.x), createArrow(1, right - w)];
  }

  #turnPage(direction) {
    const { name, collections } = this.tab;
    this.pages[name] = (this.pages[name] + direction + collections.length) % collections.length;
    this.refresh();
  }

  #createCells() {
    const { collection } = this;
    const { save, texts } = this.game;
    const { Cell, x, y, w, h, stepX, stepY, columns } = GRIDS[collection] ?? DECOR_GRID;

    return CATALOG[collection].items.map(({ price }, index) => {
      return new Cell({
        ...this.atMiddle(x + (index % columns) * stepX, y + Math.floor(index / columns) * stepY),
        w,
        h,
        collection,
        index,
        price,
        status: this.#getStatus(index),
        texts,
        birdColor: save.birds.selected,
        onPress: () => this.#choose(index),
      });
    });
  }

  #getStatus(index) {
    const { collection } = this;
    const { save } = this.game;
    if (save.isSelected(collection, index)) return CATALOG[collection].mode === 'one' ? 'selected' : 'removable';
    return save[collection].owned.includes(index) ? 'owned' : 'locked';
  }

  /** Pone o quita un artículo propio, o intenta comprarlo. */
  #choose(index) {
    const { collection } = this;
    const { audio, background, save } = this.game;
    if (save[collection].owned.includes(index)) {
      save.toggle(collection, index);
      audio.play('button');
    } else if (save.buy(collection, index)) {
      audio.play('buy');
    } else {
      audio.play('denied');
      this.shakeTime = SHAKE_TIME;
      return;
    }
    if (this.tab.name === 'decor') {
      const isNewExtra = collection === 'extras' && save.isSelected(collection, index);
      background.setDecor(save.decor, isNewExtra ? CATALOG.extras.items[index].name : null);
    }
    this.refresh();
  }

  #getShake() {
    if (this.shakeTime === 0) return 0;
    return Math.round(Math.sin(this.shakeTime * 60) * SHAKE_AMPLITUDE);
  }

  #goBack() {
    this.game.goTo('menu');
  }
}
