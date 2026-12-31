import { DESIGN, GAME_URL } from '../config.js';
import { Graphics } from '../core/graphics.js';
import { COLORS } from '../data/colors.js';
import { drawPanel } from './panel.js';
import { drawResultPanel } from './result-panel.js';
import { drawTitle } from './title.js';

/** Píxeles de la imagen por cada píxel lógico: 864×1536, vertical como la pantalla de un móvil. */
const SCALE = 6;
const TITLE_Y = 24;
const RESULT = { x: 16, y: 60 };
/** Cartel de abajo, con el reto y la dirección del juego en dos líneas para que quepa. */
const SIGN = { x: 8, y: 210, w: 128, h: 41 };
const CHALLENGE_Y = 217;
const ADDRESS_Y = 228;
const LINE_HEIGHT = 9;

/**
 * Imagen vertical de una partida terminada para compartirla, sea cual sea la pantalla del jugador.
 *
 * `result` es lo que pide drawResultPanel y `drawWorld(graphics)` dibuja la partida como en la
 * pantalla: de ahí se queda solo la columna de 144×256 del diseño, donde está el pájaro.
 */
export function createScoreCard({ graphics: { images }, fonts, texts, view }, result, drawWorld) {
  const canvas = document.createElement('canvas');
  canvas.width = DESIGN.WIDTH * SCALE;
  canvas.height = DESIGN.HEIGHT * SCALE;
  const graphics = new Graphics(canvas.getContext('2d', { alpha: false }), images);
  graphics.begin({ scale: SCALE });

  graphics.translated(-view.left, -view.top, () => drawWorld(graphics));
  drawTitle(graphics, texts.titles.home, TITLE_Y);
  graphics.translated(RESULT.x, RESULT.y, () => drawResultPanel(graphics, { fonts, texts }, result));
  drawSign(graphics, fonts.text, texts.challenge);
  return canvas;
}

function drawSign(graphics, font, challenge) {
  const centerX = DESIGN.WIDTH / 2;
  const { host, pathname } = new URL(GAME_URL);
  drawPanel(graphics, SIGN.x, SIGN.y, SIGN.w, SIGN.h);
  font.draw(graphics, challenge, centerX, CHALLENGE_Y, { color: COLORS.HIGHLIGHT, align: 'center' });
  font.draw(graphics, host, centerX, ADDRESS_Y, { color: COLORS.OUTLINE, align: 'center' });
  font.draw(graphics, pathname, centerX, ADDRESS_Y + LINE_HEIGHT, { color: COLORS.OUTLINE, align: 'center' });
}
