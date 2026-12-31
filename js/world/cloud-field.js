import { CLOUDS } from '../data/sprites.js';

/** Fracción de la velocidad del suelo, y viento propio en píxeles por segundo. */
const PARALLAX = 0.06;
const WIND = 1.5;
const MAX_GAP = 40;
/** Margen superior y distancia mínima al suelo. */
const TOP_MARGIN = 4;
const GROUND_MARGIN = 88;

/** Nubes que cruzan el cielo sin repetir forma hasta usarlas todas. */
export class CloudField {
  /** Una nube por cada `spacing` píxeles de ancho; `depth` (0 a 1) es la parte del cielo que ocupan. */
  constructor({ spacing = 70, depth = 1 } = {}) {
    this.spacing = spacing;
    this.depth = depth;
    this.clouds = [];
    this.nextShape = Math.floor(Math.random() * CLOUDS.length);
  }

  /** Añade las nubes que falten para cubrir el ancho visible. */
  resize(viewWidth, groundY) {
    this.viewWidth = viewWidth;
    this.groundY = groundY;
    const count = Math.ceil(viewWidth / this.spacing) + 1;
    this.clouds.length = Math.min(this.clouds.length, count);
    while (this.clouds.length < count) {
      this.clouds.push(this.#createCloud(this.clouds.length * this.spacing + Math.random() * MAX_GAP - this.spacing / 2));
    }
    for (const cloud of this.clouds) cloud.y = this.#getHeight(cloud);
  }

  update(dt, distance) {
    for (const cloud of this.clouds) {
      cloud.x -= distance * PARALLAX + WIND * dt;
      if (cloud.x + cloud.sprite.w < 0) this.#recycle(cloud);
    }
  }

  draw(graphics) {
    for (const cloud of this.clouds) {
      if (cloud.x < this.viewWidth) graphics.sprite(cloud.sprite, cloud.x, cloud.y);
    }
  }

  #createCloud(x) {
    // El paso 3 recorre las 7 formas alternando grandes y pequeñas.
    this.nextShape = (this.nextShape + 3) % CLOUDS.length;
    const cloud = { sprite: CLOUDS[this.nextShape], x, altitude: Math.random() * this.depth };
    cloud.y = this.#getHeight(cloud);
    return cloud;
  }

  /** Vuelve a colocar una nube a la derecha, detrás de la última. */
  #recycle(cloud) {
    const lastX = Math.max(this.viewWidth, ...this.clouds.map((other) => other.x + this.spacing * 0.6));
    Object.assign(cloud, this.#createCloud(lastX + Math.random() * MAX_GAP));
  }

  #getHeight(cloud) {
    const lowest = this.groundY - GROUND_MARGIN - cloud.sprite.h;
    return Math.round(TOP_MARGIN + cloud.altitude * (lowest - TOP_MARGIN));
  }
}
