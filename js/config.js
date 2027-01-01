/**
 * Constantes del juego. Las distancias están en píxeles lógicos (el diseño base mide 144×256),
 * los tiempos en segundos y las velocidades en píxeles lógicos por segundo.
 */

/** Página del proyecto, a la que llevan los botones pequeños del menú. */
export const REPOSITORY_URL = 'https://github.com/KSAplay/flappy-bird';
/** Dirección para jugar, que sale en la imagen de la puntuación. */
export const GAME_URL = 'https://ksaplay.github.io/flappy-bird/';
/** Guía en inglés, que abre la ayuda del menú en ese idioma: la presentación de index.html está en español. */
export const ENGLISH_GUIDE_URL = 'how-to-play/';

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
  /** Segundos libres entre dos parejas con los que se permite el salto máximo; con menos, se reduce. */
  FULL_STEP_TIME: 0.78,
});

/**
 * La partida se acelera hasta los 30 puntos y las tuberías se separan a la vez, para que siempre
 * quede algo más de un segundo entre una y otra. El máximo se calcula entre NARROW y WIDE según lo que se ve
 * por delante del pájaro: en un móvil las tuberías asoman mucho más tarde que en un ordenador.
 */
export const DIFFICULTY = Object.freeze({
  /** Puntuación en la que deja de aumentar. */
  MAX_AT_SCORE: 30,
  /** Mayor que 1: la velocidad sube más deprisa al principio. */
  EASING: 1.5,
  START_SPEED: 60,
  /** Distancia entre el inicio de una pareja y el de la siguiente. */
  START_SPACING: 84,
  NARROW: Object.freeze({ VISIBLE: 100, MAX_SPEED: 150, MAX_SPACING: 172 }),
  WIDE: Object.freeze({ VISIBLE: 300, MAX_SPEED: 210, MAX_SPACING: 240 }),
  /** Cuánto cambia la velocidad por segundo, para que cada punto no dé un tirón. */
  ACCELERATION: 12,
});

/** Cuenta atrás al salir de la pausa: número en el que empieza y segundos que dura cada uno. */
export const RESUME_COUNTDOWN = Object.freeze({ FROM: 3, STEP_TIME: 0.7 });

