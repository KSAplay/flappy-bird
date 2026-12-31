import { BIRD, DESIGN, DIFFICULTY } from '../config.js';
import { Bird } from './bird.js';
import { Collectibles } from './collectibles.js';
import { getSpeed } from './difficulty.js';
import { PipeField } from './pipe-field.js';
import { drawBirdShadow } from './shadows.js';
import { Sparkles } from './sparkles.js';

/** Posición más baja del pájaro: apoyado en el suelo. */
const BIRD_FLOOR = DESIGN.GROUND_Y - BIRD.RADIUS;

/**
 * Una partida: reúne pájaro, tuberías y objetos, y avisa de lo que ocurre con `events`:
 * onScore, onCoin, onInk, onHit('pipe' | 'ground') y onLand.
 *
 * Trabaja en coordenadas del diseño, donde la columna central va de 0 a 144 y el suelo
 * está en y = 205. En pantallas mayores solo cambian los bordes visibles.
 */
export class World {
  constructor({ birdColor, pipeColor, events }) {
    this.events = events;
    this.bird = new Bird(birdColor);
    this.collectibles = new Collectibles();
    this.sparkles = new Sparkles();
    this.pipes = new PipeField(pipeColor, (pair) => this.collectibles.spawnInGap(pair, this.bird.color));
    this.score = 0;
    /** Velocidad de avance; sigue a la que toca por puntuación. */
    this.pace = DIFFICULTY.START_SPEED;
    /** 'ready', 'playing', 'falling' (ha chocado y cae) o 'landed'. */
    this.state = 'ready';
  }

  /** Velocidad del suelo: se detiene al chocar. */
  get speed() {
    return this.state === 'ready' || this.state === 'playing' ? this.pace : 0;
  }

  flap() {
    if (this.state === 'ready') this.state = 'playing';
    if (this.state === 'playing') this.bird.flap();
  }

  update(dt, view) {
    const edges = getVisibleEdges(view);
    if (this.state === 'ready') this.bird.hover(dt);
    if (this.state === 'playing') this.#play(dt, edges);
    else if (this.state === 'falling') this.#fall(dt, edges);
    this.sparkles.update(dt, this.speed * dt);
  }

  draw(graphics, background, view) {
    const edges = getVisibleEdges(view);
    const inWorld = (draw) => graphics.translated(view.left, view.top, draw);

    inWorld(() => this.pipes.draw(graphics, edges.top, edges.left, edges.right));
    background.drawGround(graphics);
    inWorld(() => {
      this.pipes.drawShadows(graphics, background.lighting);
      drawBirdShadow(graphics, background.lighting, this.bird);
      this.collectibles.draw(graphics, edges.right);
      this.bird.draw(graphics);
      this.sparkles.draw(graphics);
    });
  }

  #play(dt, edges) {
    const { bird } = this;
    this.pace = Math.min(this.pace + DIFFICULTY.ACCELERATION * dt, getSpeed(this.score));
    const distance = this.pace * dt;
    bird.fall(dt, edges.top + BIRD.RADIUS, BIRD_FLOOR);

    const passed = this.pipes.update(distance, bird.x, edges.left, edges.right);
    for (let i = 0; i < passed; i++) {
      this.score += 1;
      this.events.onScore();
    }
    for (const item of this.collectibles.update(dt, distance, bird, edges.left)) this.#collect(item);

    if (bird.y >= BIRD_FLOOR) {
      this.state = 'landed';
      this.events.onHit('ground');
      this.events.onLand();
    } else if (this.pipes.collidesWith(bird.x, bird.y, BIRD.RADIUS)) {
      this.state = 'falling';
      bird.speed = Math.max(bird.speed, 0);
      this.events.onHit('pipe');
    }
  }

  #fall(dt, edges) {
    this.bird.fall(dt, edges.top + BIRD.RADIUS, BIRD_FLOOR);
    if (this.bird.y < BIRD_FLOOR) return;
    this.state = 'landed';
    this.events.onLand();
  }

  #collect(item) {
    if (item.type === 'coin') {
      this.sparkles.add('coin', item.x, item.y);
      this.events.onCoin();
    } else {
      this.bird.color = item.color;
      this.sparkles.add('white', item.x, item.y);
      this.events.onInk();
    }
  }
}

/** Bordes de la pantalla en coordenadas del diseño. */
function getVisibleEdges(view) {
  return { left: -view.left, right: view.width - view.left, top: -view.top };
}
