import { BIRD_CATALOG, PIPE_CATALOG } from '../data/shop-catalog.js';
import { BIRD_FRAMES, SPRITES } from '../data/sprites.js';
import { drawCoins } from '../ui/hud.js';
import { drawPanel } from '../ui/panel.js';
import { BirdCell, PipeCell, Tab } from '../ui/shop-widgets.js';
import { drawTitle } from '../ui/title.js';
import { Scene } from './scene.js';

const TITLE_Y = 22;
const PANEL = { x: 16, y: 62, w: 113, h: 111 };
/** Rejilla de cada sección: tamaño de casilla, distancia entre ellas y columnas. */
const GRID_ORIGIN = { x: 22, y: 68 };
const BIRD_GRID = { w: 32, h: 30, stepX: 34, stepY: 33, columns: 3 };
const PIPE_GRID = { w: 49, h: 46, stepX: 51, stepY: 49, columns: 2 };
const TAB_Y = 47;

/** Tiempo y amplitud con que tiemblan las monedas cuando no alcanzan. */
const SHAKE_TIME = 0.35;
const SHAKE_AMPLITUDE = 2;

/** Tienda con dos secciones: pájaros y tuberías. */
export class ShopScene extends Scene {
  constructor(game) {
    super(game);
    this.section = 'birds';
    this.shakeTime = 0;
  }

  createButtons() {
    return [...this.#createCells(), ...this.#createTabs(), this.createBackButton(() => this.#goBack())];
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
    });
    this.drawButtons(graphics);
    drawCoins(graphics, fonts.score, save.coins, view, this.#getShake());
  }

  #createTabs() {
    const createTab = (section, x, icon, iconOffset) =>
      new Tab({
        ...this.atMiddle(x, TAB_Y),
        isActive: this.section === section,
        icon,
        iconOffset,
        onPress: () => {
          this.section = section;
          this.refresh();
        },
      });
    return [
      createTab('birds', 22, BIRD_FRAMES[this.game.save.birds.selected][1], { x: 4, y: 2 }),
      createTab('pipes', 50, SPRITES.miniPipe, { x: 7, y: 3 }),
    ];
  }

  #createCells() {
    const isBirds = this.section === 'birds';
    const catalog = isBirds ? BIRD_CATALOG : PIPE_CATALOG;
    const collection = this.game.save[this.section];
    const grid = isBirds ? BIRD_GRID : PIPE_GRID;
    const Cell = isBirds ? BirdCell : PipeCell;

    return catalog.map(({ price }, index) => {
      const column = index % grid.columns;
      const row = Math.floor(index / grid.columns);
      return new Cell({
        ...this.atMiddle(GRID_ORIGIN.x + column * grid.stepX, GRID_ORIGIN.y + row * grid.stepY),
        w: grid.w,
        h: grid.h,
        index,
        price,
        status: getStatus(collection, index),
        texts: this.game.texts,
        onPress: () => this.#choose(collection, index, price),
      });
    });
  }

  /** Selecciona un artículo propio o intenta comprarlo. */
  #choose(collection, index, price) {
    const { audio, save } = this.game;
    if (collection.owned.includes(index)) {
      save.select(collection, index);
      audio.play('button');
    } else if (save.buy(collection, index, price)) {
      audio.play('buy');
    } else {
      audio.play('denied');
      this.shakeTime = SHAKE_TIME;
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

function getStatus(collection, index) {
  if (collection.selected === index) return 'selected';
  return collection.owned.includes(index) ? 'owned' : 'locked';
}
