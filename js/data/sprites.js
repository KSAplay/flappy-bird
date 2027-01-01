/**
 * Recortes de las hojas de sprites, en píxeles de la imagen original.
 * Si se cambia una hoja, hay que revisar aquí sus coordenadas. Los de los accesorios están en
 * accessories.js y los de los adornos, en scenery.js, junto a sus demás datos.
 */

/** Ruta de cada hoja, relativa a index.html. */
export const SHEETS = Object.freeze({
  birds: 'assets/sprites/pajaros.png',
  pipes: 'assets/sprites/tuberias.png',
  items: 'assets/sprites/objetos.png',
  ui: 'assets/sprites/ui.png',
  clouds: 'assets/sprites/nubes.png',
  sea: 'assets/sprites/mar.png',
  celestial: 'assets/sprites/astros.png',
  trees: 'assets/sprites/arboles.png',
  bushes: 'assets/sprites/arbustos.png',
  grounds: 'assets/sprites/superficie.png',
  accessories: 'assets/sprites/accesorios.png',
  scenery: 'assets/sprites/adornos.png',
  cursor: 'assets/sprites/cursor.png',
  links: 'assets/sprites/enlaces.png',
  menu: 'assets/sprites/menu.png',
  achievements: 'assets/sprites/logros.png',
  developer: 'assets/sprites/desarrollador.png',
  counterFont: 'assets/sprites/fuente-marcador.png',
  scoreFont: 'assets/sprites/fuente-score.png',
  textFont: 'assets/sprites/fuente-texto.png',
});

const rect = (sheet, x, y, w, h) => Object.freeze({ sheet, x, y, w, h });
const ui = (x, y, w, h) => rect('ui', x, y, w, h);
const link = (x, y, w, h) => rect('links', x, y, w, h);
const menu = (x, y, w, h) => rect('menu', x, y, w, h);

/** Recortes de una hoja con los dibujos en fila, uno cada `step` píxeles. `drawings` es { nombre: { w, h } }. */
export function createRow(sheet, step, drawings) {
  const entries = Object.entries(drawings).map(([name, { w, h }], i) => [name, rect(sheet, i * step, 0, w, h)]);
  return Object.freeze(Object.fromEntries(entries));
}

/**
 * Estados de un botón, en el orden de la hoja: elevado, en reposo y hundido.
 * Se eleva con el puntero encima y se hunde al pulsarlo.
 */
const states = (hover, normal, pressed) => Object.freeze({ normal, hover, pressed });

export const SPRITES = Object.freeze({
  // Títulos en inglés
  titleFlappy: ui(1, 1, 56, 22),
  titleBird: ui(59, 1, 38, 19),
  titleGame: ui(99, 1, 48, 19),
  titleOver: ui(150, 1, 43, 19),
  titleGet: ui(195, 1, 33, 19),
  titleReady: ui(231, 1, 51, 22),
  titlePaused: ui(214, 157, 61, 19),
  titleSettings: ui(209, 229, 78, 22),
  titleShop: ui(209, 252, 43, 22),
  titleScoreboard: ui(1, 279, 101, 19),

  // Títulos en español
  titleClasificacion: ui(104, 279, 109, 24),
  titlePausa: ui(215, 279, 51, 19),
  titleFin: ui(1, 304, 28, 19),
  titleDel: ui(30, 304, 27, 19),
  titleJuego: ui(58, 304, 51, 22),
  titlePreparate: ui(111, 304, 91, 27),
  titleAjustes: ui(204, 304, 71, 22),
  titleTienda: ui(1, 332, 57, 19),

  // Títulos de los logros, en su propia hoja
  titleLogros: rect('achievements', 0, 108, 63, 22),
  titleAchievements: rect('achievements', 0, 132, 123, 19),

  // Paneles
  panelRanking: ui(1, 25, 113, 103),
  panelScore: ui(116, 25, 113, 54),
  tabActive: ui(180, 210, 25, 16),
  tabInactive: ui(207, 210, 25, 15),

  // Medallas y adornos
  medalBronze: ui(231, 25, 22, 22),
  medalSilver: ui(255, 25, 22, 22),
  medalGold: ui(231, 49, 22, 22),
  medalWhite: ui(255, 49, 22, 22),
  medalCyan: ui(231, 73, 22, 22),
  copyright: ui(116, 81, 87, 7),
  miniPipe: ui(234, 212, 11, 10),
  miniCoin: ui(247, 214, 5, 5),
  trophy: rect('achievements', 66, 108, 16, 13),

  // Instrucciones de «Prepárate», una por dispositivo
  tutorialTouch: ui(1, 177, 38, 50),
  tutorialMouse: ui(60, 177, 42, 50),
  tutorialKeyboard: ui(119, 177, 52, 50),
});

