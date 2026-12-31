/**
 * Colores del paisaje en las 12 horas del ciclo, tomados del diseño de Affinity.
 *
 * - sky: 9 colores repartidos desde lo alto del cielo hasta el horizonte.
 * - sea: color base del mar. `seaGlow` (0 a 1) indica cuánto brillan sus crestas.
 * - bushes: contorno, zona clara, transición y zona oscura.
 * - clouds: cuerpo y brillo.
 * - light: luz que reciben tuberías, suelo y pájaro; con blanco conservan sus colores.
 */
export const DAY_PALETTES = Object.freeze([
  {
    // 0 · Noche
    sky: ['#211e69', '#2a1e6a', '#341e6b', '#391f68', '#3c2065', '#3c2260', '#39245a', '#2f2653', '#292750'],
    sea: '#151f4b',
    seaGlow: 0.42,
    bushes: ['#131a24', '#192d28', '#142c29', '#122629'],
    clouds: ['#321958', '#4a2c76'],
    light: '#7b86dc',
  },
  {
    // 1 · Primer amanecer
    sky: ['#1a237f', '#33227d', '#4d2279', '#682276', '#852668', '#aa2e56', '#a33d61', '#a24c68', '#b45a61'],
    sea: '#73385b',
    seaGlow: 0.6,
    bushes: ['#4a1a1c', '#8c5e10', '#704a0c', '#553f11'],
    clouds: ['#bb3e68', '#dc6f8d'],
    light: '#b68fb8',
  },
  {
    // 2 · Amanecer
    sky: ['#212de4', '#402de1', '#6a2dd8', '#972ecd', '#bc37a4', '#d44487', '#d158a5', '#d27fa9', '#e69d9c'],
    sea: '#985092',
    seaGlow: 0.8,
    bushes: ['#6f2a2a', '#d1a713', '#a98a10', '#8d6917'],
    clouds: ['#ee4c98', '#fb9ac5'],
    light: '#e6b0b8',
  },
  {
    // 3 · Mañana
    sky: ['#46b9ff', '#46b9ff', '#46b9ff', '#46b9ff', '#57b6ff', '#6ab7ff', '#83bfff', '#98c8f9', '#cad5e7'],
    sea: '#5a7bde',
    seaGlow: 1,
    bushes: ['#524740', '#b4d229', '#74c227', '#668b2a'],
    clouds: ['#dee1ff', '#f0fcfa'],
    light: '#f8f1ea',
  },
  {
    // 4 · Día
    sky: ['#66dbff', '#66dbff', '#66dbff', '#66dbff', '#66dbff', '#69dcff', '#81e2ff', '#96e8ff', '#c2effc'],
    sea: '#509aff',
    seaGlow: 1,
    bushes: ['#4c5450', '#b7e83e', '#73d735', '#61a03c'],
    clouds: ['#dee1ff', '#f0fcfa'],
    light: '#ffffff',
  },
  {
    // 5 · Mediodía
    sky: ['#85e2ff', '#85e2ff', '#85e2ff', '#85e2ff', '#85e2ff', '#85e2ff', '#85e2ff', '#9ae7fe', '#cdf0fb'],
    sea: '#5ca6ff',
    seaGlow: 1,
    bushes: ['#454965', '#d0ff4f', '#8cf943', '#83cb53'],
    clouds: ['#dee1ff', '#f0fcfa'],
    light: '#ffffff',
  },
  {
    // 6 · Primera tarde
    sky: ['#66dbff', '#66dbff', '#66dbff', '#66dbff', '#66dbff', '#66dbff', '#70deff', '#8de6ff', '#c2effc'],
    sea: '#509aff',
    seaGlow: 1,
    bushes: ['#4c5850', '#b8e93f', '#79dc38', '#67a83f'],
    clouds: ['#dee1ff', '#f0fcfa'],
    light: '#fffdf4',
  },
  {
    // 7 · Tarde
    sky: ['#4674e5', '#6473e1', '#8275d9', '#8a76d2', '#937dc7', '#9b8abe', '#a29cc5', '#aab1d5', '#cbc9db'],
    sea: '#6279dc',
    seaGlow: 0.97,
    bushes: ['#5d3a36', '#bed52b', '#7ec425', '#718f2c'],
    clouds: ['#e49fce', '#fad6ec'],
    light: '#ffe9d6',
  },
  {
    // 8 · Atardecer
    sky: ['#7c139b', '#8c1579', '#9d1759', '#af184e', '#c71a49', '#d31f46', '#d62f34', '#d2472d', '#e5602f'],
    sea: '#79304f',
    seaGlow: 0.75,
    bushes: ['#4c1f1c', '#b0960d', '#7f8a0c', '#58580e'],
    clouds: ['#f0332a', '#fb7a5a'],
    light: '#f2a98c',
  },
  {
    // 9 · Anochecer
    sky: ['#3b107f', '#431373', '#51156f', '#5d146b', '#64175a', '#6a1e57', '#6a2556', '#6d315b', '#7a3c60'],
    sea: '#3d1f65',
    seaGlow: 0.5,
    bushes: ['#2c1420', '#62510e', '#42470c', '#30330e'],
    clouds: ['#532165', '#743b85'],
    light: '#a67eb4',
  },
  {
    // 10 · Primera noche
    sky: ['#1c0e71', '#22126f', '#2c1478', '#361276', '#351464', '#381b61', '#382165', '#3d2870', '#412a76'],
    sea: '#281a6d',
    seaGlow: 0.42,
    bushes: ['#1e0a14', '#483b0e', '#27370a', '#22270e'],
    clouds: ['#321a58', '#4a2c76'],
    light: '#7f82d6',
  },
  {
    // 11 · Noche cerrada
    sky: ['#1e1a52', '#211a5b', '#231a68', '#221a61', '#221a5e', '#221a5e', '#241b5d', '#261c53', '#271c47'],
    sea: '#1f1871',
    seaGlow: 0.42,
    bushes: ['#1a0a18', '#3a310d', '#1e2b0a', '#19220d'],
    clouds: ['#321a58', '#4a2c76'],
    light: '#757fda',
  },
]);

/**
 * Capas de brillo del mar: color que tienen en mar.png y cuánto suman
 * al color base (rojo, verde, azul) cuando `seaGlow` vale 1.
 */
export const SEA_LAYERS = Object.freeze([
  { source: '#5ca6ff', add: [0, 0, 0] },
  { source: '#77bcff', add: [28, 27, 0] },
  { source: '#8ddbff', add: [49, 60, 0] },
  { source: '#a3fafe', add: [71, 95, 0] },
  { source: '#aaf6f5', add: [79, 90, -14] },
  { source: '#bfffda', add: [101, 101, -43] },
]);

/** Colores originales de arbustos.png y nubes.png, en el mismo orden que las paletas. */
export const BUSH_SOURCE_COLORS = Object.freeze(['#454965', '#d0ff4f', '#8cf943', '#83cb53']);
export const CLOUD_SOURCE_COLORS = Object.freeze(['#dee1ff', '#f0fcfa']);
