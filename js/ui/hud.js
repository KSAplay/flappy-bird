import { COLORS, POWER_UP_COLORS } from '../data/colors.js';
import { COIN_FRAMES, POWER_UP_SPRITES, SPRITES } from '../data/sprites.js';

const MARGIN = 8;
const SCORE_Y = 7;
/** Espacio mínimo entre la puntuación y las monedas. */
const SCORE_GAP = 3;
const COINS_Y = 9;
/** La moneda va centrada en una celda de 16 px, de los que ocupa 13. */
const COIN_CELL_MARGIN = 1;
const COIN_SIZE = 13;
const COIN_GAP = 2;
/** Power-ups activos, en fila debajo de la puntuación, y barra con el tiempo que le queda a cada uno. */
const POWER_UP_Y = 28;
const POWER_UP_GAP = 4;
const BAR = Object.freeze({ gap: 2, width: 19, height: 4 });
/** Fotograma en el que la moneda se ve de frente. */
const FRONT_COIN = COIN_FRAMES[3];

/** Puntuación centrada en la parte de arriba. Si no cabe antes de `rightLimit`, se aparta a la izquierda. */
export function drawScore(graphics, font, score, view, rightLimit = Infinity) {
  const text = String(score);
  const halfWidth = font.measure(text) / 2;
  const centerX = Math.min(view.left + 72.5, rightLimit - SCORE_GAP - halfWidth);
  font.draw(graphics, text, centerX, view.safeTop + SCORE_Y, { align: 'center' });
}

/** Monedas del jugador, pegadas al borde derecho. Devuelve dónde empiezan. */
export function drawCoins(graphics, font, coins, view, shake = 0) {
  const text = String(coins);
  const right = Math.floor(view.width) - MARGIN + shake;
  const top = view.safeTop + COINS_Y;
  const coinX = right - font.measure(text) - COIN_GAP - COIN_SIZE;
  graphics.sprite(FRONT_COIN, coinX - COIN_CELL_MARGIN, top - 1 - COIN_CELL_MARGIN);
  font.draw(graphics, text, right, top, { align: 'right' });
  return coinX;
}

/** Logros conseguidos, pegados al borde izquierdo y a la altura de las monedas. */
export function drawTrophies(graphics, font, text, view) {
  const { trophy } = SPRITES;
  const top = view.safeTop + COINS_Y;
  graphics.sprite(trophy, MARGIN, top - 1);
  font.draw(graphics, text, MARGIN + trophy.w + COIN_GAP, top);
}

/** Power-ups que lleva el pájaro, en el orden en que los recogió. */
export function drawPowerUps(graphics, powerUps, view) {
  const step = BAR.width + POWER_UP_GAP;
  let x = view.left + 72 - ((powerUps.timeLeft.size * step - POWER_UP_GAP) >> 1);
  for (const type of powerUps.active) {
    if (!powerUps.isBlinkedOff(type)) drawPowerUp(graphics, type, powerUps.getShare(type), x, view.safeTop + POWER_UP_Y);
    x += step;
  }
}

function drawPowerUp(graphics, type, share, x, top) {
  const sprite = POWER_UP_SPRITES[type];
  graphics.sprite(sprite, x + ((BAR.width - sprite.w) >> 1), top);
  const y = top + sprite.h + BAR.gap;
  graphics.rect(COLORS.OUTLINE, x, y, BAR.width, BAR.height);
  graphics.rect(COLORS.WHITE, x + 1, y + 1, BAR.width - 2, BAR.height - 2);
  graphics.rect(POWER_UP_COLORS[type], x + 1, y + 1, Math.ceil((BAR.width - 2) * share), BAR.height - 2);
}
