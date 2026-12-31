import { SPRITES } from '../data/sprites.js';
import { COLORS } from '../data/colors.js';

/** Ancho de los bordes del panel que no se estiran. */
const EDGE = 5;
const BOTTOM_EDGE = 6;

/**
 * Dibuja un panel de cualquier tamaño con los bordes del panel de puntuación:
 * las esquinas quedan intactas y los lados, que son lisos, se estiran.
 */
export function drawPanel(graphics, x, y, width, height) {
  const { panelScore: source } = SPRITES;
  const columns = [
    { from: 0, size: EDGE, to: 0, stretched: EDGE },
    { from: EDGE, size: 1, to: EDGE, stretched: width - EDGE * 2 },
    { from: source.w - EDGE, size: EDGE, to: width - EDGE, stretched: EDGE },
  ];
  const rows = [
    { from: 0, size: EDGE, to: 0, stretched: EDGE },
    { from: EDGE, size: 1, to: EDGE, stretched: height - EDGE - BOTTOM_EDGE },
    { from: source.h - BOTTOM_EDGE, size: BOTTOM_EDGE, to: height - BOTTOM_EDGE, stretched: BOTTOM_EDGE },
  ];

  for (const row of rows) {
    for (const column of columns) {
      const part = { sheet: source.sheet, x: source.x + column.from, y: source.y + row.from, w: column.size, h: row.size };
      graphics.sprite(part, x + column.to, y + row.to, column.stretched, row.stretched);
    }
  }
}

/** Casilla hundida, como las de la tienda. Con `selected` lleva borde. */
export function drawCell(graphics, x, y, width, height, selected = false) {
  graphics.rect(selected ? COLORS.LABEL : COLORS.SAND_DARK, x, y, width, height);
  if (selected) graphics.rect(COLORS.SAND_DARK, x + 1, y + 1, width - 2, height - 2);
}
