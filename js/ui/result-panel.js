import { COLORS } from '../data/colors.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { ACHIEVEMENT_ICONS, COIN_FRAMES, FLAT_TAGS, SPRITES } from '../data/sprites.js';

/** Posiciones dentro del panel. Las columnas se dan por su centro. */
const SCORE_X = 23.5;
const MEDAL_LABEL_X = 57;
const BEST_X = 90.5;
const LABEL_Y = 17;
const MEDAL_LABEL_Y = 11;
const NUMBER_Y = 26;
const NEW_TAG = { x: 56, y: 40 };
/** Monedas de la partida, debajo del panel. La moneda mide 13 px y va centrada en una celda de 16. */
const COINS_Y = 60;
const COIN_CELL_MARGIN = 1;
const COIN_SIZE = 13;
const COIN_GAP = 2;
const FRONT_COIN = COIN_FRAMES[3];
/** Logros de la partida, debajo de las monedas: distancia entre iconos y los que caben a lo ancho. */
const ACHIEVEMENTS_Y = 77;
const ACHIEVEMENT_STEP = 19;
const MAX_ACHIEVEMENTS = 6;
/** Esquina de la medalla. */
export const MEDAL_POSITION = Object.freeze({ x: 45, y: 20 });

/**
 * Panel con el resultado de una partida, con la esquina en el origen.
 * `medal` es un elemento de MEDALS, o undefined si no hay, e `isRecord` añade la etiqueta de «nuevo».
 */
export function drawResultPanel(graphics, { fonts, texts }, { score, best, medal, isRecord }) {
  const label = { color: COLORS.LABEL, shadow: COLORS.SAND_LIGHT, align: 'center' };
  graphics.sprite(SPRITES.panelScore, 0, 0);
  fonts.text.draw(graphics, texts.score, SCORE_X, LABEL_Y, label);
  fonts.text.draw(graphics, texts.medal, MEDAL_LABEL_X, MEDAL_LABEL_Y, label);
  fonts.text.draw(graphics, texts.best, BEST_X, LABEL_Y, label);
  fonts.score.draw(graphics, String(score), SCORE_X, NUMBER_Y, { align: 'center' });
  fonts.score.draw(graphics, String(best), BEST_X, NUMBER_Y, { align: 'center' });
  if (medal) graphics.sprite(SPRITES[medal.sprite], MEDAL_POSITION.x, MEDAL_POSITION.y);
  if (isRecord) drawNewTag(graphics, fonts.text, texts.new);
}

/** Monedas recogidas en la partida, centradas debajo del panel. */
export function drawEarnedCoins(graphics, font, coins) {
  const text = `+${coins}`;
  const width = COIN_SIZE + COIN_GAP + font.measure(text);
  const x = Math.round((SPRITES.panelScore.w - width) / 2);
  graphics.sprite(FRONT_COIN, x - COIN_CELL_MARGIN, COINS_Y - 1 - COIN_CELL_MARGIN);
  font.draw(graphics, text, x + COIN_SIZE + COIN_GAP, COINS_Y);
}

/** Iconos de los logros conseguidos en la partida, centrados debajo de las monedas. */
export function drawEarnedAchievements(graphics, names) {
  const shown = names.slice(-MAX_ACHIEVEMENTS);
  const width = shown.length * ACHIEVEMENT_STEP - (ACHIEVEMENT_STEP - ACHIEVEMENT_ICONS[0].w);
  const left = Math.round((SPRITES.panelScore.w - width) / 2);
  shown.forEach((name, i) => {
    const index = ACHIEVEMENTS.findIndex((achievement) => achievement.name === name);
    graphics.sprite(ACHIEVEMENT_ICONS[index], left + i * ACHIEVEMENT_STEP, ACHIEVEMENTS_Y);
  });
}

function drawNewTag(graphics, font, text) {
  const tag = FLAT_TAGS.find(({ w }) => w >= font.measure(text) + 2);
  graphics.sprite(tag, NEW_TAG.x - tag.w / 2, NEW_TAG.y);
  font.draw(graphics, text, NEW_TAG.x, NEW_TAG.y + 1, { color: COLORS.WHITE, align: 'center' });
}
