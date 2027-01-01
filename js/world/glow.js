/**
 * Halo pequeño de una luz que se ve pero no alumbra, como la del faro o la del casco: color,
 * círculos y destello (velocidad y parte del brillo que pierde).
 */
const GLOW = Object.freeze({
  color: '#ffe9a8',
  halos: [
    { radius: 11, alpha: 0.16 },
    { radius: 6, alpha: 0.26 },
  ],
  pulse: { speed: 1.8, depth: 0.6 },
});

/**
 * Dibuja el halo, que crece y mengua con `time`, alrededor del píxel (x, y). `size` lo amplía.
 * Va con su sprite, y no con las luces de night-lights.js, para quedar en el mismo plano que él.
 */
export function drawGlow(graphics, x, y, time, size = 1) {
  const { color, halos, pulse } = GLOW;
  const brightness = 1 - (pulse.depth * (1 + Math.sin(time * pulse.speed))) / 2;
  for (const { radius, alpha } of halos) {
    graphics.faded(alpha * brightness, () => graphics.disc(color, x, y, Math.round(radius * size)));
  }
}
