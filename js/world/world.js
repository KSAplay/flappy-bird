import { BIRD, DESIGN, DEVELOPER, DIFFICULTY, PIPES, POWER_UPS } from '../config.js';
import { approach } from '../core/math.js';
import { Bird } from './bird.js';
import { Collectibles } from './collectibles.js';
import { Difficulty } from './difficulty.js';
import { Particles } from './particles.js';
import { scatterPipe } from './pipe-debris.js';
import { PipeField } from './pipe-field.js';
import { PowerUpEffects } from './power-up-effects.js';
import { isBlinkedOff, PowerUps } from './power-ups.js';
import { drawBirdShadow } from './shadows.js';
import { Sparkles } from './sparkles.js';
import { applyTurbo } from './turbo.js';
import { PipeWater } from './weather/pipe-water.js';

/** El agua y la nieve que caen desaparecen en la hierba. */
const PARTICLE_FLOOR = DESIGN.GROUND_Y + 3;
/** Opacidad del pájaro en los parpadeos de la protección. */
const PROTECTED_ALPHA = 0.45;

/**
 * Una partida: reúne pájaro, tuberías, objetos y power-ups, y avisa de lo que ocurre con `events`:
 * onFlap, onScore(puntos), onCoin(valor), onPowerUp(tipo), onPowerUpEnd, onShieldBreak, onSmash,
 * onHit('pipe' | 'ground') y onLand.
 *
 * Trabaja en coordenadas del diseño, donde la columna central va de 0 a 144 y el suelo
 * está en y = 205. En pantallas mayores solo cambian los bordes visibles.
 */
export class World {
  /** `birdOptions` son las de Bird. */
  constructor({ birdOptions, pipeColor, background, events }) {
    this.pipeColor = pipeColor;
    this.background = background;
    this.weather = background.weather;
    this.events = events;
    this.bird = new Bird(birdOptions);
    this.collectibles = new Collectibles();
    this.sparkles = new Sparkles();
    this.particles = new Particles(PARTICLE_FLOOR);
    this.pipeWater = new PipeWater(this.particles);
    this.powerUps = new PowerUps();
    this.powerUpEffects = new PowerUpEffects(this.particles);
    this.difficulty = new Difficulty();
    this.pipes = new PipeField(pipeColor, {
      planNext: (number, x) => this.#planPipe(number, x),
      onSpawn: (pair, previous) => this.#onPipeSpawn(pair, previous),
    });
    /** Máquina que juega en el modo desarrollador, o null si juega una persona. */
    this.autopilot = null;
    this.score = 0;
    /** Velocidad sin contar el viento ni el turbo; sigue a la que toca por puntuación. */
    this.pace = DIFFICULTY.START_SPEED;
    /** Fuerza del turbo, de 0 a 1: acelera y frena poco a poco. */
    this.turbo = 0;
    /** 'ready', 'playing', 'falling' (ha chocado y cae) o 'landed'. */
    this.state = 'ready';
    // Ni los huracanes ni la niebla más densa pasan de una partida a la siguiente.
    this.weather.forecast.calmHurricane();
    this.weather.fog.thin();
  }

  /** Velocidad del suelo, con el viento y el turbo incluidos. Se detiene al chocar. */
  get speed() {
    if (this.state !== 'ready' && this.state !== 'playing') return 0;
    return applyTurbo(this.turbo, this.weather.applyWind({ speed: this.pace, spacing: 0 })).speed;
  }

  /** Aletea, salvo planeando: entonces el pájaro vuela solo. */
  flap() {
    if (this.state === 'ready') this.state = 'playing';
    if (this.state !== 'playing' || this.powerUps.has('glide')) return;
    this.bird.flap();
    this.bird.coating.shake(this.bird, this.weather, this.particles);
    this.events.onFlap();
  }

