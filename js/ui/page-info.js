/** Clase de la página que impide bajar hasta el texto. */
const LOCKED_CLASS = 'is-locked';

/**
 * Texto sobre el juego que hay debajo del lienzo. Lo necesitan los buscadores, que no pueden leer
 * lo que se dibuja en él. Solo se llega desde el menú: en el resto de pantallas la página se queda
 * quieta arriba, para que ni la rueda ni el dedo ni el tabulador muevan la partida.
 */
export class PageInfo {
  constructor(element) {
    this.element = element;
  }

  setReachable(isReachable) {
    document.documentElement.classList.toggle(LOCKED_CLASS, !isReachable);
    this.element.inert = !isReachable;
    if (!isReachable) window.scrollTo(0, 0);
  }
}
