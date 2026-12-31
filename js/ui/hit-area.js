/** Zona rectangular que se puede pulsar. Es la base de botones, pestañas y casillas. */
export class HitArea {
  /**
   * @param {object} options
   * @param {() => void} options.onPress
   * @param {string | null} [options.sound] Efecto que suena al activarla.
   */
  constructor({ x, y, w, h, onPress, sound = 'button' }) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.onPress = onPress;
    this.sound = sound;
  }

  /** Distancia de un punto a la zona; 0 si está dentro. */
  distanceTo(point) {
    const dx = Math.max(this.x - point.x, 0, point.x - (this.x + this.w));
    const dy = Math.max(this.y - point.y, 0, point.y - (this.y + this.h));
    return Math.hypot(dx, dy);
  }

  /** Cada tipo dibuja su aspecto: draw(graphics, font, { isHovered, isPressed }). */
  draw() {}
}
