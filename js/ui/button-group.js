/** Tamaño táctil mínimo recomendado, en píxeles CSS. */
const MIN_TOUCH_SIZE = 44;

/**
 * Zonas pulsables de una pantalla, manejadas con ratón, dedo o teclado. Las que miden
 * menos de lo recomendado para el dedo aceptan toques algo por fuera de su dibujo.
 */
export class ButtonGroup {
  /** `onActivate(botón)` se llama justo antes de ejecutar cada botón. */
  constructor(onActivate) {
    this.onActivate = onActivate;
    this.buttons = [];
    this.hovered = null;
    this.pressed = null;
    /** Botón elegido con el teclado; -1 mientras no se use. */
    this.focusIndex = -1;
  }

  setButtons(buttons) {
    this.buttons = buttons;
    this.pointerCancel();
    if (this.focusIndex >= buttons.length) this.focusIndex = -1;
  }

  /** `unitSize` son los píxeles CSS que ocupa un píxel lógico. Devuelve si ha tocado un botón. */
  pointerDown(point, unitSize) {
    this.focusIndex = -1;
    this.pressed = this.#find(point, unitSize);
    return this.pressed !== null;
  }

  pointerMove(point, unitSize, isMouse) {
    const target = this.#find(point, unitSize);
    this.hovered = isMouse ? target : null;
    if (target !== this.pressed) this.pressed = null;
  }

  /** Activa el botón si se suelta encima del mismo que se pulsó. */
  pointerUp(point, unitSize) {
    const button = this.pressed;
    this.pressed = null;
    if (button && this.#find(point, unitSize) === button) this.#activate(button);
  }

  pointerCancel() {
    this.hovered = null;
    this.pressed = null;
  }

  /** Las flechas cambian de botón y confirmar lo activa. */
  keyDown(action) {
    const count = this.buttons.length;
    if (count === 0) return;
    if (action === 'confirm') {
      this.focusIndex = Math.max(this.focusIndex, 0);
      this.#activate(this.buttons[this.focusIndex]);
    } else if (action === 'down' || action === 'right') {
      this.focusIndex = (this.focusIndex + 1) % count;
    } else if (action === 'up' || action === 'left') {
      this.focusIndex = this.focusIndex <= 0 ? count - 1 : this.focusIndex - 1;
    }
  }

  draw(graphics, font) {
    this.buttons.forEach((button, i) => {
      button.draw(graphics, font, {
        isHovered: button === this.hovered || i === this.focusIndex,
        isPressed: button === this.pressed,
      });
    });
  }

  #activate(button) {
    this.onActivate(button);
    button.onPress();
  }

  /** Botón más cercano al punto, contando el margen táctil. */
  #find(point, unitSize) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const button of this.buttons) {
      const smallestSide = Math.min(button.w, button.h) * unitSize;
      const margin = Math.max(0, (MIN_TOUCH_SIZE - smallestSide) / 2 / unitSize);
      const distance = button.distanceTo(point);
      if (distance <= margin && distance < nearestDistance) {
        nearest = button;
        nearestDistance = distance;
      }
    }
    return nearest;
  }
}