/** Botones con icono. */
export const ICON_BUTTONS = Object.freeze({
  pause: states(ui(116, 91, 13, 15), ui(131, 91, 13, 14), ui(146, 91, 13, 13)),
  resume: states(ui(164, 91, 13, 15), ui(179, 91, 13, 14), ui(194, 91, 13, 13)),
  play: states(menu(0, 0, 50, 28), menu(52, 0, 50, 28), menu(104, 0, 50, 28)),
  shop: states(menu(0, 30, 36, 18), menu(38, 30, 36, 18), menu(76, 30, 36, 18)),
  ranking: states(menu(0, 50, 24, 18), menu(26, 50, 24, 18), menu(52, 50, 24, 18)),
  achievements: states(menu(0, 70, 24, 18), menu(26, 70, 24, 18), menu(52, 70, 24, 18)),
  github: states(link(0, 0, 19, 19), link(21, 0, 19, 18), link(42, 0, 19, 17)),
  star: states(link(0, 21, 19, 19), link(21, 21, 19, 18), link(42, 21, 19, 17)),
  help: states(menu(0, 90, 13, 15), menu(15, 90, 13, 14), menu(30, 90, 13, 13)),
});

/** Botones naranjas para texto, de menor a mayor ancho. */
export const TEXT_BUTTONS = Object.freeze([
  states(ui(1, 229, 24, 15), ui(1, 246, 24, 14), ui(1, 262, 24, 13)),
  states(ui(27, 229, 40, 15), ui(27, 246, 40, 14), ui(27, 262, 40, 13)),
  states(ui(69, 229, 56, 15), ui(69, 246, 56, 14), ui(69, 262, 56, 13)),
  states(ui(127, 229, 80, 15), ui(127, 246, 80, 14), ui(127, 262, 80, 13)),
]);

/** Panel del modo desarrollador: casillas de opciones, botón de perder e iconos del clima y del viento. */
const developer = (x, y, w, h) => rect('developer', x, y, w, h);
export const OPTION_BUTTON = Object.freeze({
  selected: developer(0, 0, 20, 15),
  hover: developer(21, 0, 20, 15),
  normal: developer(42, 0, 20, 14),
  pressed: developer(63, 0, 20, 13),
});
/** Igual, pero del ancho del botón de perder. */
export const WIDE_OPTION_BUTTON = Object.freeze({
  selected: developer(0, 48, 34, 15),
  hover: developer(35, 48, 34, 15),
  normal: developer(70, 48, 34, 14),
  pressed: developer(105, 48, 34, 13),
});
export const LOSE_BUTTON = states(developer(0, 16, 34, 31), developer(35, 16, 34, 30), developer(70, 16, 34, 29));
const DEVELOPER_ICON_NAMES = [
  'clear', 'rain', 'storm', 'snow', 'fog',
  'headStrong', 'headNormal', 'calm', 'tailNormal', 'tailStrong', 'hurricane',
];
export const DEVELOPER_ICONS = Object.freeze(
  Object.fromEntries(DEVELOPER_ICON_NAMES.map((name, i) => [name, developer(i * 12, 64, 11, 8)])),
);

/** Aviso del menú de que el modo desarrollador está activado. */
export const DEVELOPER_TAG = developer(0, 74, 108, 13);

/** Etiquetas rojas con flecha (instrucciones) y lisas («nuevo»), de menor a mayor ancho. */
export const ARROW_TAGS = Object.freeze([
  ui(180, 177, 22, 9),
  ui(204, 177, 26, 9),
  ui(232, 177, 32, 9),
  ui(180, 188, 40, 9),
  ui(222, 188, 48, 9),
]);
export const FLAT_TAGS = Object.freeze([ui(180, 199, 16, 7), ui(198, 199, 28, 7), ui(228, 199, 40, 7)]);

const sequence = (count, create) => Object.freeze(Array.from({ length: count }, (_, i) => create(i)));

/*
 * Pájaros, tuberías y suelo tienen dos versiones con los mismos recortes: la original,
 * para la interfaz, y la del paisaje (hojas «world…»), que cambia con la luz en world/lighting.js.
 */

/** BIRD_FRAMES[color][fotograma]: ala arriba, en medio y abajo. */
const createBirdFrames = (sheet) =>
  sequence(9, (color) => sequence(3, (frame) => rect(sheet, 1 + 20 * color, 2 + 16 * frame, 17, 12)));

export const BIRD_FRAMES = createBirdFrames('birds');
export const WORLD_BIRD_FRAMES = createBirdFrames('worldBirds');
/** Pájaro en miniatura de cada color, para la pestaña de la tienda. */
export const BIRD_ICONS = sequence(9, (color) => rect('birds', 1 + 20 * color, 66, 12, 9));

