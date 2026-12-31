import { WIND } from '../../config.js';
import { lerp } from '../../core/math.js';

/**
 * Efecto de un viento, de -1 (en contra) a 1 (a favor), sobre la partida: por cuánto multiplica
 * la velocidad y la separación entre tuberías. Entre calma, normal y fuerte cambia poco a poco.
 */
export function getWindEffect(wind) {
  const strength = Math.abs(wind);
  const { NORMAL, STRONG } = wind > 0 ? WIND.TAIL : WIND.HEAD;
  const mix = (name) =>
    strength < WIND.NORMAL_LEVEL
      ? lerp(1, NORMAL[name], strength / WIND.NORMAL_LEVEL)
      : lerp(NORMAL[name], STRONG[name], getGale(wind));
  return { speed: mix('SPEED'), spacing: mix('SPACING') };
}

/** Cuánto pasa el viento de normal a fuerte, de 0 a 1. */
export function getGale(wind) {
  return Math.max(0, (Math.abs(wind) - WIND.NORMAL_LEVEL) / (1 - WIND.NORMAL_LEVEL));
}
