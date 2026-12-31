import { DIFFICULTY } from '../config.js';

/** Velocidad del suelo que corresponde a una puntuación. */
export function getSpeed(score) {
  return interpolate(DIFFICULTY.START_SPEED, DIFFICULTY.MAX_SPEED, score);
}

/**
 * Distancia entre una pareja de tuberías y la siguiente. Depende de su número y no de la
 * puntuación del momento: en pantallas anchas se crean antes, y así la partida es igual en todas.
 */
export function getSpacing(pipeNumber) {
  return Math.round(interpolate(DIFFICULTY.START_SPACING, DIFFICULTY.MAX_SPACING, pipeNumber));
}

function interpolate(start, end, points) {
  return start + (end - start) * Math.min(points / DIFFICULTY.MAX_AT_SCORE, 1);
}
