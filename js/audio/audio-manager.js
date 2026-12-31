import { Ambience } from './ambience.js';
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
    for (const type of UNLOCK_EVENTS) window.addEventListener(type, this.#unlock);
    document.addEventListener('visibilitychange', this.#onVisibilityChange);
  }

  play(name) {
    if (!this.settings.effects || this.context?.state !== 'running') return;
    EFFECTS[name](this.context, this.effectsGain, this.context.currentTime);
  }

  vibrate(milliseconds) {
    if (this.settings.vibration) navigator.vibrate?.(milliseconds);
  }

  /** `ambience` indica cuánto suenan la lluvia y el viento, de 0 a 1. */
  update(ambience) {
    if (this.context?.state !== 'running') return;
    this.ambience.setLevels(this.settings.effects ? ambience : { rain: 0, wind: 0 });
    const volume = this.settings.music ? MUSIC_VOLUME : 0;
    this.musicGain.gain.setTargetAtTime(volume, this.context.currentTime, MUSIC_FADE);
    if (this.settings.music) this.music.update();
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
  }

  #onVisibilityChange = () => {
    if (!this.context) return;
    if (document.hidden) this.context.suspend();
    else this.context.resume();
  };
}
