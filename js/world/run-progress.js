import { WIND } from '../config.js';
import { isNight } from './celestial.js';
import { getHurricane } from './weather/wind.js';

/** Fuerza desde la que cuenta cada fenómeno: la mitad de la que tiene cuando llega del todo. */
const MIN_LEVELS = Object.freeze({ rain: 0.25, snow: 0.5, lightning: 0.5, fog: 0.5 });
const MIN_WIND = WIND.NORMAL_LEVEL / 2;

/**
 * Cuenta lo que pasa en una partida y se lo apunta a los logros. Casi todos los datos son los de
 * una sola partida, y se guarda el mejor:
 *
 * - score, runCoins, flightTime: puntos, monedas y segundos en el aire.
 * - rainPipes, snowPipes, stormPipes, blizzardPipes, nightPipes, headwindPipes: tuberías pasadas así.
 * - fogStreak: tuberías seguidas dentro de la misma niebla.
 * - hurricanes, shieldSaves: huracanes superados de principio a fin y choques parados con el escudo.
 * - giantSmashes, turboPipes: tuberías rotas o pasadas mientras dura un gigante o un turbo.
 * - powerUpsAtOnce, powerUpTypes: power-ups llevados a la vez y tipos distintos recogidos.
 * - scoreWithoutCoins, scoreWithoutPowerUps: puntos hasta recoger la primera moneda o power-up.
 *
 * Se acumulan entre partidas totalCoins, totalPipes y games. `purchases` lo apunta la tienda.
 */
export class RunProgress {
  constructor(achievements, world) {
    this.achievements = achievements;
    this.world = world;
    this.hasStarted = false;
    this.time = 0;
    this.coins = 0;
    this.powerUpTypes = new Set();
    this.pipes = { rainPipes: 0, snowPipes: 0, stormPipes: 0, blizzardPipes: 0, nightPipes: 0, headwindPipes: 0 };
    this.fogStreak = 0;
    this.turboPipes = 0;
    this.giantSmashes = 0;
    this.shieldSaves = 0;
    this.hurricanes = 0;
    this.isInHurricane = false;
  }

  /** Se llama en cada fotograma mientras se juega. */
  update(dt) {
    const { achievements, world } = this;
    if (!this.hasStarted) achievements.add('games');
    this.hasStarted = true;
    const previousSecond = Math.floor(this.time);
    this.time += dt;
    if (Math.floor(this.time) > previousSecond) achievements.record({ flightTime: Math.floor(this.time) });

    if (world.weather.levels.fog < MIN_LEVELS.fog) this.fogStreak = 0;
    if (!world.powerUps.has('turbo')) this.turboPipes = 0;
    if (!world.powerUps.has('giant')) this.giantSmashes = 0;
    this.#watchHurricane();
  }

  passPipe(score) {
    const { achievements, pipes, world } = this;
    const { levels, wind } = world.weather;
    const isSnowing = levels.snow >= MIN_LEVELS.snow;
    if (levels.rain >= MIN_LEVELS.rain) pipes.rainPipes += 1;
    if (levels.lightning >= MIN_LEVELS.lightning) pipes.stormPipes += 1;
    if (isSnowing) pipes.snowPipes += 1;
    if (isSnowing && Math.abs(wind) >= MIN_WIND) pipes.blizzardPipes += 1;
    if (wind <= -MIN_WIND) pipes.headwindPipes += 1;
    if (isNight(world.background.dayCycle.hour)) pipes.nightPipes += 1;
    if (levels.fog >= MIN_LEVELS.fog) this.fogStreak += 1;
    if (world.powerUps.has('turbo')) this.turboPipes += 1;

    achievements.add('totalPipes');
    achievements.record({
      score,
      ...pipes,
      fogStreak: this.fogStreak,
      turboPipes: this.turboPipes,
      scoreWithoutCoins: this.coins === 0 ? score : 0,
      scoreWithoutPowerUps: this.powerUpTypes.size === 0 ? score : 0,
    });
  }

  collectCoin(value) {
    this.coins += value;
    this.achievements.add('totalCoins', value);
    this.achievements.record({ runCoins: this.coins });
  }

  collectPowerUp(type) {
    this.powerUpTypes.add(type);
    this.achievements.record({
      powerUpTypes: this.powerUpTypes.size,
      powerUpsAtOnce: this.world.powerUps.timeLeft.size,
    });
  }

  smashPipe() {
    this.giantSmashes += 1;
    this.achievements.record({ giantSmashes: this.giantSmashes });
  }

  breakShield() {
    this.shieldSaves += 1;
    this.achievements.record({ shieldSaves: this.shieldSaves });
  }

  /** Un huracán cuenta si ha llegado a soplar del todo y se ha calmado. */
  #watchHurricane() {
    const strength = getHurricane(this.world.weather.wind);
    if (strength >= 1) {
      this.isInHurricane = true;
    } else if (strength === 0 && this.isInHurricane) {
      this.isInHurricane = false;
      this.hurricanes += 1;
      this.achievements.record({ hurricanes: this.hurricanes });
    }
  }
}
