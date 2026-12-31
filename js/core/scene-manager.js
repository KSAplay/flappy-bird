/**
 * Pila de escenas. Solo la de arriba recibe eventos y avanza; las de debajo se siguen
 * viendo, y así la pausa y el fin del juego aparecen encima de la partida.
 */
export class SceneManager {
  /** `onChange(escena)` avisa de cuál queda arriba cada vez que cambia. */
  constructor(onChange) {
    this.stack = [];
    this.onChange = onChange;
  }

  get current() {
    return this.stack.at(-1);
  }

  /** Cambia todas las escenas por `scene`. Es inmediato: el paisaje es común y no hay salto. */
  change(scene) {
    while (this.stack.length > 0) this.stack.pop().exit();
    this.push(scene);
  }

  /** Abre una escena encima de la actual. */
  push(scene) {
    this.stack.push(scene);
    scene.enter();
    this.onChange(scene);
  }

  /** Cierra la escena de arriba y vuelve a la anterior. */
  pop() {
    this.stack.pop()?.exit();
    this.current?.resume();
    if (this.current) this.onChange(this.current);
  }

  /** Rehace los botones de todas las escenas: cambió el tamaño o el idioma. */
  refresh() {
    for (const scene of this.stack) scene.refresh();
  }

  update(dt) {
    this.current?.update(dt);
  }

  draw(graphics) {
    // Lo que queda debajo de una escena opaca no se ve: no hace falta dibujarlo.
    const first = Math.max(this.stack.findLastIndex((scene) => scene.isOpaque), 0);
    for (const scene of this.stack.slice(first)) scene.draw(graphics);
  }

  // Eventos de entrada, que core/input.js envía a la escena de arriba.
  pointerDown(point) {
    this.current?.pointerDown(point);
  }

  pointerMove(point, isMouse) {
    this.current?.pointerMove(point, isMouse);
  }

  pointerUp(point) {
    this.current?.pointerUp(point);
  }

  pointerCancel() {
    this.current?.pointerCancel();
  }

  keyDown(action) {
    this.current?.keyDown(action);
  }
}
