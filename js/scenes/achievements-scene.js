import { ACHIEVEMENTS } from '../data/achievements.js';
import { COLORS } from '../data/colors.js';
import { SPRITES } from '../data/sprites.js';
import { AchievementCell } from '../ui/achievement-cell.js';
import { drawCoins, drawTrophies } from '../ui/hud.js';
import { drawPanel } from '../ui/panel.js';
import { drawTitle } from '../ui/title.js';
import { Scene } from './scene.js';

const TITLE_Y = 24;
const PANEL = Object.freeze({ x: 16, y: 48, w: 113, h: 164 });
/** Cuadrícula de iconos: origen, lado de cada casilla, distancia entre ellas y columnas. */
const GRID = Object.freeze({ x: 23, y: 54, size: 18, stepX: 20, stepY: 19, columns: 5 });
/** Detalle del logro elegido, debajo de la cuadrícula. */
const DETAIL = Object.freeze({ left: 24, right: 121, nameY: 172, taskY: 182, lineHeight: 8, statusY: 199 });
const COIN_GAP = 2;

/** Todos los logros: en color los conseguidos y en gris los pendientes. Al tocar uno se explica debajo. */
export class AchievementsScene extends Scene {
  constructor(game) {
    super(game);
    // Empieza en el primero que falta, que suele ser el siguiente objetivo.
    const firstPending = ACHIEVEMENTS.findIndex((achievement) => !game.achievements.isUnlocked(achievement));
    this.selected = Math.max(firstPending, 0);
  }

  createButtons() {
    const { achievements } = this.game;
    const { x, y, size, stepX, stepY, columns } = GRID;
    const cells = ACHIEVEMENTS.map((achievement, index) => {
      return new AchievementCell({
        ...this.atMiddle(x + (index % columns) * stepX, y + Math.floor(index / columns) * stepY),
        w: size,
        h: size,
        index,
        isUnlocked: achievements.isUnlocked(achievement),
        isSelected: index === this.selected,
        onPress: () => this.#select(index),
      });
    });
    return [...cells, this.createBackButton(() => this.#goBack())];
  }

  keyDown(action) {
    if (action === 'cancel') this.#goBack();
    else super.keyDown(action);
  }

  draw(graphics) {
    const { achievements, fonts, save, texts, view } = this.game;
    this.drawBackground(graphics);
    this.drawInMiddle(graphics, () => {
      drawTitle(graphics, texts.titles.achievements, TITLE_Y);
      drawPanel(graphics, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
      this.#drawDetail(graphics, ACHIEVEMENTS[this.selected]);
    });
    this.drawButtons(graphics);
    drawTrophies(graphics, fonts.score, `${achievements.unlocked.length}/${ACHIEVEMENTS.length}`, view);
    drawCoins(graphics, fonts.score, save.coins, view);
  }

  #drawDetail(graphics, achievement) {
    const { achievements, fonts: { text: font }, texts } = this.game;
    const { name, task } = texts.achievements[achievement.name];
    const isUnlocked = achievements.isUnlocked(achievement);
    const ink = { color: COLORS.OUTLINE };
    font.draw(graphics, name, DETAIL.left, DETAIL.nameY, { color: COLORS.HIGHLIGHT });
    task
      .replace('{goal}', achievement.goal)
      .split('\n')
      .forEach((line, i) => font.draw(graphics, line, DETAIL.left, DETAIL.taskY + i * DETAIL.lineHeight, ink));

    const progress = `${achievements.getProgress(achievement)}/${achievement.goal}`;
    font.draw(graphics, isUnlocked ? texts.unlocked : progress, DETAIL.left, DETAIL.statusY, {
      color: COLORS.LABEL,
      shadow: COLORS.SAND_LIGHT,
    });
    const reward = String(achievement.reward);
    font.draw(graphics, reward, DETAIL.right, DETAIL.statusY, { ...ink, align: 'right' });
    const coinX = DETAIL.right - font.measure(reward) - COIN_GAP - SPRITES.miniCoin.w;
    graphics.sprite(SPRITES.miniCoin, coinX, DETAIL.statusY);
  }

  #select(index) {
    this.selected = index;
    this.refresh();
  }

  #goBack() {
    this.game.goTo('menu');
  }
}
