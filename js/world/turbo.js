import { POWER_UPS } from '../config.js';
import { lerp } from '../core/math.js';

/**
 * Aplica el power-up turbo a la velocidad de la partida y a la separación entre tuberías: van más
 * deprisa y más seguidas, así que se ganan puntos antes. `strength` va de 0 a 1.
 */
export function applyTurbo(strength, { speed, spacing }) {
  const { SPEED, SPACING, MAX_SPEED } = POWER_UPS.TURBO;
  // Si el viento ya lleva la partida más allá del máximo, el turbo solo junta las tuberías.
  const fastSpeed = Math.max(speed, Math.min(speed * SPEED, MAX_SPEED));
  return {
    speed: lerp(speed, fastSpeed, strength),
    spacing: spacing * lerp(1, SPACING, strength),
  };
}
