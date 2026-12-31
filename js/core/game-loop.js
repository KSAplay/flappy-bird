/** Tiempo máximo que avanza un fotograma; evita saltos al volver a la pestaña. */
const MAX_FRAME_TIME = 0.05;

/** Bucle principal: llama a `update(segundos)` y a `draw()` en cada fotograma. */
export class GameLoop {
  constructor(update, draw) {
    this.update = update;
    this.draw = draw;
    this.lastTime = 0;
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame(this.#tick);
  }

  #tick = (now) => {
    const elapsed = Math.max(0, now - this.lastTime) / 1000;
    this.lastTime = now;
    this.update(Math.min(elapsed, MAX_FRAME_TIME));
    this.draw();
    requestAnimationFrame(this.#tick);
  };
}
