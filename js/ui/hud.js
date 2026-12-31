import { COIN_FRAMES } from '../data/sprites.js';

const MARGIN = 8;
const SCORE_Y = 8;
const COINS_Y = 9;
/** La moneda va centrada en una celda de 16 px, de los que ocupa 13. */
const COIN_CELL_MARGIN = 1;
const COIN_SIZE = 13;
const COIN_GAP = 2;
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
