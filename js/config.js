/**
 * Constantes del juego. Las distancias están en píxeles lógicos (el diseño base mide 144×256),
 * los tiempos en segundos y las velocidades en píxeles lógicos por segundo.
 */

/** Pantalla base sobre la que están diseñadas todas las posiciones. */
export const DESIGN = Object.freeze({
  WIDTH: 144,
  HEIGHT: 256,
  GROUND_Y: 205,
  /** Parte del alto sobrante que se convierte en cielo; el resto va al suelo. */
  EXTRA_SKY_RATIO: 0.6,
});

export const BIRD = Object.freeze({
  WIDTH: 17,
  HEIGHT: 12,
  /** Centro del pájaro al empezar la partida. */
  START_X: 45.5,
  START_Y: 92,
  /** Radio de choque: algo menor que el dibujo para que los roces no castiguen. */
  RADIUS: 5.5,
  GRAVITY: 450,
  FLAP_SPEED: -135,
  MAX_FALL_SPEED: 160,
  /** Giro en grados: al aletear salta a FLAP_ANGLE y baja a ROTATION_SPEED hasta MIN_ANGLE. */
  FLAP_ANGLE: 45,
  MAX_VISIBLE_ANGLE: 20,
  MIN_ANGLE: -90,
  ROTATION_SPEED: 140,
  /** Secuencia de fotogramas de las alas y duración de cada uno. */
  FLAP_SEQUENCE: [0, 1, 2, 1],
  FRAME_TIME: 0.09,
});

export const PIPES = Object.freeze({
  WIDTH: 26,
  CAP_HEIGHT: 12,
  /** Alto del hueco entre la tubería de arriba y la de abajo. */
  GAP: 55,
  /** Distancia desde el pájaro hasta la primera pareja. */
  FIRST_DISTANCE: 140,
  /** Límites del centro del hueco y salto máximo entre dos parejas seguidas. */
  MIN_CENTER: 54,
  MAX_CENTER: 150,
  MAX_STEP: 70,
  /** Espacio libre entre dos parejas con el que se permite el salto máximo; con menos, se reduce. */
  FULL_STEP_SPACE: 47,
  /** Distancia por delante del pájaro hasta la que siempre hay parejas creadas. */
  LOOKAHEAD: 300,
});

/**
 * La partida se acelera hasta los 50 puntos y las tuberías se separan a la vez, para que siempre
 * quede tiempo entre una y otra. El máximo se calcula entre NARROW y WIDE según lo que se ve
 * por delante del pájaro: en un móvil las tuberías asoman mucho más tarde que en un ordenador.
 */
export const DIFFICULTY = Object.freeze({
  /** Puntuación en la que deja de aumentar. */
  MAX_AT_SCORE: 50,
  /** Mayor que 1: la velocidad sube más deprisa al principio. */
  EASING: 1.5,
  START_SPEED: 60,
  /** Distancia entre el inicio de una pareja y el de la siguiente. */
  START_SPACING: 84,
  NARROW: Object.freeze({ VISIBLE: 100, MAX_SPEED: 96, MAX_SPACING: 124 }),
  WIDE: Object.freeze({ VISIBLE: 300, MAX_SPEED: 144, MAX_SPACING: 180 }),
  /** Cuánto cambia la velocidad por segundo, para que cada punto no dé un tirón. */
  ACCELERATION: 4,
});

export const COLLECTIBLES = Object.freeze({
  /** Tuberías entre un grupo de monedas y el siguiente, como mínimo y como máximo. */
  PIPES_PER_GROUP: [4, 9],
  /** Monedas de cada grupo. Si no caben todas salen menos, y con menos del mínimo no sale. */
  GROUP_SIZE: [3, 5],
  MIN_GROUP_SIZE: 2,
  /** Distancia entre los centros de dos monedas seguidas, y desde ellos hasta las tuberías. */
  COIN_SPACING: Object.freeze({ MIN: 20, MAX: 26 }),
  PIPE_MARGIN: 9,
  /** Alturas mínima y máxima a las que pueden salir. */
  COIN_HEIGHTS: [26, 184],
  COIN_RADIUS: 6.5,
  COIN_FRAME_TIME: 0.09,
});

