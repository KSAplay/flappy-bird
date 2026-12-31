import { packColor, parseHex } from '../core/color.js';

/**
 * Copia de una hoja de sprites cuyos colores se pueden sustituir. Guarda a qué color
 * de la paleta pertenece cada píxel, así que cambiarla solo cuesta un recorrido.
 */
export class RecoloredSheet {
  /**
   * `getColorIndex(píxel, x, y, leerPíxel)` devuelve la posición en la paleta del color
   * de cada píxel opaco, o undefined si ese píxel no debe cambiar.
   */
  constructor(image, getColorIndex) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = image.width;
    this.canvas.height = image.height;
    this.context = this.canvas.getContext('2d', { willReadFrequently: true });
    this.context.drawImage(image, 0, 0);

    this.imageData = this.context.getImageData(0, 0, image.width, image.height);
    this.pixels = new Uint32Array(this.imageData.data.buffer);
    this.#indexPixels(getColorIndex);
  }

  /** Aplica una paleta: una lista de colores [rojo, verde, azul]. */
  setColors(colors) {
    const packed = colors.map(packColor);
    for (let i = 0; i < this.positions.length; i++) {
      this.pixels[this.positions[i]] = packed[this.colorIndexes[i]];
    }
    this.context.putImageData(this.imageData, 0, 0);
  }

  #indexPixels(getColorIndex) {
    const { width } = this.canvas;
    const readPixel = (x, y) => this.pixels[y * width + x];
    const positions = [];
    const colorIndexes = [];
    this.pixels.forEach((pixel, position) => {
      const isOpaque = pixel >>> 24 === 255;
      if (!isOpaque) return;
      const index = getColorIndex(pixel, position % width, Math.floor(position / width), readPixel);
      if (index === undefined) return;
      positions.push(position);
      colorIndexes.push(index);
    });
    this.positions = Uint32Array.from(positions);
    this.colorIndexes = Uint8Array.from(colorIndexes);
  }
}

/** Para hojas con una paleta conocida: busca cada píxel entre sus colores originales. */
export function indexByPalette(sourceColors) {
  const indexes = new Map(sourceColors.map((color, i) => [packColor(parseHex(color)), i]));
  return (pixel) => indexes.get(pixel);
}
