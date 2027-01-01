import { RANKING } from '../config.js';
import { cleanName } from '../core/save-data.js';

/**
 * Campo de texto HTML invisible colocado encima del dibujo. Aporta lo que el lienzo
 * no tiene: teclado del móvil, copiar y pegar y accesibilidad. El texto lo dibuja el juego.
 */
export class NameInput {
  constructor(form) {
    this.form = form;
    this.field = form.elements.namedItem('name');
    this.field.maxLength = RANKING.NAME_MAX_LENGTH;
  }

  get value() {
    return cleanName(this.field.value);
  }

  get isFocused() {
    return document.activeElement === this.field;
  }

  open({ value, label, onSubmit, onCancel }) {
    this.field.value = value;
    this.field.setAttribute('aria-label', label);
    this.form.hidden = false;
    this.form.onsubmit = (event) => {
      event.preventDefault();
      onSubmit();
    };
    this.field.onkeydown = (event) => {
      if (event.key === 'Escape') onCancel();
    };
    this.focus();
    this.field.select();
  }

  focus() {
    this.field.focus({ preventScroll: true });
  }

  /** Coloca el campo sobre una zona de la vista, en píxeles lógicos. */
  place({ x, y, w, h }, unitSize) {
    Object.assign(this.form.style, {
      left: `${x * unitSize}px`,
      top: `${y * unitSize}px`,
      width: `${w * unitSize}px`,
      height: `${h * unitSize}px`,
    });
  }

  close() {
    this.field.blur();
    this.form.hidden = true;
    this.form.onsubmit = null;
    this.field.onkeydown = null;
  }
}
