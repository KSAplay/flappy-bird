import { lerp, randomBetween, wrap } from '../../core/math.js';
import { Particles } from '../particles.js';
import { getGale, getHurricane } from './wind.js';

/**
 * Lluvia y nieve, en dos planos: lejos, por detrás de las tuberías, y cerca, por delante.
 * Velocidades en píxeles por segundo; `area` son los píxeles de cielo por cada gota o copo.
 */
const RAIN = Object.freeze({ area: 230, minSpeed: 210, maxSpeed: 270, windSpeed: 80 });
const SNOW = Object.freeze({ area: 140, minSpeed: 20, maxSpeed: 42, windSpeed: 190, sway: 7 });
/** Cuánto más arrastra la lluvia un huracán, además de soplar más fuerte. */
const HURRICANE_DRIFT = 1.5;
/** Parte de los copos que cae sin ventisca fuerte; con ella salen todos. */
const CALM_FLAKES = 0.5;
/** Con más viento que este los copos se estiran, y se tiende un velo blanco. */
const STREAK_WIND = 0.35;
const BLIZZARD_ALPHA = 0.22;
/** El plano lejano es más lento, pequeño y tenue. */
const FAR_SCALE = 0.65;
const RAIN_ALPHA = Object.freeze({ near: 0.65, far: 0.4 });
const SNOW_ALPHA = Object.freeze({ near: 0.95, far: 0.6 });
/** Una gota se dibuja como trozos de dos píxeles de alto, para poder inclinarla. */
const DROP_PIECE = 2;
const SPLASH_CHANCE = 0.45;
/** Profundidad de la hierba en la que caen las gotas. */
const GROUND_DEPTH = 5;

export class Precipitation {
  constructor() {
    this.drops = [];
    this.flakes = [];
    this.splashes = new Particles();
    this.time = 0;
  }

  resize(width, groundY) {
    this.width = width;
    this.groundY = groundY;
    this.drops = this.#createField(RAIN);
    this.flakes = this.#createField(SNOW);
  }

  /** Colores [cerca y lejos] ya iluminados. */
  setColors({ rain, snow }) {
    this.rainColor = rain;
    this.snowColor = snow;
  }

  update(dt, distance, { rain, snow }, wind) {
    this.time += dt;
    this.activeDrops = Math.round(this.drops.length * rain);
    this.blizzard = snow * getGale(wind);
    this.activeFlakes = Math.round(this.flakes.length * snow * lerp(CALM_FLAKES, 1, this.blizzard));
    this.wind = wind;
    /** Velocidad horizontal de la lluvia, en píxeles por segundo. */
    this.rainDrift = wind * RAIN.windSpeed * (1 + HURRICANE_DRIFT * getHurricane(wind));
    for (let i = 0; i < this.activeDrops; i++) this.#moveDrop(this.drops[i], dt, distance);
    for (let i = 0; i < this.activeFlakes; i++) this.#moveFlake(this.flakes[i], dt, distance);
    this.splashes.update(dt, distance);
  }

  /** `isNear` elige el plano que se dibuja. */
  draw(graphics, isNear) {
    const plane = isNear ? 'near' : 'far';
    if (this.activeDrops > 0) graphics.faded(RAIN_ALPHA[plane], () => this.#drawDrops(graphics, isNear));
    if (this.activeFlakes > 0) graphics.faded(SNOW_ALPHA[plane], () => this.#drawFlakes(graphics, isNear));
    if (isNear) this.splashes.draw(graphics);
  }

  /** Velo de una ventisca fuerte, que resta visibilidad. */
  drawBlizzard(graphics) {
    if (this.blizzard <= 0) return;
    graphics.faded(BLIZZARD_ALPHA * this.blizzard, () => {
      graphics.rect(this.snowColor, 0, 0, this.width, this.groundY);
    });
  }

  #createField({ area, minSpeed, maxSpeed }) {
    const count = Math.round((this.width * this.groundY) / area);
    return Array.from({ length: count }, (_, i) => {
      const isNear = i % 2 === 0;
      return {
        isNear,
        x: Math.random() * this.width,
        y: Math.random() * this.groundY,
        speed: randomBetween(minSpeed, maxSpeed) * (isNear ? 1 : FAR_SCALE),
        phase: Math.random() * Math.PI * 2,
      };
    });
  }

  #moveDrop(drop, dt, distance) {
    const depth = drop.isNear ? 1 : FAR_SCALE;
    drop.y += drop.speed * dt;
    drop.x = wrap(drop.x + (this.rainDrift * dt - distance * 0.4) * depth, this.width);
    if (drop.y < this.groundY) return;
    if (drop.isNear && Math.random() < SPLASH_CHANCE) this.#splash(drop.x);
    drop.y -= this.groundY + Math.random() * 20;
    drop.x = Math.random() * this.width;
  }

  #moveFlake(flake, dt, distance) {
    const depth = flake.isNear ? 1 : FAR_SCALE;
    const sway = Math.cos(this.time * 1.7 + flake.phase) * SNOW.sway;
    flake.y += flake.speed * dt;
    flake.x = wrap(flake.x + ((this.wind * SNOW.windSpeed + sway) * dt - distance * 0.6) * depth, this.width);
    if (flake.y < this.groundY + 1) return;
    flake.y -= this.groundY + Math.random() * 10;
  }

  #splash(x) {
    const y = this.groundY + 1 + Math.random() * GROUND_DEPTH;
    for (const side of [-1, 1]) {
      this.splashes.emit({
        x,
        y,
        vx: side * randomBetween(12, 26),
        vy: -randomBetween(18, 34),
        gravity: 190,
        life: 0.22,
        color: this.rainColor,
      });
    }
  }

  #drawDrops(graphics, isNear) {
    const pieces = isNear ? 3 : 2;
    for (let i = isNear ? 0 : 1; i < this.activeDrops; i += 2) {
      const { x, y, speed } = this.drops[i];
      const slant = this.rainDrift / speed;
      const top = Math.round(y);
      for (let piece = 0; piece < pieces; piece++) {
        const offset = piece * DROP_PIECE;
        graphics.rect(this.rainColor, Math.round(x - slant * offset), top - offset, 1, DROP_PIECE);
      }
    }
  }

  #drawFlakes(graphics, isNear) {
    const size = isNear ? 2 : 1;
    const strength = Math.abs(this.wind);
    const stretch = strength > STREAK_WIND ? Math.round(strength * size * 1.5) : 0;
    for (let i = isNear ? 0 : 1; i < this.activeFlakes; i += 2) {
      const { x, y } = this.flakes[i];
      graphics.rect(this.snowColor, Math.round(x), Math.round(y), size + stretch, size);
    }
  }
}
