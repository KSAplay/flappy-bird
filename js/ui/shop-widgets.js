import { PIPES } from '../config.js';
import { BIRD_FRAMES, PIPE_SPRITES, SPRITES } from '../data/sprites.js';
import { COLORS } from '../data/colors.js';
import { HitArea } from './hit-area.js';
import { drawCell } from './panel.js';
import { drawSample } from './shop-samples.js';

const COIN_GAP = 2;
/** Distancias dentro de las casillas. */
const BIRD_OFFSET_Y = 5;
const BIRD_LABEL_OFFSET_Y = 21;
const PIPE_LABEL_OFFSET_Y = 5;
const PIPE_OFFSET_Y = 15;
/** En las de decoración, la muestra ocupa todo menos el borde y la fila del texto. */
const SAMPLE_MARGIN = 1;
const DECOR_LABEL_HEIGHT = 7;
/** Filas de la flecha de cambiar de categoría. */
const ARROW_ROWS = 7;

/** Pestaña del panel de la tienda, con su icono centrado. */
export class Tab extends HitArea {
  constructor({ x, y, isActive, icon, onPress }) {
    const sprite = isActive ? SPRITES.tabActive : SPRITES.tabInactive;
    super({ x, y, w: sprite.w, h: sprite.h, onPress });
    this.sprite = sprite;
    this.icon = icon;
  }

  draw(graphics, font, { isHovered }) {
    const { icon } = this;
    graphics.sprite(this.sprite, this.x, this.y);
    // El icono se levanta un píxel para indicar que se puede pulsar.
    const lift = isHovered ? 1 : 0;
    const x = this.x + Math.floor((this.w - icon.w) / 2);
    graphics.sprite(icon, x, this.y + Math.ceil((this.h - icon.h) / 2) - lift);
  }
}

/** Flecha para cambiar de categoría. `direction` es -1 hacia la izquierda y 1 hacia la derecha. */
export class ArrowButton extends HitArea {
  constructor({ direction, ...area }) {
    super(area);
    this.direction = direction;
  }

  draw(graphics, font, { isHovered, isPressed }) {
    const color = isHovered || isPressed ? COLORS.HIGHLIGHT : COLORS.OUTLINE;
    const middle = ARROW_ROWS >> 1;
    const top = this.y + Math.floor((this.h - ARROW_ROWS) / 2);
    const left = this.x + Math.floor((this.w - middle - 1) / 2);
    for (let row = 0; row < ARROW_ROWS; row++) {
      const width = middle + 1 - Math.abs(row - middle);
      graphics.rect(color, this.direction > 0 ? left : left + middle + 1 - width, top + row, width, 1);
    }
  }
}

/**
 * Casilla de un artículo. `status` es 'selected', 'removable' (puesto y se puede quitar), 'owned'
 * o 'locked'; según cuál sea, muestra un texto o el precio.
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
    const isWorn = this.status === 'selected' || this.status === 'removable';
    drawCell(graphics, this.x, this.y, this.w, this.h, isWorn || isHovered);
  }

  drawLabel(graphics, font, offsetY) {
    const centerX = this.x + this.w / 2;
    const y = this.y + offsetY;
    const style = { color: COLORS.OUTLINE };
    if (this.status !== 'locked') {
      font.draw(graphics, this.texts.shopStatus[this.status], centerX, y, { ...style, align: 'center' });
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

/** Casilla de las decoraciones del pájaro y del fondo. */
export class DecorCell extends ShopCell {
  constructor({ collection, birdColor, ...options }) {
    super(options);
    this.collection = collection;
    this.birdColor = birdColor;
    this.sampleArea = {
      x: this.x + SAMPLE_MARGIN,
      y: this.y + SAMPLE_MARGIN,
      w: this.w - SAMPLE_MARGIN * 2,
      h: this.h - SAMPLE_MARGIN - DECOR_LABEL_HEIGHT,
    };
  }

  draw(graphics, font, { isHovered }) {
    this.drawFrame(graphics, isHovered);
    drawSample(graphics, this.collection, this.index, this.sampleArea, this.birdColor);
    this.drawLabel(graphics, font, this.h - DECOR_LABEL_HEIGHT);
  }
}
