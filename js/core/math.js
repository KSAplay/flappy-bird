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

/** Entero entre `min` y `max`, los dos incluidos. */
export function randomInteger(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function lerp(from, to, amount) {
  return from + (to - from) * amount;
}

/** Paso suave de 0 a 1: arranca y termina despacio. */
export function smoothstep(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

export function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Resto siempre positivo. */
export function wrap(value, period) {
  return ((value % period) + period) % period;
}
