import { RANKING, STORAGE_KEY } from '../config.js';
import { BIRD_CATALOG, PIPE_CATALOG } from '../data/shop-catalog.js';
import { LANGUAGES } from '../data/texts.js';

/** Caracteres admitidos en los nombres: los que existen en la fuente del juego. */
const INVALID_NAME_CHARACTERS = /[^A-ZÑ0-9 ._-]/g;

/**
 * Progreso del jugador en localStorage: monedas, compras, clasificación y ajustes.
 * Todo lo leído se valida, porque el jugador o una versión anterior pueden haberlo cambiado.
 */
export class SaveData {
  constructor() {
    const stored = readStorage();
    this.coins = toCount(stored.coins);
    this.ranking = readRanking(stored.ranking);
    this.playerName = cleanName(stored.playerName);
    this.birds = readCollection(stored.birds, BIRD_CATALOG);
    this.pipes = readCollection(stored.pipes, PIPE_CATALOG);
    this.settings = readSettings(stored.settings);
    /** Entrada de la última partida, para destacarla en la clasificación. No se guarda. */
    this.lastEntry = null;
  }

  /** Mejor puntuación guardada en la clasificación. */
  get best() {
    return this.ranking[0]?.score ?? 0;
  }

  addCoin() {
    this.coins += 1;
    this.save();
  }

  /** Compra un artículo de `collection` y lo selecciona. Devuelve si había monedas suficientes. */
  buy(collection, index, price) {
    if (this.coins < price) return false;
    this.coins -= price;
    collection.owned.push(index);
    collection.selected = index;
    this.save();
    return true;
  }

  select(collection, index) {
    collection.selected = index;
    this.save();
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
    this.ranking.splice(position === -1 ? this.ranking.length : position, 0, entry);
    this.ranking.length = Math.min(this.ranking.length, RANKING.SIZE);
    this.lastEntry = entry;
    this.save();
    return entry;
  }

  /** Cambia el nombre de una entrada y lo recuerda para la próxima vez. */
  renameEntry(entry, name) {
    entry.name = cleanName(name);
    this.playerName = entry.name;
    this.save();
  }

  save() {
    const { coins, ranking, playerName, birds, pipes, settings } = this;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ coins, ranking, playerName, birds, pipes, settings }),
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

/** Artículos comprados y seleccionado. Los gratuitos siempre están incluidos. */
function readCollection(stored, catalog) {
  const bought = Array.isArray(stored?.owned) ? stored.owned : [];
  const owned = catalog.map((_, i) => i).filter((i) => catalog[i].price === 0 || bought.includes(i));
  return { owned, selected: owned.includes(stored?.selected) ? stored.selected : owned[0] };
}

function readSettings(stored) {
  const browserLanguage = navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
  return {
    music: stored?.music !== false,
    effects: stored?.effects !== false,
    vibration: stored?.vibration !== false,
    language: LANGUAGES.includes(stored?.language) ? stored.language : browserLanguage,
  };
}
