import { DESIGN, RESUME_COUNTDOWN } from '../config.js';
import { createIconButton } from '../ui/button.js';
import { Scene } from './scene.js';

/** Altura de los números y cuánto se amplían, para no confundirlos con el marcador. */
const NUMBER_Y = 78;
const NUMBER_SCALE = 2;

/**
 * Cuenta atrás al salir de la pausa, con la partida detenida y a la vista, para que dé tiempo a
 * colocarse. Al cerrarse antes de tiempo llama a `onSkip`, si el jugador aletea sin esperar, o a
 * `onPause`, si vuelve a la pausa.
 */
export class CountdownScene extends Scene {
  isOpaque = false;
  isFrozen = true;

  constructor(game, { onSkip, onPause }) {
    super(game);
    this.onSkip = onSkip;
    this.onPause = onPause;
    this.timeLeft = RESUME_COUNTDOWN.FROM * RESUME_COUNTDOWN.STEP_TIME;
  }

  /** Número que toca enseñar. */
  get number() {
    return Math.ceil(this.timeLeft / RESUME_COUNTDOWN.STEP_TIME);
  }

  enter() {
    super.enter();
    this.game.audio.play('tick');
  }

  /** El botón de pausa de la partida se ve debajo: aquí está el que responde. */
  createButtons() {
    return [createIconButton('pause', { x: 8, y: this.game.view.safeTop + 8 }, () => this.pause())];
  }

  pause() {
    this.game.scenes.pop();
    this.onPause();
  }

  pointerDown(point) {
    const isOnButton = this.buttons.pointerDown(point, this.game.view.cssPixelsPerUnit);
    if (!isOnButton) this.#skip();
  }

  keyDown(action) {
    if (action === 'cancel') this.pause();
    else if (action === 'confirm' || action === 'up') this.#skip();
  }

  /** La partida no avanza, y tampoco el paisaje. */
  update(dt) {
    const previous = this.number;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) this.game.scenes.pop();
    else if (this.number < previous) this.game.audio.play('tick');
  }

  draw(graphics) {
    this.drawInMiddle(graphics, () => {
      graphics.transformed(DESIGN.WIDTH / 2, NUMBER_Y, { scale: NUMBER_SCALE }, () => {
        this.game.fonts.counter.draw(graphics, String(this.number), 0, 0, { align: 'center' });
      });
    });
    this.drawButtons(graphics);
  }

  #skip() {
    this.game.scenes.pop();
    this.onSkip();
  }
}
