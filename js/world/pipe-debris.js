import { DESIGN, PIPES } from '../config.js';
import { parseHex, toCss } from '../core/color.js';
import { pickRandom, randomBetween } from '../core/math.js';
import { PIPE_COLORS } from '../data/colors.js';

/** Un trozo por cada tantos píxeles de largo, y como máximo. */
const LENGTH_PER_CHUNK = 3;
const MAX_CHUNKS = 46;

/** Hace saltar en trozos la tubería que rompe el pájaro gigante. `lighting` da el color de la hora. */
export function scatterPipe(particles, lighting, { pair, part }, { pipeColor, topEdge }) {
  const isTop = part === 'top';
  const start = isTop ? Math.max(topEdge, 0) : pair.center + PIPES.GAP / 2;
  const end = isTop ? pair.center - PIPES.GAP / 2 : DESIGN.GROUND_Y;
  const colors = PIPE_COLORS[pipeColor].map((color) => toCss(lighting.apply(parseHex(color))));
  const count = Math.min(Math.round((end - start) / LENGTH_PER_CHUNK), MAX_CHUNKS);
  for (let i = 0; i < count; i++) {
    particles.emit({
      x: pair.x + Math.random() * PIPES.WIDTH,
      y: randomBetween(start, end),
      vx: randomBetween(20, 170),
      vy: randomBetween(-130, 60),
      gravity: 420,
      life: randomBetween(0.5, 1.1),
      color: pickRandom(colors),
      width: pickRandom([2, 3, 4, 5]),
      height: pickRandom([2, 3, 4]),
    });
  }
}
