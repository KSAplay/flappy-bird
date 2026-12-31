import { BIRD, POWER_UPS, WIND } from '../config.js';
import { approach, clamp } from '../core/math.js';
import { WORLD_BIRD_FRAMES } from '../data/sprites.js';
import { BirdCoating } from './bird-coating.js';
import { BirdOutfit } from './bird-outfit.js';

/** Vaivén del pájaro mientras espera: amplitud en píxeles y vueltas por segundo. */
const HOVER_AMPLITUDE = 3;
const HOVER_RATE = 1.1;
/** Con el pico por debajo de este ángulo, el pájaro cae sin batir las alas. */
const DIVE_ANGLE = -45;
/** Inclinación máxima al planear. */
const GLIDE_ANGLE = 18;

/** El pájaro. `x` e `y` marcan su centro en coordenadas del diseño. */
export class Bird {
  /** `outfit` son los accesorios que lleva, como los da SaveData, e `isShowcase`, si los está enseñando. */
  constructor({ color, outfit, isShowcase, x = BIRD.START_X, y = BIRD.START_Y }) {
    this.color = color;
    this.outfit = new BirdOutfit(outfit, { isShowcase });
    this.x = x;
    this.y = y;
    this.startY = y;
    this.speed = 0;
    /** Grados: positivo mira hacia arriba. */
    this.angle = 0;
    /** Ampliación del dibujo y de su zona de choque; crece con el power-up gigante. */
    this.size = 1;
    this.isGliding = false;
    this.time = 0;
    this.coating = new BirdCoating();
    /** Distancia a su sitio y velocidad con la que se mueve por el viento. */
    this.drift = 0;
    this.driftSpeed = 0;
  }

  /** Radio de choque. */
  get radius() {
    return BIRD.RADIUS * this.size;
  }

  /** Cambia de tamaño poco a poco. */
  resize(dt, target) {
    this.size = approach(this.size, target, POWER_UPS.GROWTH_SPEED * dt);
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

  /** Planea hacia la altura `target` sin batir las alas, con el pico hacia donde va. */
  glide(dt, target) {
    this.time += dt;
    const before = this.y;
    this.y = approach(this.y, target, POWER_UPS.GLIDE_SPEED * dt);
    this.speed = 0;
    const slope = clamp((before - this.y) / dt / 6, -GLIDE_ANGLE, GLIDE_ANGLE);
    this.angle = approach(this.angle, slope, BIRD.ROTATION_SPEED * dt);
  }

  /** El viento (de -1 a 1) lo aparta de su sitio; se mueve como con un muelle, sin rebotar. */
  blow(dt, wind) {
    const target = wind * WIND.MAX_PUSH * this.outfit.exposure.wind;
    const pull = WIND.RESPONSE ** 2 * (target - this.drift) - 2 * WIND.RESPONSE * this.driftSpeed;
    this.driftSpeed += pull * dt;
    const step = this.driftSpeed * dt;
    this.drift += step;
    this.x += step;
  }

  /** Añade el haz del casco a las luces de la escena, cuyo origen está desplazado (left, top). */
  addLight(lights, left, top) {
    this.outfit.addLight(lights, this, { angle: this.#visibleAngle, left, top });
  }

  get #visibleAngle() {
    return Math.min(this.angle, BIRD.MAX_VISIBLE_ANGLE);
  }

  draw(graphics) {
    const angle = this.#visibleAngle;
    const frame = this.#getFrame(angle);
    this.outfit.drawUmbrella(graphics, this, angle);
    // En el lienzo los ángulos positivos giran hacia abajo.
    graphics.transformed(this.x, this.y, { degrees: -angle, scale: this.size }, () => {
      this.outfit.drawBehind(graphics);
      drawCentered(graphics, WORLD_BIRD_FRAMES[this.color][frame]);
      this.coating.drawSnow(graphics, frame);
      this.outfit.draw(graphics, this.coating.snow);
    });
  }

  #getFrame(angle) {
    if (this.isGliding || angle < DIVE_ANGLE) return 1;
    const step = Math.floor(this.time / BIRD.FRAME_TIME) % BIRD.FLAP_SEQUENCE.length;
    return BIRD.FLAP_SEQUENCE[step];
  }
}

function drawCentered(graphics, sprite) {
  graphics.sprite(sprite, -sprite.w / 2, -sprite.h / 2);
}
