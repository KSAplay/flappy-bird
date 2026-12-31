import { COLORS } from '../data/colors.js';
import { FLAT_TAGS, SPRITES } from '../data/sprites.js';

/** Posiciones dentro del panel. Las columnas se dan por su centro. */
const SCORE_X = 23.5;
const MEDAL_LABEL_X = 57;
const BEST_X = 90.5;
const LABEL_Y = 17;
const MEDAL_LABEL_Y = 11;
const NUMBER_Y = 26;
const NEW_TAG = { x: 56, y: 40 };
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

function drawNewTag(graphics, font, text) {
  const tag = FLAT_TAGS.find(({ w }) => w >= font.measure(text) + 2);
  graphics.sprite(tag, NEW_TAG.x - tag.w / 2, NEW_TAG.y);
  font.draw(graphics, text, NEW_TAG.x, NEW_TAG.y + 1, { color: COLORS.WHITE, align: 'center' });
}
