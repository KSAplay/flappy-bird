/** Por debajo de este tamaño (píxeles CSS por píxel lógico) los textos no se leen bien. */
const MIN_UNIT_SIZE = 1.7;

/** Aviso para girar el teléfono cuando está en horizontal y el juego quedaría diminuto. */
export class RotateNotice {
  constructor(element) {
    this.element = element;
    this.touchScreen = matchMedia('(pointer: coarse)');
  }

  get isVisible() {
    return !this.element.hidden;
  }

  update(view, text) {
    const isLandscape = view.width > view.height;
    this.element.hidden = !(this.touchScreen.matches && isLandscape && view.cssPixelsPerUnit < MIN_UNIT_SIZE);
    this.element.querySelector('p').textContent = text;
  }
}
