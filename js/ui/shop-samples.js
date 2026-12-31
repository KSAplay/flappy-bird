import { SCENERY_SHEET } from '../art/scenery.js';
import { CATALOG } from '../data/shop-catalog.js';
import { BIRD_FRAMES } from '../data/sprites.js';
import { drawAccessory } from '../world/bird-outfit.js';
import { getBushesSheet, getGroundSheet } from '../world/terrain.js';

/** Altura del centro del pájaro que enseña los accesorios; con sombrilla baja para que quepa. */
const BIRD_Y = 20;
const BIRD_WITH_UMBRELLA_Y = 25;
/** Desde qué columna se recortan los arbustos: ahí se ve la parte más vistosa de cada dibujo. */
const BUSHES_CROP_X = 0;

const { sprites } = SCENERY_SHEET;
/** Dibujos que enseñan cada adorno del fondo, con su posición dentro de la muestra. */
const EXTRA_SAMPLES = Object.freeze({
  lamp: [{ sprite: sprites.lamp, x: 11, y: 1 }],
  bench: [{ sprite: sprites.bench, x: 6, y: 16 }],
  boats: [{ sprite: sprites.sailboat, x: 3, y: 9 }],
  birds: [
    { sprite: sprites.gullUp, x: 3, y: 9 },
    { sprite: sprites.gullDown, x: 14, y: 13 },
    { sprite: sprites.gullUp, x: 7, y: 21 },
  ],
  balloon: [{ sprite: sprites.balloon, x: 5, y: 5 }],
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
    graphics.sprite({ sheet: getGroundSheet(index), x: 0, y: 0, w: area.w, h: area.h }, area.x, area.y);
  } else if (collection === 'bushes') {
    drawBushes(graphics, getBushesSheet(index), area);
  } else {
    drawFitting(graphics, name, area, { birdColor, isUmbrella: collection === 'umbrella' });
  }
}

/** Tira de arbustos apoyada en el borde de abajo; la que no cabe se corta por el pie. */
function drawBushes(graphics, sheet, area) {
  const { height } = graphics.images[sheet];
  const h = Math.min(height, area.h);
  graphics.sprite({ sheet, x: BUSHES_CROP_X, y: 0, w: area.w, h }, area.x, area.y + area.h - h);
}

/** El pájaro con el accesorio puesto. */
function drawFitting(graphics, name, area, { birdColor, isUmbrella }) {
  const bird = BIRD_FRAMES[birdColor][1];
  graphics.translated(area.x + area.w / 2, area.y + (isUmbrella ? BIRD_WITH_UMBRELLA_Y : BIRD_Y), () => {
    if (isUmbrella) drawAccessory(graphics, name);
    graphics.sprite(bird, -bird.w / 2, -bird.h / 2);
    if (!isUmbrella) drawAccessory(graphics, name);
  });
}
