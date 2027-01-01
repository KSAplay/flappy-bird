import { ACCESSORY_SPRITES } from '../data/accessories.js';
import { COLORS } from '../data/colors.js';
import { SCENERY_SPRITES } from '../data/scenery.js';
import { CATALOG, SHOP_TABS } from '../data/shop-catalog.js';
import { BIRD_FRAMES, SPRITES } from '../data/sprites.js';
import { drawCoins } from '../ui/hud.js';
import { drawPanel } from '../ui/panel.js';
import { ArrowButton, BirdCell, DecorCell, PipeCell, Tab } from '../ui/shop-widgets.js';
import { drawTitle } from '../ui/title.js';
import { Bird } from '../world/bird.js';
import { Scene } from './scene.js';

const TITLE_Y = 20;
/** Centro del pájaro que enseña lo que lleva puesto. */
const PREVIEW = { x: 72.5, y: 61 };
const TABS = { x: 22, y: 76, step: 26 };
const PANEL = { x: 16, y: 91, w: 113, h: 111 };

/** Rejilla de cada colección: origen, tamaño de casilla, distancia entre ellas y columnas. */
const GRIDS = Object.freeze({
  birds: { Cell: BirdCell, x: 22, y: 97, w: 32, h: 30, stepX: 34, stepY: 33, columns: 3 },
  pipes: { Cell: PipeCell, x: 22, y: 97, w: 49, h: 46, stepX: 51, stepY: 49, columns: 2 },
});
const DECOR_GRID = Object.freeze({ Cell: DecorCell, x: 22, y: 97, w: 32, h: 43, stepX: 34, stepY: 45, columns: 3 });

/** Selector de colección, debajo de la rejilla: su nombre y una flecha a cada lado. */
const SELECTOR = Object.freeze({ textY: 190, arrowY: 188, arrowWidth: 16, arrowHeight: 9 });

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
    const { birds, outfit } = game.save;
    this.preview = new Bird({ color: birds.selected, outfit, isShowcase: true, ...PREVIEW });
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
    this.preview.hover(dt);
    this.preview.outfit.update(dt, this.game.background);
  }

  draw(graphics) {
    const { fonts, save, texts, view } = this.game;
    this.drawBackground(graphics, (lights) => this.preview.addLight(lights, view.left, view.middle));
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, texts.titles.shop, TITLE_Y);
      this.preview.draw(graphics);
      drawPanel(graphics, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
      if (!this.#hasPages()) return;
      const style = { color: COLORS.OUTLINE, align: 'center' };
      fonts.text.draw(graphics, texts.collections[this.collection], PANEL.x + PANEL.w / 2, SELECTOR.textY, style);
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
      outfit: ACCESSORY_SPRITES.topHat,
      decor: SCENERY_SPRITES.tree,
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
    const { arrowY, arrowWidth: w, arrowHeight: h } = SELECTOR;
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
    const { achievements, audio, background, save } = this.game;
    if (save[collection].owned.includes(index)) {
      save.toggle(collection, index);
      audio.play('button');
    } else if (save.buy(collection, index)) {
      audio.play('buy');
      achievements.record({ purchases: save.purchaseCount });
    } else {
      audio.play('denied');
      this.shakeTime = SHAKE_TIME;
      return;
    }
    if (this.tab.name === 'decor') {
      const isNewExtra = collection === 'extras' && save.isSelected(collection, index);
      background.setDecor(save.decor, isNewExtra ? CATALOG.extras.items[index].name : null);
    }
    this.preview.color = save.birds.selected;
    this.preview.outfit.wear(save.outfit);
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
