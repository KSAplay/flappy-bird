/**
 * Toca las canciones de data/songs.js nota a nota. Las programa con un poco de adelanto
 * en el reloj de audio, que es más preciso que los fotogramas.
 */

const STEPS_PER_BAR = 8;
/** Segundos que se programan por adelantado. */
const LOOKAHEAD = 0.25;
/** Silencio antes de empezar una canción, y lo que tarda en apagarse la anterior. */
const START_DELAY = 0.05;
const STOP_FADE = 0.04;

export class Music {
  constructor(context, output) {
    this.context = context;
    this.output = output;
    this.song = null;
  }

  /** Cambia de canción desde el principio; con null se queda en silencio. */
  play(song) {
    // Cada canción tiene su propio volumen: así se cortan también las notas ya programadas.
    this.songGain?.gain.setTargetAtTime(0, this.context.currentTime, STOP_FADE);
    this.song = song;
    if (!song) return;

    this.songGain = this.context.createGain();
    this.songGain.connect(this.output);
    this.notes = song.melody.flat();
    /** Cada paso es una corchea. */
    this.stepTime = 60 / song.tempo / 2;
    this.step = 0;
    this.nextTime = 0;
  }

  /** Programa las notas cercanas. Hay que llamarlo en cada fotograma. */
  update() {
    if (!this.song) return;
    const now = this.context.currentTime;
    // Tras una pausa se retoma desde ahora, sin intentar recuperar lo perdido.
    if (this.nextTime < now) this.nextTime = now + START_DELAY;

    while (this.nextTime < now + LOOKAHEAD) {
      this.#playStep(this.step, this.nextTime);
      this.step = (this.step + 1) % this.notes.length;
      this.nextTime += this.stepTime;
    }
  }

  #playStep(step, time) {
    const { song, stepTime } = this;
    const { wave, volume } = song.lead;
    const note = this.notes[step];
    if (note) this.#playNote(wave, note, time, stepTime * 1.3, volume);

    // Bajo: la nota del compás y su quinta, alternadas.
    const stepInBar = step % STEPS_PER_BAR;
    const root = song.bass[Math.floor(step / STEPS_PER_BAR)];
    if (stepInBar % 4 === 0) this.#playNote('triangle', root, time, stepTime * 1.8, 0.2);
    if (stepInBar % 4 === 2) this.#playNote('triangle', root + 7, time, stepTime * 1.2, 0.12);
  }

  #playNote(wave, midi, time, duration, volume) {
    const oscillator = this.context.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);

    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.linearRampToValueAtTime(0, time + duration);

    oscillator.connect(gain).connect(this.songGain);
    oscillator.start(time);
    oscillator.stop(time + duration);
  }
}
