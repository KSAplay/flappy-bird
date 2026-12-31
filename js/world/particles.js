/** Máximo de partículas a la vez; las que sobren no se crean. */
const MAX_PARTICLES = 320;

/**
 * Partículas de uno o dos píxeles: salpicaduras, goteo y lo que el pájaro se sacude.
 * Los objetos se crean una sola vez y se reutilizan.
 */
export class Particles {
  /** `floor` es la altura en la que desaparecen, salvo que se indique otra al crearlas. */
  constructor(floor = Infinity) {
    this.floor = floor;
    this.pool = [];
    /** Las primeras `count` están vivas. */
    this.count = 0;
  }

  /**
   * Posición y velocidad en píxeles, `life` en segundos. `parallax` es la parte del avance del
   * mundo que la arrastra: menos de 1 para lo que está lejos.
   */
  emit({ x, y, vx = 0, vy = 0, gravity = 0, life, color, width = 1, height = 1, floor = this.floor, parallax = 1 }) {
    if (this.count >= MAX_PARTICLES) return;
    const particle = (this.pool[this.count] ??= {});
    Object.assign(particle, { x, y, vx, vy, gravity, life, color, width, height, floor, parallax });
    this.count += 1;
  }

  /** `distance` es lo que ha avanzado el mundo. */
  update(dt, distance) {
    for (let i = this.count - 1; i >= 0; i--) {
      const particle = this.pool[i];
      particle.life -= dt;
      particle.vy += particle.gravity * dt;
      particle.x += particle.vx * dt - distance * particle.parallax;
      particle.y += particle.vy * dt;
      if (particle.life <= 0 || particle.y > particle.floor) this.#remove(i);
    }
  }

  draw(graphics) {
    for (let i = 0; i < this.count; i++) {
      const { color, x, y, width, height } = this.pool[i];
      graphics.rect(color, Math.round(x), Math.round(y), width, height);
    }
  }

  /** Ocupa el hueco con la última viva, para no mover todas las demás. */
  #remove(index) {
    this.count -= 1;
    [this.pool[index], this.pool[this.count]] = [this.pool[this.count], this.pool[index]];
  }
}
