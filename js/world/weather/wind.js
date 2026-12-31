import { WIND } from '../../config.js';
import { clamp, lerp } from '../../core/math.js';

const CALM = Object.freeze({ SPEED: 1, SPACING: 1 });

/**
 * Aplica un viento, de -1 (en contra) a HURRICANE_LEVEL (a favor), a la velocidad de la partida y
 * a la separación entre tuberías. Entre una fase y otra cambia poco a poco.
 */
export function applyWind(wind, { speed, spacing }) {
  const { NORMAL, STRONG } = wind > 0 ? WIND.TAIL : WIND.HEAD;
  const lull = Math.abs(wind) / WIND.NORMAL_LEVEL;
  const [from, to, progress] = lull < 1 ? [CALM, NORMAL, lull] : [NORMAL, STRONG, getGale(wind)];
  const windy = {
    speed: speed * lerp(from.SPEED, to.SPEED, progress),
    spacing: spacing * lerp(from.SPACING, to.SPACING, progress),
  };
  const hurricane = getHurricane(wind);
  if (hurricane === 0) return windy;

  const { SPEED, SPACING, MIN_SPEED, MIN_SPACING } = WIND.HURRICANE;
  return {
    speed: lerp(windy.speed, Math.max(speed * SPEED, MIN_SPEED), hurricane),
    spacing: lerp(windy.spacing, Math.max(spacing * SPACING, MIN_SPACING), hurricane),
  };
}

/** Cuánto pasa el viento de normal a fuerte, de 0 a 1. */
export function getGale(wind) {
  return clamp((Math.abs(wind) - WIND.NORMAL_LEVEL) / (1 - WIND.NORMAL_LEVEL), 0, 1);
}

/** Cuánto pasa el viento de fuerte a huracán, de 0 a 1. */
export function getHurricane(wind) {
  return clamp((wind - 1) / (WIND.HURRICANE_LEVEL - 1), 0, 1);
}