  update(dt, view) {
    const edges = getVisibleEdges(view);
    this.difficulty.setVisibleDistance(edges.right - BIRD.START_X);
    if (this.state === 'ready') this.#wait(dt);
    if (this.state === 'playing') this.#play(dt, edges);
    else if (this.state === 'falling') this.#fall(dt, edges);
    this.sparkles.update(dt, this.speed * dt);
    this.#updateWeatherEffects(dt, edges);
  }

  /** Quita los power-ups que lleva el pájaro y los que tiene por delante. */
  removePowerUps() {
    this.#dropPowerUps();
    this.collectibles.clearPowerUps();
  }

  draw(graphics, view) {
    const { background, bird } = this;
    const edges = getVisibleEdges(view);
    const inWorld = (draw) => graphics.translated(view.left, view.top, draw);

    inWorld(() => this.pipes.draw(graphics, edges, this.weather.surfaces));
    background.drawGround(graphics);
    inWorld(() => {
      this.pipes.drawShadows(graphics, background.lighting);
      drawBirdShadow(graphics, background.lighting, bird);
      this.collectibles.draw(graphics, edges.right);
      this.#drawBird(graphics);
      this.particles.draw(graphics);
      this.sparkles.draw(graphics);
    });
    // Las farolas están detrás de las tuberías; el foco del casco, delante.
    this.pipes.blockLights(background.nightLights, edges, view.left, view.top);
    bird.addLight(background.nightLights, view.left, view.top);
    background.drawLights(graphics);
    this.weather.drawInFront(graphics);
  }