export const COIN_FRAMES = sequence(6, (i) => rect('items', 16 * i, 0, 16, 16));
export const COIN_SPARKLE_FRAMES = sequence(7, (i) => rect('items', 16 * i, 16, 16, 16));
export const WHITE_SPARKLE_FRAMES = sequence(5, (i) => rect('items', 16 * i, 32, 16, 16));
export const POWER_UP_SPRITES = Object.freeze({
  shield: rect('items', 0, 48, 15, 15),
  giant: rect('items', 16, 48, 15, 15),
  glide: rect('items', 32, 48, 15, 15),
  magnet: rect('items', 48, 48, 15, 15),
  turbo: rect('items', 64, 48, 15, 15),
  double: rect('items', 80, 48, 15, 15),
});

/** Iconos de los logros, en el orden de data/achievements.js: 5 por fila, separados 2 píxeles. */
const createAchievementIcons = (sheet) =>
  sequence(30, (i) => rect(sheet, 18 * (i % 5), 18 * Math.floor(i / 5), 16, 16));
export const ACHIEVEMENT_ICONS = createAchievementIcons('achievements');
/** Los mismos en gris, para los pendientes. La hoja se crea al arrancar, en game.js. */
export const LOCKED_ACHIEVEMENT_ICONS = createAchievementIcons('lockedAchievements');

/**
 * Tuberías por color. `body` es una sola fila de píxeles que se estira:
 * así la tubería puede tener cualquier largo sin deformarse.
 */
const createPipeSprites = (sheet) =>
  sequence(4, (color) => {
    const x = 1 + 56 * color;
    return Object.freeze({
      /** Boca de la tubería de abajo (mira hacia arriba). */
      capUp: rect(sheet, x, 1, 26, 12),
      /** Boca de la tubería de arriba (mira hacia abajo). */
      capDown: rect(sheet, x + 28, 124, 26, 12),
      body: rect(sheet, x, 60, 26, 1),
    });
  });

export const PIPE_SPRITES = createPipeSprites('pipes');
export const WORLD_PIPE_SPRITES = createPipeSprites('worldPipes');

export const CLOUDS = Object.freeze([
  rect('clouds', 1, 1, 114, 37),
  rect('clouds', 117, 1, 92, 36),
  rect('clouds', 1, 40, 74, 36),
  rect('clouds', 77, 40, 54, 31),
  rect('clouds', 133, 40, 32, 16),
  rect('clouds', 133, 60, 26, 8),
  rect('clouds', 1, 78, 101, 26),
]);

/** El sol tiene dos dibujos, en lo alto y junto al horizonte, que se mezclan según su altura. */
export const CELESTIAL_SPRITES = Object.freeze({
  highSun: rect('celestial', 0, 0, 19, 19),
  lowSun: rect('celestial', 20, 0, 19, 19),
  moon: rect('celestial', 40, 0, 15, 15),
});

/** Tiras que se repiten a lo ancho, una debajo de otra y separadas 2 píxeles. */
const STRIP_WIDTH = 350;
const STRIP_GAP = 2;

function createStrips(sheet, heights) {
  let y = 0;
  return Object.freeze(
    heights.map((height) => {
      const strip = rect(sheet, 0, y, STRIP_WIDTH, height);
      y += height + STRIP_GAP;
      return strip;
    }),
  );
}

/** En el mismo orden que CATALOG.grounds, CATALOG.trees y CATALOG.hedges. */
export const GROUND_STRIPS = createStrips('grounds', [112, 112, 112, 112, 112, 112]);
export const TREE_STRIPS = createStrips('trees', [74, 66, 62, 78, 72, 68]);
export const BUSH_STRIPS = createStrips('bushes', [23, 26, 27, 29, 28, 28]);
/** Un árbol pequeño de cada especie, para la tienda. */
export const TREE_SAMPLES = sequence(6, (i) => rect('trees', 32 * i, 432, 30, 35));

/** Mano del cursor en reposo y pulsando. `tip` es la punta del dedo, que marca el punto exacto. */
export const HANDS = Object.freeze({
  rest: { sprite: rect('cursor', 0, 0, 12, 14), tip: { x: 4, y: 0 } },
  pressed: { sprite: rect('cursor', 13, 0, 12, 14), tip: { x: 4, y: 3 } },
});
/** Flechas de la tienda, con su versión para cuando tienen el puntero encima. */
export const ARROWS = Object.freeze({
  left: { normal: rect('cursor', 26, 0, 4, 7), hover: rect('cursor', 36, 0, 4, 7) },
  right: { normal: rect('cursor', 31, 0, 4, 7), hover: rect('cursor', 41, 0, 4, 7) },
});
/** Flecha que avisa de la altura del próximo hueco. */
export const GAP_ARROW = rect('cursor', 46, 0, 7, 11);
