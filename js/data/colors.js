/** Colores de la interfaz, tomados del diseño. */
export const COLORS = Object.freeze({
  SAND: '#e5df9a',
  SAND_LIGHT: '#f4eea4',
  SAND_DARK: '#d2ce8e',
  LABEL: '#d7a84c',
  OUTLINE: '#543847',
  HIGHLIGHT: '#e86100',
  BUTTON_SHADOW: '#bf4e01',
  BUTTON_OUTLINE: '#553000',
  WHITE: '#ffffff',
  VEIL: 'rgba(8, 0, 8, 0.5)',
});

/** Luz, tono principal y sombra de cada tubería, en el orden de PIPE_SPRITES. */
export const PIPE_COLORS = Object.freeze([
  ['#9ce659', '#73bf2e', '#558022'],
  ['#e65962', '#bf2e35', '#812325'],
  ['#ffc825', '#ffa214', '#ed7614'],
  ['#25ddff', '#14b2ff', '#1491ed'],
]);

/** Color de cada power-up, para su barra de tiempo y su efecto alrededor del pájaro. */
export const POWER_UP_COLORS = Object.freeze({
  shield: '#4aa8ff',
  giant: '#58c24a',
  glide: '#ff8fb3',
  magnet: '#ffc93a',
  turbo: '#ff7a2e',
  double: '#a970ff',
});
