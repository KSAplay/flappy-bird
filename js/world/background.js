import { DAY_CYCLE, DESIGN } from '../config.js';
import { BUSH_SOURCE_COLORS, CLOUD_SOURCE_COLORS, SEA_LAYERS } from '../data/day-palettes.js';
import { Celestial } from './celestial.js';
import { CloudField } from './cloud-field.js';
import { DayCycle } from './day-cycle.js';
import { Lighting } from './lighting.js';
import { indexByPalette, RecoloredSheet } from './recolored-sheet.js';
import { Sea } from './sea.js';
import { Sky } from './sky.js';
import { Weather } from './weather/weather.js';

/** Altura de cada franja respecto a la superficie del suelo. */
const SEA_OFFSET = 173 - DESIGN.GROUND_Y;
const BUSHES_OFFSET = 182 - DESIGN.GROUND_Y;
/** El cielo baja un poco por detrás de las crestas del mar. */
const SKY_OVERLAP = 1;
/** Fracción de la velocidad del suelo a la que se mueven los arbustos. */
const BUSHES_PARALLAX = 0.25;

/** Nubes extra que cierran el cielo cuando empeora el tiempo, y desde qué cobertura aparecen. */
const STORM_CLOUDS = { spacing: 42, depth: 0.45 };
const STORM_CLOUDS_FROM = 0.2;

/** Paisaje completo: cielo, astros, nubes, mar, arbustos y suelo, con el ciclo de día, su luz y el clima. */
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
      bushes: new RecoloredSheet(images.bushes, indexByPalette(BUSH_SOURCE_COLORS)),
      clouds: new RecoloredSheet(images.clouds, indexByPalette(CLOUD_SOURCE_COLORS)),
    };
    // A partir de aquí, esos nombres apuntan a las versiones recoloreadas.
    for (const [name, sheet] of Object.entries(this.sheets)) images[name] = sheet.canvas;
    this.lighting = new Lighting(images);
    this.weather = new Weather(images, weatherOptions);

    this.groundSprite = { sheet: 'worldGround', x: 0, y: 0, w: images.ground.width, h: images.ground.height };
    this.bushSprite = { sheet: 'bushes', x: 0, y: 0, w: images.bushes.width, h: -BUSHES_OFFSET };
    this.groundDistance = 0;
    this.refreshTimer = 0;
  }

  resize(view) {
    this.view = view;
    this.groundY = DESIGN.GROUND_Y + view.top;
    const horizonY = this.groundY + SEA_OFFSET;
    this.celestial.resize(view.width, horizonY);
    this.clouds.resize(view.width, this.groundY);
    this.stormClouds.resize(view.width, this.groundY);
    this.weather.resize(view.width, this.groundY, horizonY);
    this.#refreshColors();
  }

  /** `speed` es la velocidad del suelo; con 0 solo siguen vivos las nubes, el mar, la hora y el clima. */
  update(dt, speed, allowsGusts = false) {
    const distance = speed * dt;
    this.groundDistance += distance;
    this.celestial.update(dt);
    this.clouds.update(dt, distance);
    this.stormClouds.update(dt, distance);
    this.sea.update(dt, distance);
    this.weather.update(dt, distance, allowsGusts);

    this.dayCycle.advance(dt);
    this.refreshTimer += dt;
    if (this.refreshTimer >= DAY_CYCLE.REFRESH_TIME) this.#refreshColors();
  }

  /** Dibuja todo menos el suelo, que va por delante de las tuberías. */
  drawScenery(graphics) {
    const { width } = this.view;
    this.sky.draw(graphics, width);
    this.celestial.draw(graphics, this.dayCycle.hour, this.weather.clarity);
    this.weather.lightning.drawBolt(graphics);
    this.#drawStormClouds(graphics);
    this.clouds.draw(graphics);
    this.sea.draw(graphics, this.groundY + SEA_OFFSET, width);
    const bushesY = this.groundY + BUSHES_OFFSET;
    this.#drawStrip(graphics, this.bushSprite, bushesY, this.groundDistance * BUSHES_PARALLAX);
    this.weather.drawBehind(graphics);
  }

  drawGround(graphics) {
    const { width, height } = this.view;
    const { surfaces } = this.weather;
    this.#drawStrip(graphics, this.groundSprite, this.groundY, this.groundDistance);
    this.#drawStrip(graphics, surfaces.groundSprite, this.groundY + surfaces.groundOffset, this.groundDistance);

    // En pantallas altas la arena continúa por debajo del dibujo.
    const spriteEnd = this.groundY + this.groundSprite.h;
    if (spriteEnd < height) graphics.rect(this.lighting.sandColor, 0, spriteEnd, width, height - spriteEnd);
  }

  #drawStormClouds(graphics) {
    const alpha = (this.weather.levels.clouds - STORM_CLOUDS_FROM) / (1 - STORM_CLOUDS_FROM);
    if (alpha > 0) graphics.faded(alpha, () => this.stormClouds.draw(graphics));
  }

  #drawStrip(graphics, sprite, y, distance) {
    const start = -(distance % sprite.w);
    for (let x = start; x < this.view.width; x += sprite.w) graphics.sprite(sprite, x, y);
  }

  #refreshColors() {
    this.refreshTimer = 0;
    const { weather, lighting } = this;
    const colors = weather.applyTo(this.dayCycle.getColors());
    this.sky.setColors(colors.sky, this.groundY + SEA_OFFSET + SKY_OVERLAP);
    this.sea.setColors(colors.sea);
    for (const [name, sheet] of Object.entries(this.sheets)) sheet.setColors(colors[name]);
    lighting.refresh(colors, this.dayCycle.hour, { clarity: weather.clarity, wetness: weather.surfaces.wetness });
    weather.refresh(colors, lighting);
  }
}