  /**
   * Distancia hasta la próxima tubería y velocidad con la que se recorrerá, según el viento
   * que hará entonces y si quedará turbo.
   */
  #planPipe(number, x) {
    const { difficulty, powerUps, weather } = this;
    const seconds = (x - this.bird.x) / this.speed;
    const motion = { speed: difficulty.getSpeed(number), spacing: difficulty.getSpacing(number) };
    const turbo = powerUps.getTimeLeft('turbo') > seconds ? 1 : 0;
    const { speed, spacing } = applyTurbo(turbo, weather.applyWind(motion, seconds));
    // Entero, para que todas las tuberías se muevan a la vez de píxel en píxel.
    return { speed, spacing: Math.round(spacing) };
  }

  #onPipeSpawn(pair, previous) {
    this.collectibles.onPipeSpawn(pair, previous);
    if (previous) this.background.offerSpace(previous.x + PIPES.WIDTH, pair.x);
  }

  #wait(dt) {
    this.bird.hover(dt);
    if (this.autopilot?.wantsToStart(dt)) this.flap();
  }

  #play(dt, edges) {
    const { bird, pipes, powerUps, difficulty } = this;
    this.pace = approach(this.pace, difficulty.getSpeed(this.score), difficulty.acceleration * dt);
    this.turbo = approach(this.turbo, powerUps.has('turbo') ? 1 : 0, dt / POWER_UPS.TURBO.RAMP_TIME);
    if (this.autopilot?.wantsToFlap(dt, this)) this.flap();
    this.#moveBird(dt, edges);

    const passed = pipes.update(dt, this.speed, bird.x, edges);
    for (let i = 0; i < passed; i++) {
      this.score += 1;
      this.events.onScore(this.score);
    }
    const surroundings = { bird, leftEdge: edges.left, hasMagnet: powerUps.has('magnet') };
    for (const item of this.collectibles.update(dt, this.speed, surroundings)) this.#collect(item);

    const requestDistance = Math.max(DEVELOPER.REQUEST_DISTANCE, this.speed * DEVELOPER.REQUEST_LEAD_TIME);
    this.collectibles.placeRequests(pipes.pairs, bird.x + requestDistance);

    const hit = pipes.findHit(bird.x, bird.y, bird.radius);
    if (powerUps.update(dt, hit !== null)) this.events.onPowerUpEnd();
    this.powerUpEffects.update(dt, powerUps, bird);
    if (isOnGround(bird)) this.#touchGround();
    else if (hit) this.#touchPipe(hit, edges);
  }

  #moveBird(dt, edges) {
    const { bird, powerUps } = this;
    bird.isGliding = powerUps.has('glide');
    bird.resize(dt, powerUps.has('giant') ? POWER_UPS.GIANT_SIZE : 1);
    if (bird.isGliding) bird.glide(dt, this.pipes.getPathY(bird.x));
    else bird.fall(dt, edges.top + bird.radius, getFloor(bird));
    this.autopilot?.correct(dt, this);
    bird.blow(dt, this.weather.wind);
  }

  #touchGround() {
    if (this.#isProtected()) {
      // Rebota en vez de perder.
      this.bird.flap();
      return;
    }
    this.state = 'landed';
    this.#dropPowerUps();
    this.events.onHit('ground');
    this.events.onLand();
  }

  #touchPipe(hit, edges) {
    const { bird, powerUps } = this;
    if (powerUps.has('giant')) {
      hit.pair.broken[hit.part] = true;
      const { pipeColor } = this;
      scatterPipe(this.particles, this.background.lighting, hit, { pipeColor, topEdge: edges.top });
      this.events.onSmash();
      return;
    }
    if (this.#isProtected()) return;
    this.state = 'falling';
    this.#dropPowerUps();
    bird.speed = Math.max(bird.speed, 0);
    this.events.onHit('pipe');
  }

  /** Indica si el pájaro aguanta un choque. El escudo solo se gasta cuando no hay otra protección. */
  #isProtected() {
    if (this.powerUps.isInvulnerable || this.autopilot?.isSafe) return true;
    if (!this.powerUps.useShield()) return false;
    this.sparkles.add('white', this.bird.x, this.bird.y);
    this.events.onShieldBreak();
    return true;
  }

  #dropPowerUps() {
    this.powerUps.clear();
    this.bird.isGliding = false;
  }

  #fall(dt, edges) {
    this.bird.fall(dt, edges.top + this.bird.radius, getFloor(this.bird));
    if (!isOnGround(this.bird)) return;
    this.state = 'landed';
    this.events.onLand();
  }

  #drawBird(graphics) {
    const { bird, powerUps, powerUpEffects } = this;
    const isFaded = powerUps.isInGrace && isBlinkedOff(powerUps.grace);
    graphics.faded(isFaded ? PROTECTED_ALPHA : 1, () => bird.draw(graphics));
    powerUpEffects.draw(graphics, powerUps, bird);
  }

  /** Agua y nieve sobre el pájaro y las tuberías. */
  #updateWeatherEffects(dt, edges) {
    const { background, bird, particles, pipes, weather } = this;
    particles.update(dt, this.speed * dt);
    bird.outfit.update(dt, background);
    bird.coating.update(dt, bird, weather, particles);
    this.pipeWater.update(dt, pipes.getWhole(edges.left, edges.right), {
      rain: weather.levels.rain,
      wetness: weather.surfaces.wetness,
      color: weather.rainColor,
      groundY: DESIGN.GROUND_Y,
    });
  }

  #collect({ type, x, y }) {
    if (type === 'coin') {
      this.sparkles.add('coin', x, y);
      this.events.onCoin(this.powerUps.has('double') ? POWER_UPS.DOUBLE_VALUE : 1);
      return;
    }
    this.sparkles.add('white', x, y);
    this.powerUps.collect(type);
    this.events.onPowerUp(type);
  }
}

/** Altura del pájaro apoyado en el suelo. */
function getFloor(bird) {
  return DESIGN.GROUND_Y - bird.radius;
}

function isOnGround(bird) {
  return bird.y >= getFloor(bird);
}

/** Bordes de la pantalla en coordenadas del diseño. */
function getVisibleEdges(view) {
  return { left: -view.left, right: view.width - view.left, top: -view.top };
}
