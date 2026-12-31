import { PIPES } from '../config.js';
import { BIRD_FRAMES, PIPE_SPRITES, SPRITES } from '../data/sprites.js';
import { COLORS } from '../data/colors.js';
import { HitArea } from './hit-area.js';
import { drawCell } from './panel.js';

const COIN_GAP = 2;
/** Distancias dentro de las casillas. */
const BIRD_OFFSET_Y = 5;
const BIRD_LABEL_OFFSET_Y = 21;
const PIPE_LABEL_OFFSET_Y = 5;
const PIPE_OFFSET_Y = 15;

/** Pestaña del panel de la tienda. */
export class Tab extends HitArea {
  constructor({ x, y, isActive, icon, iconOffset, onPress }) {
    const sprite = isActive ? SPRITES.tabActive : SPRITES.tabInactive;
    super({ x, y, w: sprite.w, h: sprite.h, onPress });
    this.sprite = sprite;
    this.icon = icon;
    this.iconOffset = iconOffset;
  }

  draw(graphics, font, { isHovered }) {
    graphics.sprite(this.sprite, this.x, this.y);
    // El icono se levanta un píxel para indicar que se puede pulsar.
    const lift = isHovered ? 1 : 0;
    graphics.sprite(this.icon, this.x + this.iconOffset.x, this.y + this.iconOffset.y - lift);
  }
}

/**
 * Casilla de un artículo. `status` es 'selected', 'owned' o 'locked';
 * según cuál sea, muestra un texto o el precio.
 */
class ShopCell extends HitArea {
  constructor({ index, status, price, texts, ...area }) {
    super({ ...area, sound: null });
    this.index = index;
    this.status = status;
    this.price = price;
    this.texts = texts;
  }

  drawFrame(graphics, isHovered) {
    drawCell(graphics, this.x, this.y, this.w, this.h, this.status === 'selected' || isHovered);
  }

  drawLabel(graphics, font, offsetY) {
    const centerX = this.x + this.w / 2;
    const y = this.y + offsetY;
    const style = { color: COLORS.OUTLINE };
    if (this.status !== 'locked') {
      const text = this.status === 'selected' ? this.texts.inUse : this.texts.select;
      font.draw(graphics, text, centerX, y, { ...style, align: 'center' });
      return;
    }
    const price = String(this.price);
    const { miniCoin } = SPRITES;
    const width = miniCoin.w + COIN_GAP + font.measure(price);
    const x = Math.round(centerX - width / 2);
    graphics.sprite(miniCoin, x, y);
    font.draw(graphics, price, x + miniCoin.w + COIN_GAP, y, style);
  }
}

export class BirdCell extends ShopCell {
  draw(graphics, font, { isHovered }) {
    this.drawFrame(graphics, isHovered);
    const sprite = BIRD_FRAMES[this.index][1];
    graphics.sprite(sprite, this.x + Math.floor((this.w - sprite.w) / 2), this.y + BIRD_OFFSET_Y);
    this.drawLabel(graphics, font, BIRD_LABEL_OFFSET_Y);
  }
}

export class PipeCell extends ShopCell {
  draw(graphics, font, { isHovered }) {
    this.drawFrame(graphics, isHovered);
    this.drawLabel(graphics, font, PIPE_LABEL_OFFSET_Y);

    const { capUp, body } = PIPE_SPRITES[this.index];
    const x = this.x + Math.floor((this.w - PIPES.WIDTH) / 2) + 1;
    const y = this.y + PIPE_OFFSET_Y;
    graphics.sprite(capUp, x, y);
    graphics.sprite(body, x, y + capUp.h, body.w, this.h - PIPE_OFFSET_Y - capUp.h);
  }
}
