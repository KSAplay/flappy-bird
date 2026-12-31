import { BIRD } from '../config.js';
import { WORLD_BIRD_FRAMES } from '../data/sprites.js';

/** Vaivén del pájaro mientras espera: amplitud en píxeles y vueltas por segundo. */
const HOVER_AMPLITUDE = 3;
const HOVER_RATE = 1.1;
/** Con el pico por debajo de este ángulo, el pájaro cae sin batir las alas. */
const DIVE_ANGLE = -45;

/** El pájaro. `x` e `y` marcan su centro en coordenadas del diseño. */
export class Bird {
  constructor(color, x = BIRD.START_X, y = BIRD.START_Y) {
    this.color = color;
    this.x = x;
    this.y = y;
    this.startY = y;
    this.speed = 0;
    /** Grados: positivo mira hacia arriba. */
    this.angle = 0;
    this.time = 0;
  }

  flap() {
    this.speed = BIRD.FLAP_SPEED;
    this.angle = BIRD.FLAP_ANGLE;
  }

  /** Flota en el sitio, antes de empezar y en el menú. */
  hover(dt) {
    this.time += dt;
    this.y = this.startY + Math.sin(this.time * HOVER_RATE * Math.PI * 2) * HOVER_AMPLITUDE;
  }

  /** Aplica gravedad y giro, sin pasar de `minY` ni de `maxY`. */
  fall(dt, minY, maxY) {
    this.time += dt;
    // Con la aceleración al cuadrado el salto mide igual a 60 y a 144 fotogramas por segundo.
    this.y += this.speed * dt + (BIRD.GRAVITY * dt * dt) / 2;
    this.speed = Math.min(this.speed + BIRD.GRAVITY * dt, BIRD.MAX_FALL_SPEED);
    this.angle = Math.max(this.angle - BIRD.ROTATION_SPEED * dt, BIRD.MIN_ANGLE);

    if (this.y < minY) {
      this.y = minY;
      this.speed = Math.max(this.speed, 0);
    }
    this.y = Math.min(this.y, maxY);
  }

  draw(graphics) {
    const angle = Math.min(this.angle, BIRD.MAX_VISIBLE_ANGLE);
    const sprite = WORLD_BIRD_FRAMES[this.color][this.#getFrame(angle)];
    if (angle === 0) {
      graphics.sprite(sprite, this.x - BIRD.WIDTH / 2, this.y - BIRD.HEIGHT / 2);
    } else {
      // En el lienzo los ángulos positivos giran hacia abajo.
      graphics.rotatedSprite(sprite, this.x, this.y, -angle);
    }
  }

  #getFrame(angle) {
    if (angle < DIVE_ANGLE) return 1;
    const step = Math.floor(this.time / BIRD.FRAME_TIME) % BIRD.FLAP_SEQUENCE.length;
    return BIRD.FLAP_SEQUENCE[step];
  }
}
