/** Utilidades de color. Los colores internos son [rojo, verde, azul], de 0 a 255. */

export function parseHex(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

export function mixColors(from, to, amount) {
  return from.map((channel, i) => channel + (to[i] - channel) * amount);
}

/** Empaqueta un color opaco en el orden que usa ImageData (ABGR en equipos little-endian). */
export function packColor([red, green, blue]) {
  return ((255 << 24) | (clampChannel(blue) << 16) | (clampChannel(green) << 8) | clampChannel(red)) >>> 0;
}

function clampChannel(value) {
  return Math.min(Math.max(Math.round(value), 0), 255);
}
