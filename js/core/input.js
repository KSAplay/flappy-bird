/** Acciones del juego por tecla (KeyboardEvent.code). */
const KEY_ACTIONS = Object.freeze({
  Space: 'confirm',
  Enter: 'confirm',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Escape: 'cancel',
  KeyP: 'cancel',
});

/**
 * Une ratón, pantalla táctil y teclado, y envía sus eventos a `handler`, que tiene
 * los métodos pointerDown, pointerMove, pointerUp, pointerCancel y keyDown.
 */
export class Input {
  constructor(canvas, viewport, handler) {
    this.viewport = viewport;
    this.handler = handler;
    /** Último dispositivo usado: 'touch', 'mouse' o 'keyboard'. */
    this.device = matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse';

    canvas.addEventListener('pointerdown', this.#onPointerDown);
    canvas.addEventListener('pointermove', this.#onPointerMove);
    canvas.addEventListener('pointerup', this.#onPointerUp);
    canvas.addEventListener('pointercancel', () => handler.pointerCancel());
    canvas.addEventListener('pointerleave', () => handler.pointerCancel());
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    window.addEventListener('keydown', this.#onKeyDown);
  }

  #onPointerDown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    this.device = event.pointerType === 'mouse' ? 'mouse' : 'touch';
    this.handler.pointerDown(this.#locate(event));
  };

  #onPointerMove = (event) => {
    if (event.isPrimary) this.handler.pointerMove(this.#locate(event), event.pointerType === 'mouse');
  };

  #onPointerUp = (event) => {
    if (event.isPrimary) this.handler.pointerUp(this.#locate(event));
  };

  #onKeyDown = (event) => {
    // Un enlace con el foco, o la página bajada: se está leyendo el texto de debajo del juego.
    const isReading = event.target instanceof HTMLAnchorElement || window.scrollY > window.innerHeight / 2;
    const isTyping = event.target instanceof HTMLInputElement;
    const hasModifier = event.ctrlKey || event.altKey || event.metaKey;
    const action = KEY_ACTIONS[event.code];
    if (!action || isTyping || isReading || hasModifier) return;

    event.preventDefault();
    if (event.repeat) return;
    this.device = 'keyboard';
    this.handler.keyDown(action);
  };

  #locate(event) {
    return this.viewport.toLogical(event.clientX, event.clientY);
  }
}
