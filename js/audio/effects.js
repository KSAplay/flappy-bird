/**
 * Efectos de sonido generados por código. Cada función recibe el contexto de audio,
 * la salida y el instante en que empieza a sonar. Algunas reciben además un dato propio.
 */

/** Volumen casi nulo: las rampas exponenciales no admiten el cero. */
const SILENCE = 0.0001;
/**
 * Las dos notas del punto (sol y si), en Hz, con el segundo en que empieza cada una. La última
 * se deja sonar más para que se oiga entre los demás sonidos sin tener que subir el volumen.
 * Encajan con las tres canciones de la partida.
 */
const SCORE_NOTES = Object.freeze([
  { note: 784, delay: 0, duration: 0.2, decay: 0.05 },
  { note: 988, delay: 0.11, duration: 0.45, decay: 0.1 },
]);
/** Cada cuántos puntos suena el adorno en lugar del punto, y sus notas. */
const MILESTONE = Object.freeze({
  every: 10,
  notes: [
    { note: 523, delay: 0, duration: 0.16, decay: 0.04 },
    { note: 659, delay: 0.07, duration: 0.16, decay: 0.04 },
    { note: 784, delay: 0.14, duration: 0.45, decay: 0.1 },
  ],
});
/** Volumen del punto y de su adorno. */
const SCORE_VOLUME = 0.3;
/** Cuánto puede subir o bajar el tono de cada aleteo: 0.06 es un 6 %, casi un semitono. */
const FLAP_VARIATION = 0.06;
/** Semilla del ruido: con ella los soplidos suenan igual en todas las partidas. */
const NOISE_SEED = 20;
/** Segundos de ruido: bastantes para que no se note la repetición en la lluvia y el viento. */
const NOISE_DURATION = 4;

/**
 * Nota que se desliza de una frecuencia a otra (Hz) y se apaga. `wave` es el tipo de onda.
 */
function playTone(context, output, start, { wave, from, to = from, ...envelope }) {
  const end = start + envelope.duration;
  const oscillator = context.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, end);

  oscillator.connect(createEnvelope(context, output, start, envelope));
  oscillator.start(start);
  oscillator.stop(end);
}

/** Ruido filtrado cuya frecuencia central se desliza: sirve para aire y golpes. */
function playNoise(context, output, start, { filter, from, to = from, quality = 1, ...envelope }) {
  const end = start + envelope.duration;
  const source = context.createBufferSource();
  source.buffer = getNoiseBuffer(context);

  const biquad = context.createBiquadFilter();
  biquad.type = filter;
  biquad.Q.value = quality;
  biquad.frequency.setValueAtTime(from, start);
  biquad.frequency.exponentialRampToValueAtTime(to, end);

  source.connect(biquad);
  biquad.connect(createEnvelope(context, output, start, envelope));
  source.start(start);
  source.stop(end);
}

/**
 * Curva de volumen: sube durante `attack` y se apaga hasta el final. Con `decay` se indica
 * lo rápido que cae al principio (segundos en perder dos tercios del volumen).
 */
function createEnvelope(context, output, start, { duration, volume, attack = 0.004, decay }) {
  const end = start + duration;
  const gain = context.createGain();
  gain.connect(output);
  gain.gain.setValueAtTime(SILENCE, start);
  if (decay) {
    gain.gain.linearRampToValueAtTime(volume, start + attack);
    gain.gain.setTargetAtTime(SILENCE, start + attack, decay);
  } else {
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(SILENCE, end);
  }
  return gain;
}

/** Toque de marimba: madera suave que se apaga enseguida, o más despacio con más `decay`. */
function playMarimba(context, output, start, { note, volume, duration = 0.16, decay = 0.035 }) {
  playTone(context, output, start, { wave: 'sine', from: note, duration, volume, attack: 0.003, decay });
  // El golpe de la baqueta: un armónico agudo muy breve.
  playTone(context, output, start, { wave: 'sine', from: note * 4, duration: 0.05, volume: volume * 0.22, attack: 0.002, decay: 0.01 });
}

