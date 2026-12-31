/**
 * Artículos de la tienda. El índice de cada artículo es también el de su sprite
 * en BIRD_FRAMES o PIPE_SPRITES. Los de precio 0 se tienen desde el principio.
 */
export const BIRD_CATALOG = Object.freeze([
  { name: 'amarillo', price: 0 },
  { name: 'azul', price: 25 },
  { name: 'rojo', price: 50 },
  { name: 'verde', price: 50 },
  { name: 'morado', price: 75 },
  { name: 'magenta', price: 75 },
  { name: 'rosa', price: 100 },
  { name: 'negro', price: 150 },
  { name: 'blanco', price: 200 },
]);

export const PIPE_CATALOG = Object.freeze([
  { name: 'verde', price: 0 },
  { name: 'roja', price: 50 },
  { name: 'naranja', price: 100 },
  { name: 'azul', price: 150 },
]);
