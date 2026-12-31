import { getPowerUpColor, POWER_UP_SHEET } from '../art/power-ups.js';
import { COLORS } from '../data/colors.js';
import { COIN_FRAMES } from '../data/sprites.js';

const MARGIN = 8;
const SCORE_Y = 8;
const COINS_Y = 9;
/** La moneda va centrada en una celda de 16 px, de los que ocupa 13. */
const COIN_CELL_MARGIN = 1;
const COIN_SIZE = 13;
const COIN_GAP = 2;
/** Power-ups activos, en fila debajo de la puntuación, y barra con el tiempo que le queda a cada uno. */
const POWER_UP_Y = 25;
const POWER_UP_GAP = 4;
const BAR = Object.freeze({ gap: 2, width: 19, height: 4 });
/** Fotograma en el que la moneda se ve de frente. */
const FRONT_COIN = COIN_FRAMES[3];

/** Puntuación centrada en la parte de arriba. */
export function drawScore(graphics, font, score, view) {
  font.draw(graphics, String(score), view.left + 72.5, view.safeTop + SCORE_Y, { align: 'center' });
}

/** Monedas del jugador, pegadas al borde derecho. */
export function drawCoins(graphics, font, coins, view, shake = 0) {
  const text = String(coins);
  const right = Math.floor(view.width) - MARGIN + shake;
  const top = view.safeTop + COINS_Y;
  const coinX = right - font.measure(text) - COIN_GAP - COIN_SIZE;
  graphics.sprite(FRONT_COIN, coinX - COIN_CELL_MARGIN, top - 1 - COIN_CELL_MARGIN);
  font.draw(graphics, text, right, top, { align: 'right' });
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
  const sprite = POWER_UP_SHEET.sprites[type];
  graphics.sprite(sprite, x + ((BAR.width - sprite.w) >> 1), top);
  const y = top + sprite.h + BAR.gap;
  graphics.rect(COLORS.OUTLINE, x, y, BAR.width, BAR.height);
  graphics.rect(COLORS.WHITE, x + 1, y + 1, BAR.width - 2, BAR.height - 2);
  graphics.rect(getPowerUpColor(type), x + 1, y + 1, Math.ceil((BAR.width - 2) * share), BAR.height - 2);
}
