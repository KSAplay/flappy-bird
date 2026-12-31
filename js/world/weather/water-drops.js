import { randomBetween } from '../../core/math.js';

/** Gotas sueltas que comparten las tuberías y la decoración del fondo. */

const DRIP_GRAVITY = 260;
const SPLASH_GRAVITY = 200;

/** Repite `action` unas `rate` veces por segundo de media, en momentos al azar. */
export function repeatAtRate(rate, dt, action) {
  const expected = rate * dt;
  let times = Math.floor(expected);
  if (Math.random() < expected - times) times += 1;
  for (let i = 0; i < times; i++) action();
}

/** Gota que rebota al caer sobre algo. `parallax` es la parte del avance del suelo a la que se mueve. */
export function splash(particles, { x, y, color, parallax }) {
  const side = Math.random() < 0.5 ? -1 : 1;
  particles.emit({
    x,
    y: y - 1,
    vx: side * randomBetween(8, 24),
    vy: -randomBetween(18, 38),
    gravity: SPLASH_GRAVITY,
    life: 0.25,
    color,
    parallax,
  });
}

/** Gota que se descuelga de un borde y cae hasta `floor`, `life` segundos como mucho. */
export function drip(particles, { x, y, color, parallax, floor, life }) {
  particles.emit({ x, y, gravity: DRIP_GRAVITY, life, color, height: 2, floor, parallax });
}
