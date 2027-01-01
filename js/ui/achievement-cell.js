import { ACHIEVEMENT_ICONS, LOCKED_ACHIEVEMENT_ICONS } from '../data/sprites.js';
import { HitArea } from './hit-area.js';
import { drawCell } from './panel.js';

/** Casilla de un logro: su icono, en gris mientras no se consigue. */
export class AchievementCell extends HitArea {
  /** `index` es su posición en ACHIEVEMENTS. */
  constructor({ index, isUnlocked, isSelected, ...area }) {
    super(area);
    this.icon = (isUnlocked ? ACHIEVEMENT_ICONS : LOCKED_ACHIEVEMENT_ICONS)[index];
    this.isSelected = isSelected;
  }

  draw(graphics, font, { isHovered }) {
    const { icon, x, y, w, h } = this;
    drawCell(graphics, x, y, w, h, this.isSelected || isHovered);
    graphics.sprite(icon, x + (w - icon.w) / 2, y + (h - icon.h) / 2);
  }
}
