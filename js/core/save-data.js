import { RANKING, STORAGE_KEY } from '../config.js';
import { ACHIEVEMENTS, STATS } from '../data/achievements.js';
import { CATALOG } from '../data/shop-catalog.js';
import { LANGUAGES } from '../data/texts.js';

const COLLECTIONS = Object.keys(CATALOG);

/** Caracteres admitidos en los nombres: los que existen en la fuente del juego. */
const INVALID_NAME_CHARACTERS = /[^A-ZÑ0-9 ._-]/g;

/**
 * Progreso del jugador en localStorage: monedas, compras, clasificación, logros y ajustes.
 * Todo lo leído se valida, porque el jugador o una versión anterior pueden haberlo cambiado.
 */
export class SaveData {
  constructor() {
    const stored = readStorage();
    this.#readProgress(stored);
    this.settings = readSettings(stored.settings);
  }

  /** Empieza de cero, como un jugador nuevo, pero sin tocar los ajustes. */
  eraseProgress() {
    this.#readProgress({});
    this.save();
  }

  #readProgress(stored) {
    this.coins = toCount(stored.coins);
    this.ranking = readRanking(stored.ranking);
    /** Clasificación anterior a la última puntuación, para poder deshacerla. No se guarda. */
    this.previousRanking = this.ranking;
    this.playerName = cleanName(stored.playerName);
    // Una colección por cada entrada de CATALOG: birds, pipes, head…
    for (const name of COLLECTIONS) this[name] = readCollection(stored[name], CATALOG[name]);
    /** Datos que miran los logros, y nombres de los conseguidos por orden. Los cambia core/achievements.js. */
    this.stats = Object.fromEntries(STATS.map((name) => [name, toCount(stored.stats?.[name])]));
    this.achievements = readAchievements(stored.achievements);
    /** Entrada de la última partida, para destacarla en la clasificación. No se guarda. */
    this.lastEntry = null;
  }

  /** Mejor puntuación guardada en la clasificación. */
  get best() {
    return this.ranking[0]?.score ?? 0;
  }

  addCoins(count) {
    this.coins += count;
    this.save();
  }

  /** Compra un artículo y lo pone. Devuelve si había monedas suficientes. */
  buy(name, index) {
    const { price } = CATALOG[name].items[index];
    if (this.coins < price) return false;
    this.coins -= price;
    this[name].owned.push(index);
    this.toggle(name, index);
    return true;
  }

  /** Artículos comprados, sin contar los que se tienen desde el principio. */
  get purchaseCount() {
    const countBought = (name) => this[name].owned.filter((index) => CATALOG[name].items[index].price > 0).length;
    return COLLECTIONS.reduce((total, name) => total + countBought(name), 0);
  }

  /** Pone un artículo propio o, si ya está puesto y se puede ir sin él, lo quita. */
  toggle(name, index) {
    const collection = this[name];
    const { mode } = CATALOG[name];
    const isSelected = this.isSelected(name, index);
    if (mode === 'many') {
      collection.selected = isSelected
        ? collection.selected.filter((other) => other !== index)
        : [...collection.selected, index];
    } else {
      collection.selected = isSelected && mode === 'optional' ? null : index;
    }
    this.save();
  }

  isSelected(name, index) {
    const { selected } = this[name];
    return Array.isArray(selected) ? selected.includes(index) : selected === index;
  }

  /** Accesorios que lleva el pájaro, por nombre; null en los que no lleva. */
  get outfit() {
    const getName = (name) => CATALOG[name].items[this[name].selected]?.name ?? null;
    return { head: getName('head'), eyes: getName('eyes'), neck: getName('neck'), umbrella: getName('umbrella') };
  }

  /** Elementos del fondo: índices del suelo, los árboles y los arbustos (null si no hay), y nombres de los adornos. */
  get decor() {
    const extras = this.extras.selected.map((index) => CATALOG.extras.items[index].name);
    return { ground: this.grounds.selected, trees: this.trees.selected, bushes: this.hedges.selected, extras };
  }

  changeSetting(name, value) {
    this.settings[name] = value;
    this.save();
  }

  isRankingScore(score) {
    if (score <= 0) return false;
    return this.ranking.length < RANKING.SIZE || score > this.ranking.at(-1).score;
  }

  /** Añade una puntuación y devuelve su entrada. En caso de empate queda por debajo. */
  addToRanking(name, score) {
    const entry = { name: cleanName(name), score };
    const position = this.ranking.findIndex((other) => score > other.score);
    const ranking = [...this.ranking];
    ranking.splice(position === -1 ? ranking.length : position, 0, entry);
    this.previousRanking = this.ranking;
    this.ranking = ranking.slice(0, RANKING.SIZE);
    this.lastEntry = entry;
    this.save();
    return entry;
  }

  /** Quita la última puntuación añadida y recupera la que se cayó de la lista por ella. */
  undoRanking() {
    this.ranking = this.previousRanking;
    this.lastEntry = null;
    this.save();
  }

  /** Cambia el nombre de una entrada y lo recuerda para la próxima vez. */
  renameEntry(entry, name) {
    entry.name = cleanName(name);
    this.playerName = entry.name;
    this.save();
  }

  save() {
    const { coins, ranking, playerName, stats, achievements, settings } = this;
    const collections = Object.fromEntries(COLLECTIONS.map((name) => [name, this[name]]));
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ coins, ranking, playerName, ...collections, stats, achievements, settings }),
      );
    } catch {
      // Sin almacenamiento (modo privado o lleno) se puede jugar igual, pero no se guarda.
    }
  }
}

/** Pasa un nombre a mayúsculas, sin tildes ni símbolos, y lo recorta al máximo permitido. */
export function cleanName(name) {
  if (typeof name !== 'string') return '';
  return name
    .toUpperCase()
    .normalize('NFD')
    .replace(/N\u0303/g, 'Ñ')
    .replace(INVALID_NAME_CHARACTERS, '')
    .slice(0, RANKING.NAME_MAX_LENGTH);
}

function readStorage() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

function toCount(value) {
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
}

function readRanking(stored) {
  if (!Array.isArray(stored)) return [];
  return stored
    .map((entry) => ({ name: cleanName(entry?.name), score: toCount(entry?.score) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, RANKING.SIZE);
}

function readAchievements(stored) {
  if (!Array.isArray(stored)) return [];
  return [...new Set(stored)].filter((name) => ACHIEVEMENTS.some((achievement) => achievement.name === name));
}

/** Artículos comprados y los que se llevan puestos. Los gratuitos siempre están incluidos. */
function readCollection(stored, { mode, items, initial = null }) {
  const bought = Array.isArray(stored?.owned) ? stored.owned : [];
  const owned = items.map((_, i) => i).filter((i) => items[i].price === 0 || bought.includes(i));
  const selected = stored?.selected;
  if (mode === 'many') {
    return { owned, selected: Array.isArray(selected) ? owned.filter((i) => selected.includes(i)) : [] };
  }
  if (owned.includes(selected)) return { owned, selected };
  // Sin nada puesto (null) solo se puede ir en las colecciones opcionales.
  if (mode === 'one') return { owned, selected: owned[0] };
  return { owned, selected: selected === null ? null : initial };
}

function readSettings(stored) {
  const browserLanguage = navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
  return {
    music: stored?.music !== false,
    effects: stored?.effects !== false,
    vibration: stored?.vibration !== false,
    developer: stored?.developer === true,
    language: LANGUAGES.includes(stored?.language) ? stored.language : browserLanguage,
  };
}
