/**
 * Presentación del juego en HTML, encima del lienzo. La necesitan los buscadores, que no pueden
 * leer lo que se dibuja en él. Se abre desde el menú; `<dialog>` se ocupa del foco y de la tecla Escape.
 */
export class PageInfo {
  /** `dialog` es el elemento de index.html. */
  constructor(dialog) {
    this.dialog = dialog;
  }

  open() {
    this.dialog.showModal();
    this.dialog.scrollTop = 0;
  }
}
