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

  /** Repite un sprite a lo ancho de `width` desde la izquierda, después de avanzar `offset` píxeles. */
  strip(sprite, y, offset, width) {
    for (let x = -(offset % sprite.w); x < width; x += sprite.w) this.sprite(sprite, x, y);
  }

  /** Ejecuta `draw` con el origen en (x, y), girado unos grados y ampliado. */
  transformed(x, y, { degrees = 0, scale = 1 }, draw) {
    const { context } = this;
    context.save();
    context.translate(this.snap(x), this.snap(y));
    if (degrees !== 0) context.rotate((degrees * Math.PI) / 180);
    if (scale !== 1) context.scale(scale, scale);
    draw();
    context.restore();
  }

  rect(color, x, y, width, height) {
    this.context.fillStyle = color;
    this.context.fillRect(this.snap(x), this.snap(y), width, height);
  }

  /** Círculo sin suavizado, formado por filas de píxeles lógicos. */
  disc(color, centerX, centerY, radius) {
    for (let row = -radius; row <= radius; row++) {
      const half = getHalfWidth(radius, row);
      this.rect(color, centerX - half, centerY + row, half * 2 + 1, 1);
    }
  }

  /** Circunferencia de un píxel de grosor. */
  ring(color, centerX, centerY, radius) {
    for (let row = -radius; row <= radius; row++) {
      const half = getHalfWidth(radius, row);
      const isEdge = Math.abs(row) === radius;
      // Cubre hasta donde empieza la fila siguiente, para que el contorno no tenga huecos.
      const length = isEdge ? half + 1 : Math.max(half - getHalfWidth(radius, Math.abs(row) + 1), 1);
      this.rect(color, centerX - half, centerY + row, length, 1);
      this.rect(color, centerX + half - length + 1, centerY + row, length, 1);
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

/** Píxeles que ocupa un círculo a cada lado de su centro en una fila. */
function getHalfWidth(radius, row) {
  return Math.round(Math.sqrt(radius * radius + radius - row * row));
}
