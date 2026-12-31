import { CURSOR_SHEET, HANDS } from '../art/cursor.js';

/** Clase de la página que oculta el cursor del sistema sobre el juego. */
const CLASS_NAME = 'has-hand-cursor';
/** Segundos que se ve la mano pulsando como mínimo, aunque el clic sea más corto. */
const MIN_PRESS_TIME = 0.09;

/**
 * Cursor con forma de mano que pulsa al hacer clic. Se dibuja dentro del lienzo, con los mismos
 * píxeles que el juego, y así mide lo mismo con cualquier zoom del navegador.
 * Solo aparece al usar el ratón: se oculta con el dedo, con el teclado y al salir de la ventana.
 */
export class Cursor {
  constructor(viewport) {
    this.viewport = viewport;
    /** Posición en coordenadas de la vista, o null si no se ve. */
    this.position = null;
    this.isPressed = false;
    this.pressTime = 0;

    document.documentElement.classList.add(CLASS_NAME);
    // Se escucha en la ventana para seguirlo también sobre el campo del nombre.
    window.addEventListener('pointermove', this.#follow);
    window.addEventListener('pointerdown', this.#follow);
    window.addEventListener('pointerup', this.#follow);
    window.addEventListener('keydown', this.#hide);
    document.documentElement.addEventListener('pointerleave', this.#hide);
  }

  update(dt) {
    this.pressTime = Math.max(0, this.pressTime - dt);
  }

  draw(graphics) {
    if (!this.position) return;
    const hand = this.isPressed || this.pressTime > 0 ? 'pressed' : 'rest';
    const { tip } = HANDS[hand];
    graphics.sprite(CURSOR_SHEET.sprites[hand], this.position.x - tip.x, this.position.y - tip.y);
  }

  #follow = (event) => {
    if (event.pointerType !== 'mouse') {
      this.#hide();
      return;
    }
    this.position = this.viewport.toLogical(event.clientX, event.clientY);
    const wasPressed = this.isPressed;
    // `buttons` es fiable aunque el botón se suelte fuera de la ventana.
    this.isPressed = (event.buttons & 1) === 1;
    if (this.isPressed && !wasPressed) this.pressTime = MIN_PRESS_TIME;
  };

  #hide = () => {
    this.position = null;
    this.isPressed = false;
  };
}
