import { cropSprite } from '../core/pixels.js';
import { SCENERY_SPRITES as sprites } from '../data/scenery.js';
import { CATALOG } from '../data/shop-catalog.js';
import { BIRD_FRAMES, BUSH_STRIPS, GROUND_STRIPS, TREE_SAMPLES } from '../data/sprites.js';
import { drawAccessory, isWornBehind } from '../world/bird-outfit.js';

/** Altura del centro del pájaro que enseña los accesorios; con sombrilla baja para que quepa. */
const BIRD_Y = 20;
const BIRD_WITH_UMBRELLA_Y = 25;
/** Lo que se adelanta el pájaro cuando el accesorio le sale por detrás, para que quepan los dos. */
const BIRD_WITH_TRAIL_SHIFT = 4;

/** Dibujos que enseñan cada adorno del fondo, con su posición dentro de la muestra. */
const EXTRA_SAMPLES = Object.freeze({
  lamp: [{ sprite: sprites.lamp, x: 10, y: 0 }],
  bench: [{ sprite: sprites.bench, x: 6, y: 16 }],
  boats: [{ sprite: sprites.sailboat, x: 3, y: 4 }],
  birds: [
    { sprite: sprites.gullUp, x: 3, y: 9 },
    { sprite: sprites.gullDown, x: 14, y: 13 },
    { sprite: sprites.gullUp, x: 7, y: 21 },
  ],
  balloon: [{ sprite: sprites.balloon, x: 3, y: 1 }],
  lighthouse: [{ sprite: sprites.lighthouse, x: 7, y: 3 }],
});

/** Trozo de cada tira de arbustos en el que se ve una mata entera, en el orden de BUSH_STRIPS. */
const BUSH_SAMPLE = Object.freeze({ width: 30, starts: [0, 234, 0, 173, 296, 288] });
const BUSH_SAMPLES = BUSH_STRIPS.map((strip, i) => {
  return cropSprite(strip, { x: BUSH_SAMPLE.starts[i], y: 0, w: BUSH_SAMPLE.width, h: strip.h });
});

/**
 * Muestra de un artículo de decoración dentro de `area` ({ x, y, w, h }).
 * `birdColor` es el pájaro que se prueba los accesorios.
 */
export function drawSample(graphics, collection, index, area, birdColor) {
  const { name } = CATALOG[collection].items[index];
  if (collection === 'extras') {
    for (const { sprite, x, y } of EXTRA_SAMPLES[name]) graphics.sprite(sprite, area.x + x, area.y + y);
  } else if (collection === 'grounds') {
    graphics.sprite({ ...GROUND_STRIPS[index], w: area.w, h: area.h }, area.x, area.y);
  } else if (collection === 'trees') {
    drawPlants(graphics, TREE_SAMPLES[index], area);
  } else if (collection === 'hedges') {
    drawPlants(graphics, BUSH_SAMPLES[index], area);
  } else {
    drawFitting(graphics, name, area, { birdColor, isUmbrella: collection === 'umbrella' });
  }
}

/** Dibujo de vegetación, tan ancho como la muestra, apoyado en el borde de abajo. */
function drawPlants(graphics, sprite, area) {
  graphics.sprite(sprite, area.x, area.y + area.h - sprite.h);
}

/** El pájaro con el accesorio puesto. */
function drawFitting(graphics, name, area, { birdColor, isUmbrella }) {
  const bird = BIRD_FRAMES[birdColor][1];
  const hasTrail = isWornBehind(name);
  const isBehind = isUmbrella || hasTrail;
  const x = area.x + area.w / 2 + (hasTrail ? BIRD_WITH_TRAIL_SHIFT : 0);
  const y = area.y + (isUmbrella ? BIRD_WITH_UMBRELLA_Y : BIRD_Y);
  graphics.translated(x, y, () => {
    if (isBehind) drawAccessory(graphics, name);
    graphics.sprite(bird, -bird.w / 2, -bird.h / 2);
    if (!isBehind) drawAccessory(graphics, name);
  });
}
