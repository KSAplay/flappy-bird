import { BIRD, DESIGN, DIFFICULTY, WIND } from '../config.js';
import { approach } from '../core/math.js';
import { Bird } from './bird.js';
import { Collectibles } from './collectibles.js';
import { Difficulty } from './difficulty.js';
import { Particles } from './particles.js';
import { PipeField } from './pipe-field.js';
import { drawBirdShadow } from './shadows.js';
import { Sparkles } from './sparkles.js';
import { PipeWater } from './weather/pipe-water.js';

/** Posición más baja del pájaro: apoyado en el suelo. */
const BIRD_FLOOR = DESIGN.GROUND_Y - BIRD.RADIUS;
/** El agua y la nieve que caen desaparecen en la hierba. */
const PARTICLE_FLOOR = DESIGN.GROUND_Y + 3;

/**
 * Una partida: reúne pájaro, tuberías y objetos, y avisa de lo que ocurre con `events`:
 * onScore, onCoin, onHit('pipe' | 'ground') y onLand.
 *
 * Trabaja en coordenadas del diseño, donde la columna central va de 0 a 144 y el suelo
 * está en y = 205. En pantallas mayores solo cambian los bordes visibles.
 */
export class World {
  constructor({ birdColor, pipeColor, weather, events }) {
    this.weather = weather;
    this.events = events;
    this.bird = new Bird(birdColor);
    this.collectibles = new Collectibles();
    this.sparkles = new Sparkles();
    this.particles = new Particles(PARTICLE_FLOOR);
    this.pipeWater = new PipeWater(this.particles);
    this.difficulty = new Difficulty();
    this.pipes = new PipeField(pipeColor, {
      getSpacing: (number, x) => this.#getSpacing(number, x),
      onSpawn: (...pairs) => this.collectibles.onPipeSpawn(...pairs),
    });
    this.score = 0;
    /** Velocidad sin contar el viento; sigue a la que toca por puntuación. */
    this.pace = DIFFICULTY.START_SPEED;
    /** 'ready', 'playing', 'falling' (ha chocado y cae) o 'landed'. */
    this.state = 'ready';
  }

  /** Velocidad del suelo, con el viento incluido. Se detiene al chocar. */
  get speed() {
    return this.state === 'ready' || this.state === 'playing' ? this.pace * this.weather.speedFactor : 0;
  }

  flap() {
    if (this.state === 'ready') this.state = 'playing';
    if (this.state !== 'playing') return;
    this.bird.flap();
    this.bird.coating.shake(this.bird, this.weather, this.particles);
  }

  update(dt, view) {
    const edges = getVisibleEdges(view);
    this.difficulty.setVisibleDistance(edges.right - BIRD.START_X);
    if (this.state === 'ready') this.bird.hover(dt);
    if (this.state === 'playing') this.#play(dt, edges);
    else if (this.state === 'falling') this.#fall(dt, edges);
    this.sparkles.update(dt, this.speed * dt);
    this.#updateWeatherEffects(dt, edges);
  }

  draw(graphics, background, view) {
    const edges = getVisibleEdges(view);
    const inWorld = (draw) => graphics.translated(view.left, view.top, draw);

    inWorld(() => this.pipes.draw(graphics, edges, this.weather.surfaces));
    background.drawGround(graphics);
    inWorld(() => {
      this.pipes.drawShadows(graphics, background.lighting);
      drawBirdShadow(graphics, background.lighting, this.bird);
      this.collectibles.draw(graphics, edges.right);
      this.bird.draw(graphics);
      this.particles.draw(graphics);
      this.sparkles.draw(graphics);
    });
    this.pipes.addLights(background.nightLights, edges, view);
    background.nightLights.draw(graphics);
    this.weather.drawInFront(graphics);
  }

  /** Separación con el viento que hará cuando el pájaro llegue a esa altura del camino. */
  #getSpacing(number, x) {
    const seconds = (x - this.bird.x) / this.speed;
    // Entero, para que todas las tuberías se muevan a la vez de píxel en píxel.
    return Math.round(this.difficulty.getSpacing(number) * this.weather.getSpacingFactor(seconds));
  }

  #play(dt, edges) {
    const { bird } = this;
    this.pace = approach(this.pace, this.difficulty.getSpeed(this.score), DIFFICULTY.ACCELERATION * dt);
    const distance = this.speed * dt;
    bird.fall(dt, edges.top + BIRD.RADIUS, BIRD_FLOOR);
    bird.blow(dt, this.weather.wind * WIND.MAX_PUSH);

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

  /** Agua y nieve sobre el pájaro y las tuberías. */
  #updateWeatherEffects(dt, edges) {
    const { bird, particles, pipes, weather } = this;
    particles.update(dt, this.speed * dt);
    bird.coating.update(dt, bird, weather, particles);
    this.pipeWater.update(dt, pipes.getVisible(edges.left, edges.right), {
      rain: weather.levels.rain,
      wetness: weather.surfaces.wetness,
      color: weather.rainColor,
      groundY: DESIGN.GROUND_Y,
    });
  }

  #collect({ x, y }) {
    this.sparkles.add('coin', x, y);
    this.events.onCoin();
  }
}

/** Bordes de la pantalla en coordenadas del diseño. */
function getVisibleEdges(view) {
  return { left: -view.left, right: view.width - view.left, top: -view.top };
}
