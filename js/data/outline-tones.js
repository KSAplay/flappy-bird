/**
 * Bordes en el paisaje. En las hojas originales todos comparten el mismo contorno oscuro;
 * durante la partida cada sprite lo cambia por uno derivado de su propio color y de la hora.
 */

/** Contornos de las hojas originales. */
export const SOURCE_OUTLINES = Object.freeze(['#543847', '#543846', '#291a21']);

/** Un tono por color de pájaro, en el orden de BIRD_FRAMES. Vale también para las tintas. */
export const BIRD_OUTLINE_TONES = Object.freeze([
  '#ee881b',
  '#1550b6',
  '#bd3527',
  '#137f41',
  '#5c58af',
  '#ac238a',
  '#dc5073',
  '#292929',
  '#8f93a8',
]);

/** Un tono por color de tubería, en el orden de PIPE_SPRITES. */
export const PIPE_OUTLINE_TONES = Object.freeze(['#558022', '#812325', '#c25a0e', '#0f6fbd']);

export const GROUND_OUTLINE_TONES = Object.freeze(['#558022']);