/** Ruido blanco de cada contexto, reutilizado por todos los sonidos. */
const noiseBuffers = new WeakMap();

export function getNoiseBuffer(context) {
  let buffer = noiseBuffers.get(context);
  if (!buffer) {
    buffer = context.createBuffer(1, context.sampleRate * NOISE_DURATION, context.sampleRate);
    const samples = buffer.getChannelData(0);
    // Generador congruencial: aleatorio de sobra para ruido, y repetible.
    let state = NOISE_SEED;
    for (let i = 0; i < samples.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      samples[i] = state / 2 ** 31 - 1;
    }
    noiseBuffers.set(context, buffer);
  }
  return buffer;
}

export const EFFECTS = Object.freeze({
  /**
   * Aleteo: un impulso suave que sube, con el aire que mueve el ala. Es el sonido que más se
   * repite, así que es corto, suena en cuanto se toca y cambia un poco de tono cada vez.
   */
  flap(context, output, time) {
    const pitch = 1 + (Math.random() * 2 - 1) * FLAP_VARIATION;
    playTone(context, output, time, {
      wave: 'sine',
      from: 240 * pitch,
      to: 520 * pitch,
      duration: 0.13,
      volume: 0.24,
      attack: 0.008,
      decay: 0.026,
    });
    playNoise(context, output, time, {
      filter: 'bandpass',
      from: 1300 * pitch,
      to: 600 * pitch,
      quality: 0.8,
      duration: 0.14,
      volume: 0.3,
      attack: 0.012,
      decay: 0.026,
    });
  },

  /**
   * Punto: dos toques de marimba que suben, suaves porque suenan en cada tubería. Cada diez
   * puntos (`score`) suena en su lugar un adorno de tres.
   */
  score(context, output, time, score) {
    const notes = score % MILESTONE.every === 0 ? MILESTONE.notes : SCORE_NOTES;
    notes.forEach(({ delay, ...touch }) => playMarimba(context, output, time + delay, { ...touch, volume: SCORE_VOLUME }));
  },

  /**
   * Moneda: tintineo de dos notas breves, más agudo que el punto para distinguirlos. Si vale por
   * dos (`value`), lleva una tercera.
   */
  coin(context, output, time, value) {
    playTone(context, output, time, { wave: 'triangle', from: 988, duration: 0.07, volume: 0.11 });
    playTone(context, output, time + 0.06, { wave: 'triangle', from: 1319, duration: 0.18, volume: 0.11 });
    if (value > 1) playTone(context, output, time + 0.12, { wave: 'triangle', from: 1760, duration: 0.2, volume: 0.1 });
  },

  /** Power-up recogido: arpegio que sube deprisa. */
  powerUp(context, output, time) {
    [523, 659, 784, 1047, 1319].forEach((note, i) => {
      const isLast = i === 4;
      playTone(context, output, time + i * 0.055, {
        wave: 'triangle',
        from: note,
        to: note * 1.02,
        duration: isLast ? 0.34 : 0.1,
        volume: 0.28,
      });
    });
  },

  /** Power-up terminado: dos notas que bajan. */
  powerDown(context, output, time) {
    playTone(context, output, time, { wave: 'triangle', from: 660, to: 520, duration: 0.12, volume: 0.22 });
    playTone(context, output, time + 0.1, { wave: 'triangle', from: 440, to: 290, duration: 0.22, volume: 0.22 });
  },

  /** Escudo roto: cristal que se quiebra. */
  shieldBreak(context, output, time) {
    playNoise(context, output, time, { filter: 'highpass', from: 5200, to: 2600, duration: 0.26, volume: 0.4 });
    [2350, 1870, 1480].forEach((note, i) => {
      playTone(context, output, time + i * 0.045, { wave: 'triangle', from: note, to: note * 0.8, duration: 0.2, volume: 0.16 });
    });
  },

  /** Tubería rota por el pájaro gigante: golpe grave y crujido. */
  smash(context, output, time) {
    playNoise(context, output, time, { filter: 'lowpass', from: 2400, to: 160, duration: 0.32, volume: 1, attack: 0.002 });
    playNoise(context, output, time + 0.05, { filter: 'bandpass', from: 900, to: 420, duration: 0.22, volume: 0.7 });
    playTone(context, output, time, { wave: 'square', from: 130, to: 45, duration: 0.24, volume: 0.24, attack: 0.002 });
  },

  /** Choque: impacto seco con cuerpo grave. */
  hit(context, output, time) {
    playNoise(context, output, time, {
      filter: 'lowpass',
      from: 3200,
      to: 300,
      duration: 0.14,
      volume: 0.9,
      attack: 0.002,
    });
    playTone(context, output, time, {
      wave: 'square',
      from: 210,
      to: 60,
      duration: 0.16,
      volume: 0.3,
      attack: 0.002,
    });
  },

  /** Caída después del choque: silbido que baja y crece antes de apagarse. */
  fall(context, output, time) {
    playTone(context, output, time, {
      wave: 'triangle',
      from: 768,
      to: 262,
      duration: 0.62,
      volume: 0.3,
      attack: 0.18,
      decay: 0.1,
    });
  },

  /** Cambio de pantalla o panel: soplo de aire. */
  swoosh(context, output, time) {
    playNoise(context, output, time, {
      filter: 'bandpass',
      from: 350,
      to: 1500,
      quality: 0.8,
      duration: 0.24,
      volume: 0.8,
      attack: 0.08,
    });
  },

  button(context, output, time) {
    playTone(context, output, time, { wave: 'square', from: 420, to: 560, duration: 0.06, volume: 0.11 });
  },

  /** Cada número de la cuenta atrás. */
  tick(context, output, time) {
    playMarimba(context, output, time, { note: 523, volume: 0.2 });
  },

  /** Compra hecha en la tienda. */
  buy(context, output, time) {
    [784, 988, 1175, 1568].forEach((note, i) => {
      playTone(context, output, time + i * 0.06, { wave: 'square', from: note, duration: 0.14, volume: 0.1 });
    });
  },

  /** Acción no disponible: faltan monedas. */
  denied(context, output, time) {
    playTone(context, output, time, { wave: 'square', from: 196, duration: 0.09, volume: 0.12 });
    playTone(context, output, time + 0.1, { wave: 'square', from: 147, duration: 0.16, volume: 0.12 });
  },

  medal(context, output, time) {
    playTone(context, output, time, { wave: 'triangle', from: 1319, duration: 0.12, volume: 0.25 });
    playTone(context, output, time + 0.09, { wave: 'triangle', from: 1976, duration: 0.4, volume: 0.25 });
  },

  /** Logro conseguido: cuatro campanillas que suben, más suaves que el récord. */
  achievement(context, output, time) {
    [784, 1047, 1319, 1568].forEach((note, i) => {
      const duration = i === 3 ? 0.5 : 0.16;
      playTone(context, output, time + i * 0.08, { wave: 'triangle', from: note, duration, volume: 0.22 });
    });
  },

  /** Récord: fanfarria corta. */
  record(context, output, time) {
    [523, 659, 784, 1047, 784, 1047].forEach((note, i) => {
      const isLast = i === 5;
      playTone(context, output, time + i * 0.09, {
        wave: 'square',
        from: note,
        duration: isLast ? 0.5 : 0.12,
        volume: 0.12,
      });
    });
  },

  /** Trueno: chasquido seguido de un retumbo grave que se aleja. */
  thunder(context, output, time) {
    playNoise(context, output, time, { filter: 'bandpass', from: 1400, to: 300, duration: 0.3, volume: 0.6 });
    playNoise(context, output, time, {
      filter: 'lowpass',
      from: 420,
      to: 70,
      duration: 2.4,
      volume: 2.4,
      attack: 0.03,
      decay: 0.6,
    });
  },
});
