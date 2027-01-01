import { GAME_OVER_SONG, GAME_SONGS, MENU_SONG } from '../data/songs.js';
import { Ambience, SILENCE } from './ambience.js';
import { EFFECTS } from './effects.js';
import { Music } from './music.js';

const EFFECTS_VOLUME = 0.9;
const MUSIC_VOLUME = 0.55;
/** Segundos que tarda la música en aparecer o desaparecer. */
const MUSIC_FADE = 0.15;
/** Eventos que el navegador acepta como permiso para reproducir sonido. */
const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'keydown'];

/** Controla el sonido según los ajustes del jugador. */
export class AudioManager {
  constructor(settings) {
    this.settings = settings;
    this.context = null;
    /** Posición en GAME_SONGS. Empieza al azar para no repetir siempre la misma. */
    this.songIndex = Math.floor(Math.random() * GAME_SONGS.length);
    /** Canción que toca ahora, o null si hay silencio. */
    this.song = null;
    for (const type of UNLOCK_EVENTS) window.addEventListener(type, this.#unlock);
    document.addEventListener('visibilitychange', this.#onVisibilityChange);
  }

  /** Algunos efectos cambian según `detail`; está explicado en cada uno. */
  play(name, detail) {
    if (!this.settings.effects || this.context?.state !== 'running') return;
    EFFECTS[name](this.context, this.effectsGain, this.context.currentTime, detail);
  }

  /** Si ya suena, al volver de la tienda por ejemplo, sigue por donde iba. */
  playMenuMusic() {
    if (this.song !== MENU_SONG) this.#changeSong(MENU_SONG);
  }

  /** Cada partida pasa a la canción siguiente, salvo si se reinicia desde la pausa: entonces sigue la misma. */
  playGameMusic() {
    if (GAME_SONGS.includes(this.song)) return;
    this.songIndex = (this.songIndex + 1) % GAME_SONGS.length;
    this.#changeSong(GAME_SONGS[this.songIndex]);
  }

  playGameOverMusic() {
    this.#changeSong(GAME_OVER_SONG);
  }

  stopMusic() {
    this.#changeSong(null);
  }

  vibrate(milliseconds) {
    if (this.settings.vibration) navigator.vibrate?.(milliseconds);
  }

  /** `ambience` indica cuánto suenan la lluvia, el viento y el huracán, de 0 a 1. */
  update(ambience) {
    if (this.context?.state !== 'running') return;
    this.ambience.setLevels(this.settings.effects ? ambience : SILENCE);
    const volume = this.settings.music ? MUSIC_VOLUME : 0;
    this.musicGain.gain.setTargetAtTime(volume, this.context.currentTime, MUSIC_FADE);
    if (this.settings.music) this.music.update();
  }

  #changeSong(song) {
    this.song = song;
    this.music?.play(song);
  }

  /** Los navegadores solo permiten sonido después de que el jugador interactúe. */
  #unlock = () => {
    if (!this.context) this.#createContext();
    if (this.context && this.context.state !== 'running') this.context.resume();
  };

  #createContext() {
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;

    this.context = new Context();
    const limiter = this.context.createDynamicsCompressor();
    limiter.connect(this.context.destination);

    this.effectsGain = this.context.createGain();
    this.effectsGain.gain.value = EFFECTS_VOLUME;
    this.effectsGain.connect(limiter);
    this.ambience = new Ambience(this.context, limiter);

    this.musicGain = this.context.createGain();
    this.musicGain.gain.value = 0;
    this.musicGain.connect(limiter);
    this.music = new Music(this.context, this.musicGain);
    this.music.play(this.song);
  }

  #onVisibilityChange = () => {
    if (!this.context) return;
    if (document.hidden) this.context.suspend();
    else this.context.resume();
  };
}
