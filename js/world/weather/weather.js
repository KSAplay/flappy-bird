import { mixColors, parseHex, toCss } from '../../core/color.js';
import { BIRD_SNOW } from '../bird-coating.js';
import { FlyingLeaves } from './flying-leaves.js';
import { Fog } from './fog.js';
import { Forecast } from './forecast.js';
import { Lightning } from './lightning.js';
import { Precipitation } from './precipitation.js';
import { createSnowSheet } from './snow-caps.js';
import { Surfaces } from './surfaces.js';
import { applyWeather } from './weather-colors.js';
import { applyWind, getHurricane } from './wind.js';
import { WindLines } from './wind-lines.js';

const RAIN = parseHex('#e2f2ff');
const SNOW = parseHex('#ffffff');
const SNOW_SHADE = parseHex('#c6d6f0');
const WATER = parseHex('#8fc4ee');
const LEAVES = Object.freeze(['#5f9e36', '#8a5a2b', '#a8b03c'].map(parseHex));
/** Filas que baja la nieve en los dibujos pequeños: con más, los taparía. */
const THIN_SNOW = Object.freeze({ depths: [1, 1, 2] });
/** Cuánto oscurece la noche la lluvia y la nieve: no del todo, para que se sigan viendo. */
const EXPOSURE = 0.6;

/** Con algo más de la mitad del cielo cubierto ya no se ve el sol. */
const CLOUD_OPACITY = 1.6;

/** Reúne los fenómenos del tiempo y los coordina. Trabaja en coordenadas de la vista. */
export class Weather {
  /** `options`: { reducedMotion, onThunder }. */
  constructor(images, options) {
    this.forecast = new Forecast();
    this.lightning = new Lightning(options);
    this.surfaces = new Surfaces(images);
    this.precipitation = new Precipitation();
    this.windLines = new WindLines();
    this.leaves = new FlyingLeaves();
    this.fog = new Fog();
    /** Nieve sobre el pájaro y lo que lleva puesto, y sobre los adornos del fondo. */
    this.birdSnowSheets = [addSnowSheet(images, 'birds', BIRD_SNOW), addSnowSheet(images, 'accessories', THIN_SNOW)];
    this.scenerySnowSheet = addSnowSheet(images, 'scenery', THIN_SNOW);
  }

  /** Fuerza de cada fenómeno, de 0 a 1. */
  get levels() {
    return this.forecast.levels;
  }

  /** Viento: negativo en contra y positivo a favor. El fuerte vale 1, y el huracán, más. */
  get wind() {
    return this.forecast.wind;
  }

  /** Aplica el viento que hará dentro de `seconds` a la velocidad y a la separación: { speed, spacing }. */
  applyWind(motion, seconds = 0) {
    return applyWind(this.forecast.getWindIn(seconds), motion);
  }

  /** Lo despejado que está el cielo, de 0 a 1: decide si se ven el sol, la luna y sus sombras. */
  get clarity() {
    const { clouds, fog } = this.levels;
    return Math.max(0, 1 - clouds * CLOUD_OPACITY) * (1 - fog * 0.5);
  }

  /** Volumen de cada sonido de ambiente, de 0 a 1. */
  get sound() {
    const { levels, wind } = this;
    return { rain: levels.rain, wind: Math.min(Math.abs(wind), 1), hurricane: getHurricane(wind) };
  }

  resize({ width, height }, groundY, horizonY) {
    this.horizonY = horizonY;
    this.precipitation.resize(width, groundY);
    this.lightning.resize(width, horizonY);
    this.windLines.resize(width, groundY);
    this.leaves.resize(width, groundY);
    this.fog.resize(width, height, groundY);
  }

  /** `distance` es lo que ha avanzado el suelo. */
  update(dt, distance) {
    this.forecast.update(dt);
    const { levels, wind } = this;
    this.lightning.update(dt, levels.lightning);
    this.surfaces.update(dt, levels);
    this.precipitation.update(dt, distance, levels, wind);
    this.windLines.update(dt, wind);
    this.leaves.update(dt, getHurricane(wind));
    this.fog.update(dt, distance, levels.fog);
  }

  /** Colores del paisaje con el clima aplicado. */
  applyTo(colors) {
    return applyWeather(colors, this.levels, this.surfaces.snow);
  }

  /** Recalcula los colores del agua y de la nieve. */
  refresh(colors, lighting) {
    const rain = lighting.apply(RAIN, EXPOSURE);
    const snow = lighting.apply(SNOW, EXPOSURE);
    const snowShade = lighting.apply(SNOW_SHADE, EXPOSURE);
    const water = mixColors(colors.sky.at(-3), lighting.apply(WATER), 0.5);
    /** Colores de las partículas de agua y nieve. */
    this.rainColor = toCss(rain);
    this.snowColor = toCss(snow);
    /** La nieve posada y su sombra, como [rojo, verde, azul]. */
    this.snowTones = [snow, snowShade];
    this.precipitation.setColors({ rain: this.rainColor, snow: this.snowColor });
    this.surfaces.repaint({
      snow,
      snowShade,
      water,
      waterGlint: mixColors(water, SNOW, 0.45),
    });
    this.scenerySnowSheet.setColors(this.snowTones);
    // A la del pájaro también la alumbra el foco del casco.
    const birdExposure = EXPOSURE * (1 - lighting.birdLampLevel);
    const birdSnowTones = [SNOW, SNOW_SHADE].map((color) => lighting.apply(color, birdExposure));
    for (const sheet of this.birdSnowSheets) sheet.setColors(birdSnowTones);
    this.leaves.setColors(LEAVES.map((color) => toCss(lighting.apply(color, EXPOSURE))));
    this.fog.color = toCss(colors.mist);
  }

  /** Lo que queda detrás de las tuberías. */
  drawBehind(graphics) {
    this.fog.drawBehind(graphics, this.levels.fog);
    this.precipitation.draw(graphics, false);
    this.lightning.drawFlash(graphics, this.precipitation.groundY);
  }

  /** Lo que pasa por delante de la partida. */
  drawInFront(graphics) {
    this.precipitation.draw(graphics, true);
    this.precipitation.drawBlizzard(graphics);
    this.leaves.draw(graphics);
    this.windLines.draw(graphics);
    this.fog.drawInFront(graphics, this.levels.fog);
  }
}

/** Añade a `images` la hoja con la nieve de otra, con el mismo nombre acabado en «Snow», y la devuelve. */
function addSnowSheet(images, name, options) {
  const sheet = createSnowSheet(images[name], options);
  images[`${name}Snow`] = sheet.canvas;
  return sheet;
}
