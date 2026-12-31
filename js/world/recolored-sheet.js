import { packColor, parseHex } from '../core/color.js';

/**
 * Copia de una hoja de sprites cuyos colores se pueden sustituir. Guarda a qué color
 * de la paleta pertenece cada píxel, así que cambiarla solo cuesta un recorrido.
 */
export class RecoloredSheet {
  constructor(image, sourceColors) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = image.width;
    this.canvas.height = image.height;
    this.context = this.canvas.getContext('2d', { willReadFrequently: true });
    this.context.drawImage(image, 0, 0);

    this.imageData = this.context.getImageData(0, 0, image.width, image.height);
    this.pixels = new Uint32Array(this.imageData.data.buffer);
    this.#indexPixels(sourceColors);
  }

  /** Aplica una paleta con tantos colores como la original. */
  setColors(colors) {
    const packed = colors.map(packColor);
    for (let i = 0; i < this.positions.length; i++) {
      this.pixels[this.positions[i]] = packed[this.colorIndexes[i]];
    }
    this.context.putImageData(this.imageData, 0, 0);
  }

  #indexPixels(sourceColors) {
    const indexByColor = new Map(sourceColors.map((color, i) => [packColor(parseHex(color)), i]));
    const positions = [];
    const colorIndexes = [];
    this.pixels.forEach((pixel, position) => {
      const index = indexByColor.get(pixel);
      if (index === undefined) return;
      positions.push(position);
      colorIndexes.push(index);
    });
    this.positions = Uint32Array.from(positions);
    this.colorIndexes = Uint8Array.from(colorIndexes);
  }
}
