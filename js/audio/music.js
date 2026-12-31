/**
 * Melodía de fondo original, generada nota a nota. Se programa con un poco de adelanto
 * en el reloj de audio, que es más preciso que los fotogramas.
 */

const BEATS_PER_MINUTE = 116;
/** Cada paso es una corchea. */
const STEP_TIME = 60 / BEATS_PER_MINUTE / 2;
const STEPS_PER_BAR = 8;
/** Segundos que se programan por adelantado. */
const LOOKAHEAD = 0.25;

/** Notas en números MIDI (60 = do central); 0 es silencio. Una fila por compás. */
const MELODY = [
  [76, 0, 79, 0, 81, 79, 76, 0],
  [72, 0, 76, 0, 69, 0, 72, 74],
  [77, 0, 81, 0, 79, 77, 74, 0],
  [74, 0, 79, 0, 71, 0, 74, 0],
  [76, 79, 84, 0, 83, 0, 79, 0],
  [79, 0, 76, 0, 71, 0, 76, 74],
  [77, 76, 74, 0, 79, 77, 74, 71],
  [72, 0, 0, 0, 67, 0, 72, 0],
].flat();

/** Nota grave de cada compás: do, la, fa, sol, do, mi, fa/sol, do. */
const BASS = [48, 45, 41, 43, 48, 40, 41, 48];

export class Music {
  constructor(context, output) {
    this.context = context;
    this.output = output;
    this.step = 0;
    this.nextTime = 0;
  }

  /** Programa las notas cercanas. Hay que llamarlo en cada fotograma. */
  update() {
    const now = this.context.currentTime;
    // Tras una pausa se retoma desde ahora, sin intentar recuperar lo perdido.
    if (this.nextTime < now) this.nextTime = now + 0.05;

    while (this.nextTime < now + LOOKAHEAD) {
      this.#playStep(this.step, this.nextTime);
      this.step = (this.step + 1) % MELODY.length;
      this.nextTime += STEP_TIME;
    }
  }

  #playStep(step, time) {
    const lead = MELODY[step];
    if (lead) this.#playNote('square', lead, time, STEP_TIME * 1.3, 0.05);

    const stepInBar = step % STEPS_PER_BAR;
    const root = BASS[Math.floor(step / STEPS_PER_BAR)];
    if (stepInBar % 4 === 0) this.#playNote('triangle', root, time, STEP_TIME * 1.8, 0.2);
    if (stepInBar % 4 === 2) this.#playNote('triangle', root + 7, time, STEP_TIME * 1.2, 0.12);
  }

  #playNote(wave, midi, time, duration, volume) {
    const oscillator = this.context.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);

    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.linearRampToValueAtTime(0, time + duration);

    oscillator.connect(gain).connect(this.output);
    oscillator.start(time);
    oscillator.stop(time + duration);
  }
}
