import { clamp } from './math.js';

/** Utilidades de color. Los colores internos son [rojo, verde, azul], de 0 a 255. */

export function parseHex(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

export function mixColors(from, to, amount) {
  return from.map((channel, i) => channel + (to[i] - channel) * amount);
}

/** Color de una superficie bajo una luz: con luz blanca no cambia. */
export function multiplyColors(color, light) {
  return color.map((channel, i) => (channel * light[i]) / 255);
}

/** Brillo que percibe el ojo, de 0 a 255. */
export function getLuminance([red, green, blue]) {
  return 0.299 * red + 0.587 * green + 0.114 * blue;
}

export function toCss(color) {
  return `rgb(${color.map(clampChannel).join(', ')})`;
}

/** Empaqueta un color opaco en el orden que usa ImageData (ABGR en equipos little-endian). */
export function packColor([red, green, blue]) {
  return ((255 << 24) | (clampChannel(blue) << 16) | (clampChannel(green) << 8) | clampChannel(red)) >>> 0;
}

/** Operación inversa de `packColor`. */
export function unpackColor(pixel) {
  return [pixel & 255, (pixel >> 8) & 255, (pixel >> 16) & 255];
}

function clampChannel(value) {
  return clamp(Math.round(value), 0, 255);
}
