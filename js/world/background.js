import { DAY_CYCLE, DESIGN } from '../config.js';
import { CLOUD_SOURCE_COLORS, SEA_LAYERS } from '../data/day-palettes.js';
import { Celestial } from './celestial.js';
import { CloudField } from './cloud-field.js';
import { DayCycle } from './day-cycle.js';
import { Lighting } from './lighting.js';
import { NightLights } from './night-lights.js';
import { indexByPalette, RecoloredSheet } from './recolored-sheet.js';
import { Scenery } from './scenery.js';
import { Sea } from './sea.js';
import { Sky } from './sky.js';
import { Terrain } from './terrain.js';
import { DecorWater } from './weather/decor-water.js';
import { Weather } from './weather/weather.js';

/** Altura del mar respecto a la superficie del suelo. */
const SEA_OFFSET = 173 - DESIGN.GROUND_Y;
/** El cielo baja un poco por detrás de las crestas del mar. */
const SKY_OVERLAP = 1;

/** Nubes extra que cierran el cielo cuando empeora el tiempo, y desde qué cobertura aparecen. */
const STORM_CLOUDS = { spacing: 42, depth: 0.45 };
const STORM_CLOUDS_FROM = 0.2;

/** Paisaje completo: cielo, astros, nubes, mar, vegetación y suelo, con el ciclo de día, su luz y el clima. */
export class Background {
  /** `weatherOptions` son las de Weather. */
  constructor(images, weatherOptions) {
    this.dayCycle = new DayCycle();
    this.sky = new Sky();
    this.celestial = new Celestial();
    this.clouds = new CloudField();
    this.stormClouds = new CloudField(STORM_CLOUDS);
    this.sea = new Sea(images.sea);
    this.sheets = {
      sea: new RecoloredSheet(images.sea, indexByPalette(SEA_LAYERS.map((layer) => layer.source))),
      clouds: new RecoloredSheet(images.clouds, indexByPalette(CLOUD_SOURCE_COLORS)),
    };
    // A partir de aquí, esos nombres apuntan a las versiones recoloreadas.
    for (const [name, sheet] of Object.entries(this.sheets)) images[name] = sheet.canvas;
    this.lighting = new Lighting(images);
    this.nightLights = new NightLights();
    this.weather = new Weather(images, weatherOptions);

    this.terrain = new Terrain(images);
    this.scenery = new Scenery(images);
    this.decorWater = new DecorWater();
    this.refreshTimer = 0;
  }

  resize(view) {
    this.view = view;
    this.groundY = DESIGN.GROUND_Y + view.top;
    const horizonY = this.groundY + SEA_OFFSET;
    this.celestial.resize(view.width, horizonY);
    this.clouds.resize(view.width, this.groundY);
    this.stormClouds.resize(view.width, this.groundY);
    this.weather.resize(view, this.groundY, horizonY);
    this.nightLights.resize(view);
    this.terrain.resize(this.groundY);
    this.scenery.resize(view.width, this.groundY);
    this.#refreshColors();
  }

  /**
   * Cambia los elementos elegidos en la tienda, como los da SaveData.
   * `featured` es el adorno que se acaba de elegir, para enseñarlo cuanto antes.
   */
  setDecor(decor, featured) {
    this.terrain.select(decor);
    this.scenery.setExtras(decor.extras, featured);
    this.#refreshColors();
  }

  /** Indica si el pájaro lleva el casco con el foco, que de noche lo alumbra. */
  setBirdLamp(hasLamp) {
    if (this.lighting.hasBirdLamp === hasLamp) return;
    this.lighting.hasBirdLamp = hasLamp;
    this.#refreshColors();
  }

  /** Ofrece a las farolas y los bancos el espacio entre dos tuberías, en coordenadas del diseño. */
  offerSpace(start, end) {
    this.scenery.offerSpace(start + this.view.left, end + this.view.left);
  }

  /**
   * `speed` es la velocidad del suelo; con 0 solo siguen vivos las nubes, el mar, la hora y el clima.
   * `hasPipes` indica que hay una partida en marcha.
   */
  update(dt, speed, hasPipes = false) {
    const distance = speed * dt;
    this.terrain.update(distance);
    this.celestial.update(dt);
    this.clouds.update(dt, distance);
    this.stormClouds.update(dt, distance);
    this.sea.update(dt, distance);
    this.weather.update(dt, distance);
    this.scenery.update(dt, distance, hasPipes);
    this.decorWater.update(dt, distance, this, this.view.width);

    this.dayCycle.advance(dt);
    this.refreshTimer += dt;
    if (this.refreshTimer >= DAY_CYCLE.REFRESH_TIME) this.#refreshColors();
  }

  /** Dibuja todo menos el suelo, que va por delante de las tuberías. */
  drawScenery(graphics) {
    const { width } = this.view;
    const { snow } = this.weather.surfaces;
    this.nightLights.clear();
    this.scenery.addLights(this.nightLights);
    this.sky.draw(graphics, width);
    this.celestial.draw(graphics, this.dayCycle.hour, this.weather.clarity);
    this.weather.lightning.drawBolt(graphics);
    this.#drawStormClouds(graphics);
    this.clouds.draw(graphics);
    this.scenery.draw(graphics, 'sky', snow);
    this.sea.draw(graphics, this.groundY + SEA_OFFSET, width);
    this.scenery.draw(graphics, 'sea', snow);
    this.terrain.drawPlants(graphics, this.view, snow);
    this.weather.drawBehind(graphics);
    this.scenery.draw(graphics, 'ground', snow);
    this.decorWater.draw(graphics);
  }

  drawGround(graphics) {
    this.terrain.drawGround(graphics, this.view, this.weather.surfaces);
  }

  /** Dibuja la luz de las farolas, sin la que se haya tapado después de drawScenery. */
  drawLights(graphics) {
    this.nightLights.draw(graphics);
  }

  #drawStormClouds(graphics) {
    const alpha = (this.weather.levels.clouds - STORM_CLOUDS_FROM) / (1 - STORM_CLOUDS_FROM);
    if (alpha > 0) graphics.faded(alpha, () => this.stormClouds.draw(graphics));
  }

  #refreshColors() {
    this.refreshTimer = 0;
    const { weather, lighting } = this;
    const colors = weather.applyTo(this.dayCycle.getColors());
    this.sky.setColors(colors.sky, this.groundY + SEA_OFFSET + SKY_OVERLAP);
    this.sea.setColors(colors.sea);
    for (const [name, sheet] of Object.entries(this.sheets)) sheet.setColors(colors[name]);
    lighting.refresh(colors, this.dayCycle.hour, { clarity: weather.clarity, wetness: weather.surfaces.wetness });
    this.nightLights.level = lighting.nightLevel;
    this.scenery.lightLevel = lighting.nightLevel;
    weather.refresh(colors, lighting);
    this.terrain.setColors(colors, lighting, weather.snowTones);
  }
}
