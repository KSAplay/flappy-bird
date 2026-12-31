import { clamp } from './math.js';

/**
 * Dibujo de sprites en coordenadas lógicas. Ajusta cada posición al píxel físico
 * más cercano para que el pixel art quede nítido y el movimiento, suave.
 */
export class Graphics {
  constructor(context, images) {
    this.context = context;
    /** Hojas de sprites por nombre: imágenes cargadas o lienzos recoloreados. */
    this.images = images;
    this.scale = 1;
  }

  /** Prepara el lienzo al empezar cada fotograma. */
  begin(view) {
    this.scale = view.scale;
    this.context.setTransform(view.scale, 0, 0, view.scale, 0, 0);
    this.context.imageSmoothingEnabled = false;
    this.context.globalAlpha = 1;
  }

  snap(value) {
    return Math.round(value * this.scale) / this.scale;
  }

  /** Dibuja un sprite; con width y height se estira a ese tamaño. */
  sprite(sprite, x, y, width = sprite.w, height = sprite.h) {
    this.context.drawImage(
      this.images[sprite.sheet],
      sprite.x,
      sprite.y,
      sprite.w,
      sprite.h,
      this.snap(x),
      this.snap(y),
      width,
      height,
    );
  }

  /** Dibuja un sprite girado alrededor de su centro. El ángulo va en grados. */
  rotatedSprite(sprite, centerX, centerY, degrees) {
    const { context } = this;
    context.save();
    context.translate(this.snap(centerX), this.snap(centerY));
    context.rotate((degrees * Math.PI) / 180);
    const { x, y, w, h } = sprite;
    context.drawImage(this.images[sprite.sheet], x, y, w, h, -w / 2, -h / 2, w, h);
    context.restore();
  }

  rect(color, x, y, width, height) {
    this.context.fillStyle = color;
    this.context.fillRect(this.snap(x), this.snap(y), width, height);
  }

  /** Círculo sin suavizado, formado por filas de píxeles lógicos. */
  disc(color, centerX, centerY, radius) {
    for (let row = -radius; row <= radius; row++) {
      const half = Math.round(Math.sqrt(radius * radius + radius - row * row));
      this.rect(color, centerX - half, centerY + row, half * 2 + 1, 1);
    }
  }

  /** Ejecuta `draw` con el origen desplazado. */
  translated(x, y, draw) {
    this.context.save();
    this.context.translate(this.snap(x), this.snap(y));
    draw();
    this.context.restore();
  }

  /** Ejecuta `draw` con una opacidad de 0 a 1. */
  faded(alpha, draw) {
    this.context.save();
    this.context.globalAlpha *= clamp(alpha, 0, 1);
    draw();
    this.context.restore();
  }
}