export const COLLECTIBLES = Object.freeze({
  /** Tuberías entre un grupo de monedas y el siguiente, como mínimo y como máximo. */
  PIPES_PER_GROUP: [2, 4],
  /** Igual, pero en las tuberías que siguen a un power-up de monedas: así siempre las hay mientras dura. */
  PIPES_PER_GROUP_BOOSTED: [1, 2],
  PIPES_BOOSTED: 9,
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

/** Power-ups: siempre en el centro de un hueco. Se pueden llevar varios a la vez. */
export const POWER_UPS = Object.freeze({
  /** Tuberías entre uno y el siguiente, como mínimo y como máximo: uno cada 7 u 8 de media. */
  PIPES_BETWEEN: [5, 10],
  RADIUS: 7,
  /** Segundos que dura cada uno. El escudo termina antes si se usa en un choque. */
  DURATIONS: Object.freeze({ shield: 20, giant: 8, glide: 8, magnet: 12, turbo: 18, double: 15 }),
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
  /**
   * Distancia desde la que el imán atrae monedas y velocidad con que se acercan. A las dos se suma
   * la velocidad de la partida: la distancia crece lo que se avanza en MAGNET_LEAD_TIME segundos.
   */
  MAGNET_RANGE: 70,
  MAGNET_LEAD_TIME: 0.25,
  MAGNET_SPEED: 180,
  /**
   * Turbo: por cuánto multiplica la velocidad y la separación entre tuberías, velocidad que no
   * supera por sí solo y segundos que tarda en acelerar y en frenar.
   */
  TURBO: Object.freeze({ SPEED: 1.5, SPACING: 0.8, MAX_SPEED: 420, RAMP_TIME: 0.6 }),
  /** Lo que vale cada moneda con el doble de monedas. */
  DOUBLE_VALUE: 2,
});

/** Sombrilla del pájaro: se abre sola con lluvia o nieve y lo protege. */
export const UMBRELLA = Object.freeze({
  /** Fuerza de la lluvia o de la nieve, de 0 a 1, con la que se abre. */
  MIN_LEVEL: 0.12,
  OPENING_TIME: 0.25,
  /** Parte del empuje del viento que quita. */
  WIND_SHELTER: 0.5,
});

export const SCENERY = Object.freeze({
  /** Segundos sin adornos en el fondo antes de que salga otro, y espera del que se acaba de elegir. */
  INTERVAL: [15, 30],
  FEATURED_DELAY: 1,
  /** Distancia mínima entre dos farolas de noche: en un móvil siempre hay una cerca. */
  STREET_LAMP_DISTANCE: 130,
});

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
 * Viento constante, sin ráfagas, que puede ir subiendo de fase mientras dura un clima. Su nivel es
 * negativo en contra y positivo a favor: el normal vale NORMAL_LEVEL; el fuerte, 1, y el huracán,
 * que solo sopla a favor, HURRICANE_LEVEL. Lo que depende de cada clima está en data/weather-types.js.
 *
 * SPEED y SPACING multiplican la velocidad y la separación entre tuberías. A favor llegan
 * deprisa y separadas; en contra, despacio y muy juntas.
 */
export const WIND = Object.freeze({
  NORMAL_LEVEL: 0.5,
  HURRICANE_LEVEL: 1.5,
  /** Probabilidad de que sople a favor. */
  TAIL_CHANCE: 0.7,
  /** Probabilidad de que el viento normal pase a fuerte y de que el fuerte pase a huracán. */
  RISE_CHANCES: Object.freeze({ STRONG: 0.25, HURRICANE: 0.15 }),
  /** Momento en que sube de fase, como parte de la duración del clima. */
  RISE_MOMENT: [0.3, 0.8],
  /** Segundos de cada fase cuando va camino de un huracán, y duración de este. */
  RUSH_TIME: [6, 9],
  HURRICANE_DURATION: [20, 30],
  TAIL: Object.freeze({ NORMAL: { SPEED: 1.2, SPACING: 1.15 }, STRONG: { SPEED: 1.7, SPACING: 1.6 } }),
  HEAD: Object.freeze({ NORMAL: { SPEED: 0.85, SPACING: 0.85 }, STRONG: { SPEED: 0.65, SPACING: 0.65 } }),
  /** El huracán va siempre, como mínimo, al 400 % de la velocidad inicial. CLOUDS es lo que nubla el cielo. */
  HURRICANE: Object.freeze({ SPEED: 2.1, SPACING: 2, MIN_SPEED: 240, MIN_SPACING: 270, CLOUDS: 0.55 }),
  /** Desplazamiento del pájaro con viento fuerte, y rapidez con la que cede. */
  MAX_PUSH: 14,
  RESPONSE: 4.5,
  /** Se avisa del próximo hueco si, desde que asoma, tarda menos de estos segundos en llegar. */
  HINT_REACTION_TIME: 1,
  /** Antelación del aviso, en segundos, respecto a la tubería. */
  HINT_LEAD_TIME: 1.1,
});

/**
 * Momentos de niebla muy densa. Solo llegan con la niebla ya completa, y entre uno y otro se ve
 * como siempre. Los tiempos van en segundos.
 */
export const DENSE_FOG = Object.freeze({
  /** Espera hasta el primero y entre uno y el siguiente. */
  INTERVAL: [8, 14],
  /** Lo que tarda en cerrarse y en abrirse, y lo que aguanta cerrada. */
  RAMP_TIME: 2,
  DURATION: [4, 6],
  /** Opacidad del velo que tapa tuberías y pájaro: deja unas siluetas muy tenues. */
  VEIL_ALPHA: 0.92,
});

/** Modo desarrollador: lo que se puede fijar desde su panel durante una partida. */
export const DEVELOPER = Object.freeze({
  /** Vientos, del más fuerte en contra al más fuerte a favor. `icon` es su nombre en DEVELOPER_ICONS. */
  WINDS: Object.freeze([
    { icon: 'headStrong', level: -1 },
    { icon: 'headNormal', level: -WIND.NORMAL_LEVEL },
    { icon: 'calm', level: 0 },
    { icon: 'tailNormal', level: WIND.NORMAL_LEVEL },
    { icon: 'tailStrong', level: 1 },
    { icon: 'hurricane', level: WIND.HURRICANE_LEVEL },
  ]),
  /** Velocidades, en tanto por ciento de la inicial y sin contar el viento. */
  SPEEDS: Object.freeze([100, 150, 200, 250, 350]),
  /** Power-ups iguales que se pueden pedir a la vez, para que no quede una cola interminable. */
  MAX_REQUESTS: 5,
  /** Los pedidos salen por delante del pájaro, al menos a esta distancia y a estos segundos. */
  REQUEST_DISTANCE: 45,
  REQUEST_LEAD_TIME: 0.9,
  /** Los cambios hechos a mano son más rápidos: aceleración y segundos entre un clima y otro. */
  ACCELERATION: 90,
  WEATHER_TRANSITION: 1.5,
});

/** Máquina que juega en el modo desarrollador. */
export const AUTOPILOT = Object.freeze({
  /** Segundos en «Prepárate» antes de empezar. */
  START_DELAY: 0.6,
  /** Segundos de antelación con los que mira el camino. */
  LOOKAHEAD: 0.12,
  /** Aletea al bajar esta distancia del camino: la mitad de lo que sube un aleteo. */
  FLAP_OFFSET: 10,
  /** No aletea mientras sube más deprisa que esto (en negativo, hacia arriba). */
  MIN_FALL_SPEED: -40,
  /** Velocidad con la que se corrige la altura cuando el vuelo no basta. */
  CORRECTION_SPEED: 420,
  /** Al jugar mal: desvío inicial en píxeles, lo que crece por segundo y cada cuánto cambia. */
  START_ERROR: 40,
  ERROR_GROWTH: 12,
  ERROR_TIME: 0.7,
});

/** Aviso de un logro conseguido: segundos que se ve y que tarda en aparecer y en irse. */
export const ACHIEVEMENT_NOTICE = Object.freeze({ DURATION: 2.8, FADE_TIME: 0.15 });

export const RANKING = Object.freeze({
  SIZE: 10,
  NAME_MAX_LENGTH: 10,
});

export const STORAGE_KEY = 'flappy-bird';
