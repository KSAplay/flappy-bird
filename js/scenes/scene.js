import { Button, chooseTextButton } from '../ui/button.js';
import { ButtonGroup } from '../ui/button-group.js';

/** Botón «Volver», igual en todas las pantallas: posición y ancho de texto que da 56 px. */
const BACK_BUTTON = { x: 44, y: 219, textWidth: 48 };

const TOP_NOTICE_Y = 26;

/**
 * Base de todas las pantallas. Las posiciones siguen el diseño de 144×256;
 * `atMiddle` y `atGround` las llevan a su lugar en la pantalla real.
 */
export class Scene {
  /** Una escena opaca tapa por completo las que tiene debajo. */
  isOpaque = true;
  /** Una escena congelada detiene el mundo, y también su sonido de ambiente. */
  isFrozen = false;

  constructor(game) {
    this.game = game;
    this.buttons = new ButtonGroup((button) => {
      if (button.sound) game.audio.play(button.sound);
    });
  }

  enter() {
    this.refresh();
  }

  exit() {}

  /** Se llama al volver a esta escena después de cerrar otra que estaba encima. */
  resume() {
    this.refresh();
  }

  /** Vuelve a crear los botones: al entrar, al cambiar el tamaño o el idioma. */
  refresh() {
    this.buttons.setButtons(this.createButtons());
  }

  /** Cada escena devuelve aquí sus botones, en coordenadas de la vista. */
  createButtons() {
    return [];
  }

  createBackButton(onPress) {
    return new Button({
      ...this.atGround(BACK_BUTTON.x, BACK_BUTTON.y),
      states: chooseTextButton(BACK_BUTTON.textWidth),
      label: this.game.texts.back,
      onPress,
    });
  }

  update(dt) {
    this.game.background.update(dt, 0);
  }

  draw() {}

  /** Paisaje de fondo de los menús. `addLights(luces)` puede encender alguna más. */
  drawBackground(graphics, addLights) {
    const { background } = this.game;
    background.drawScenery(graphics);
    background.drawGround(graphics);
    addLights?.(background.nightLights);
    background.drawLights(graphics);
    background.weather.drawInFront(graphics);
  }

  drawButtons(graphics) {
    this.buttons.draw(graphics, this.game.fonts.text);
  }

  /** Dibuja en coordenadas del diseño, con el contenido centrado en vertical. */
  drawInMiddle(graphics, draw) {
    const { left, middle } = this.game.view;
    graphics.translated(left, middle, draw);
  }

  /** Dibuja en coordenadas del diseño, alineado con el suelo. */
  drawOnGround(graphics, draw) {
    const { left, top } = this.game.view;
    graphics.translated(left, top, draw);
  }

  /** Altura de los avisos de logros: debajo de las monedas, donde no tapan ningún botón. */
  get noticeY() {
    return this.game.view.safeTop + TOP_NOTICE_Y;
  }

  atMiddle(x, y) {
    const { left, middle } = this.game.view;
    return { x: x + left, y: y + middle };
  }

  atGround(x, y) {
    const { left, top } = this.game.view;
    return { x: x + left, y: y + top };
  }

  pointerDown(point) {
    this.buttons.pointerDown(point, this.game.view.cssPixelsPerUnit);
  }

  pointerMove(point, isMouse) {
    this.buttons.pointerMove(point, this.game.view.cssPixelsPerUnit, isMouse);
  }

  pointerUp(point) {
    this.buttons.pointerUp(point, this.game.view.cssPixelsPerUnit);
  }

  pointerCancel() {
    this.buttons.pointerCancel();
  }

  keyDown(action) {
    this.buttons.keyDown(action);
  }
}
