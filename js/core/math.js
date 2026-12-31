/** Utilidades numéricas compartidas. */

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/** Acerca `value` a `target` sin pasarse, `step` como mucho. */
export function approach(value, target, step) {
  return value < target ? Math.min(value + step, target) : Math.max(value - step, target);
}

export function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

export function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Resto siempre positivo. */
export function wrap(value, period) {
  return ((value % period) + period) % period;
}
