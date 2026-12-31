/**
 * Cielo en degradado. Se calcula en una columna de un píxel de ancho, con un color
 * por píxel lógico de alto, y se estira a lo ancho de la pantalla.
 */
export class Sky {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1;
    this.context = this.canvas.getContext('2d');
  }

  /** Recalcula el degradado para un cielo de `height` píxeles lógicos. */
  setColors(colors, height) {
    if (this.canvas.height !== height) this.canvas.height = height;
    const gradient = this.context.createLinearGradient(0, 0, 0, height);
    colors.forEach(([red, green, blue], i) => {
      gradient.addColorStop(i / (colors.length - 1), `rgb(${red}, ${green}, ${blue})`);
    });
    this.context.fillStyle = gradient;
    this.context.fillRect(0, 0, 1, height);
  }

  draw(graphics, width) {
    graphics.context.drawImage(this.canvas, 0, 0, width, this.canvas.height);
  }
}