/** Power-ups: raros, uno como mucho a la vez y siempre en el centro de un hueco. */
export const POWER_UPS = Object.freeze({
  /** Tuberías entre uno y el siguiente, como mínimo y como máximo: uno cada 25 de media. */
  PIPES_BETWEEN: [18, 32],
  RADIUS: 7,
  /** Segundos que dura cada uno. El escudo no está porque dura hasta el primer choque. */
  DURATIONS: Object.freeze({ giant: 5, glide: 5, magnet: 8 }),
  /** Segundos de protección al terminar, y antelación con la que se avisa del final. */
  GRACE_TIME: 1,
  WARNING_TIME: 1.2,
  /** Parpadeos por segundo de los avisos. */
  BLINK_RATE: 8,
  /** Tamaño del pájaro gigante, y lo que crece o encoge por segundo. */
  GIANT_SIZE: 2,
  GROWTH_SPEED: 5,
  /** Velocidad a la que se coloca el pájaro al planear. */
  GLIDE_SPEED: 230,
  /** Distancia desde la que el imán atrae monedas, y velocidad con que se acercan. */
  MAGNET_RANGE: 78,
  MAGNET_SPEED: 210,
});

/** Sombrilla del pájaro: se abre sola con lluvia o nieve y lo protege. */
export const UMBRELLA = Object.freeze({
  /** Fuerza de la lluvia o de la nieve, de 0 a 1, con la que se abre. */
  MIN_LEVEL: 0.12,
  OPENING_TIME: 0.25,
  /** Parte del empuje del viento que quita. */
  WIND_SHELTER: 0.5,
});

/** Segundos sin adornos en el fondo antes de que salga otro, y espera del que se acaba de elegir. */
export const SCENERY_TIMES = Object.freeze({ INTERVAL: [15, 30], FEATURED: 1 });

/** Medallas de menor a mayor. `sprite` es su nombre en data/sprites.js. */
export const MEDALS = Object.freeze([
  { minScore: 5, sprite: 'medalBronze' },
  { minScore: 10, sprite: 'medalSilver' },
  { minScore: 20, sprite: 'medalGold' },
  { minScore: 50, sprite: 'medalWhite' },
  { minScore: 100, sprite: 'medalCyan' },
]);

export const DAY_CYCLE = Object.freeze({
  DURATION: 120,
  /** Hora (0 a 11) con la que arranca el juego: pleno día. */
  START_HOUR: 4,
  /** Cada cuánto se recalculan los colores del paisaje. */
  REFRESH_TIME: 0.2,
});

export const WEATHER = Object.freeze({
  /** El juego empieza despejado durante este tiempo. */
  FIRST_DURATION: 25,
  MIN_DURATION: 35,
  MAX_DURATION: 60,
  /** Segundos que tarda un clima en convertirse en otro. */
  TRANSITION: 6,
});

/**
 * Viento constante mientras dura un clima. Su nivel va de -1 (en contra) a 1 (a favor):
 * el normal se queda en NORMAL_LEVEL y el fuerte llega hasta el final.
 *
 * SPEED y SPACING multiplican la velocidad y la separación entre tuberías. A favor llegan
 * deprisa y separadas; en contra, despacio y muy juntas.
 */
export const WIND = Object.freeze({
  NORMAL_LEVEL: 0.5,
  TAIL: Object.freeze({ NORMAL: { SPEED: 1.2, SPACING: 1.15 }, STRONG: { SPEED: 1.7, SPACING: 1.6 } }),
  HEAD: Object.freeze({ NORMAL: { SPEED: 0.85, SPACING: 0.85 }, STRONG: { SPEED: 0.65, SPACING: 0.65 } }),
  /** Desplazamiento del pájaro con el viento al máximo, y rapidez con la que cede. */
  MAX_PUSH: 14,
  RESPONSE: 4.5,
  /** Se avisa del próximo hueco si, desde que asoma, tarda menos de estos segundos en llegar. */
  HINT_REACTION_TIME: 1,
  /** Antelación del aviso, en segundos, respecto a la tubería. */
  HINT_LEAD_TIME: 1.1,
});

export const RANKING = Object.freeze({
  SIZE: 10,
  NAME_MAX_LENGTH: 10,
});

export const STORAGE_KEY = 'flappy-bird';
