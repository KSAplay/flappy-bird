/**
 * Artículos de la tienda, por colección. Los de precio 0 se tienen desde el principio.
 *
 * `mode` indica cuántos se pueden llevar puestos a la vez: siempre uno ('one'), uno o ninguno
 * ('optional') o todos los que se quieran ('many').
 *
 * El índice de cada artículo se guarda en el navegador: los nuevos se añaden siempre al final.
 */
export const CATALOG = Object.freeze({
  /** En el mismo orden que BIRD_FRAMES. */
  birds: {
    mode: 'one',
    items: [
      { name: 'yellow', price: 0 },
      { name: 'blue', price: 25 },
      { name: 'red', price: 50 },
      { name: 'green', price: 50 },
      { name: 'purple', price: 75 },
      { name: 'magenta', price: 75 },
      { name: 'pink', price: 100 },
      { name: 'black', price: 150 },
      { name: 'white', price: 200 },
    ],
  },
  /** En el mismo orden que PIPE_SPRITES. */
  pipes: {
    mode: 'one',
    items: [
      { name: 'green', price: 0 },
      { name: 'red', price: 50 },
      { name: 'orange', price: 100 },
      { name: 'blue', price: 150 },
    ],
  },

  /** Decoración del pájaro: los nombres son los de art/accessories.js. */
  head: {
    mode: 'optional',
    items: [
      { name: 'cap', price: 40 },
      { name: 'beanie', price: 60 },
      { name: 'straw', price: 80 },
      { name: 'topHat', price: 120 },
      { name: 'crown', price: 250 },
      { name: 'helmet', price: 200 },
    ],
  },
  eyes: {
    mode: 'optional',
    items: [
      { name: 'glasses', price: 40 },
      { name: 'sunglasses', price: 80 },
      { name: 'mask', price: 100 },
    ],
  },
  neck: {
    mode: 'optional',
    items: [
      { name: 'bowTie', price: 40 },
      { name: 'scarf', price: 70 },
      { name: 'tie', price: 90 },
    ],
  },
  umbrella: {
    mode: 'optional',
    items: [
      { name: 'redUmbrella', price: 100 },
      { name: 'clearUmbrella', price: 130 },
      { name: 'rainbowUmbrella', price: 180 },
    ],
  },

  /** Decoración del fondo: suelos y arbustos, en el orden de art/grounds.js y art/bushes.js. */
  grounds: {
    mode: 'one',
    items: [
      { name: 'meadow', price: 0 },
      { name: 'beach', price: 80 },
      { name: 'forest', price: 100 },
      { name: 'cobbles', price: 120 },
      { name: 'desert', price: 150 },
    ],
  },
  bushes: {
    mode: 'one',
    items: [
      { name: 'hedge', price: 0 },
      { name: 'flowers', price: 80 },
      { name: 'pines', price: 100 },
      { name: 'mushrooms', price: 120 },
      { name: 'palms', price: 150 },
    ],
  },
  /** Los nombres son los de world/scenery.js. */
  extras: {
    mode: 'many',
    items: [
      { name: 'lamp', price: 120 },
      { name: 'boats', price: 100 },
      { name: 'birds', price: 80 },
      { name: 'balloon', price: 150 },
      { name: 'bench', price: 60 },
    ],
  },
});

/** Pestañas de la tienda y las colecciones que se ven en cada una. */
export const SHOP_TABS = Object.freeze([
  { name: 'birds', collections: ['birds'] },
  { name: 'pipes', collections: ['pipes'] },
  { name: 'outfit', collections: ['head', 'eyes', 'neck', 'umbrella'] },
  { name: 'decor', collections: ['grounds', 'bushes', 'extras'] },
]);
