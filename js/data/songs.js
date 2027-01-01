/**
 * Canciones del juego, originales. Cada fila de `melody` es un compás de ocho corcheas, con notas
 * en números MIDI (60 = do central) y 0 para los silencios. `bass` lleva una nota por compás.
 */

/**
 * Suenan en el menú y durante la partida; después de cada derrota se pasa a la siguiente. Todas
 * son alegres y de onda cuadrada, para que no se confundan con la de derrota.
 */
export const GAME_SONGS = Object.freeze([
  {
    // Alegre, en do mayor
    tempo: 116,
    lead: { wave: 'square', volume: 0.05 },
    melody: [
      [76, 0, 79, 0, 81, 79, 76, 0],
      [72, 0, 76, 0, 69, 0, 72, 74],
      [77, 0, 81, 0, 79, 77, 74, 0],
      [74, 0, 79, 0, 71, 0, 74, 0],
      [76, 79, 84, 0, 83, 0, 79, 0],
      [79, 0, 76, 0, 71, 0, 76, 74],
      [77, 76, 74, 0, 79, 77, 74, 71],
      [72, 0, 0, 0, 67, 0, 72, 0],
    ],
    bass: [48, 45, 41, 43, 48, 40, 41, 48],
  },
  {
    // Saltarina y más rápida, en sol mayor
    tempo: 132,
    lead: { wave: 'square', volume: 0.045 },
    melody: [
      [67, 0, 71, 74, 0, 71, 74, 0],
      [76, 0, 74, 71, 0, 67, 71, 0],
      [72, 0, 76, 79, 0, 76, 72, 0],
      [74, 0, 78, 81, 0, 78, 74, 0],
      [79, 78, 79, 0, 74, 0, 71, 0],
      [76, 0, 79, 0, 76, 74, 71, 0],
      [78, 0, 74, 0, 69, 0, 72, 74],
      [71, 0, 74, 0, 67, 0, 0, 0],
    ],
    bass: [43, 40, 48, 50, 43, 40, 50, 43],
  },
  {
    // Juguetona, en re mayor. No usa el do sostenido, que chocaría con el adorno de cada diez puntos
    tempo: 124,
    lead: { wave: 'square', volume: 0.045 },
    melody: [
      [74, 76, 78, 0, 81, 0, 78, 0],
      [79, 0, 78, 76, 74, 0, 71, 0],
      [76, 0, 79, 0, 83, 81, 79, 0],
      [81, 0, 76, 0, 78, 76, 0, 0],
      [74, 76, 78, 0, 81, 0, 83, 81],
      [83, 0, 81, 78, 74, 0, 78, 0],
      [79, 78, 76, 0, 74, 0, 76, 78],
      [74, 0, 69, 0, 74, 0, 0, 0],
    ],
    bass: [50, 43, 40, 45, 50, 47, 43, 50],
  },
]);

/** Suena al perder: lenta y melancólica, en la menor. */
export const GAME_OVER_SONG = Object.freeze({
  tempo: 76,
  lead: { wave: 'triangle', volume: 0.15 },
  melody: [
    [76, 0, 0, 74, 72, 0, 0, 0],
    [71, 0, 0, 72, 71, 0, 67, 0],
    [69, 0, 0, 72, 77, 0, 76, 0],
    [74, 0, 72, 0, 71, 0, 0, 0],
    [72, 0, 76, 0, 81, 0, 0, 79],
    [77, 0, 0, 76, 74, 0, 72, 0],
    [74, 0, 77, 0, 74, 0, 69, 0],
    [71, 0, 0, 68, 71, 0, 0, 0],
  ],
  bass: [45, 40, 41, 40, 45, 41, 38, 40],
});
