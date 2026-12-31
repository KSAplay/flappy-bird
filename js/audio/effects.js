/**
 * Efectos de sonido generados por código. Cada función recibe el contexto de audio,
 * la salida y el instante en que empieza a sonar.
 */

/** Volumen casi nulo: las rampas exponenciales no admiten el cero. */
const SILENCE = 0.0001;
/** Intensidad de cada armónico de la campanilla del punto, desde el fundamental. */
const CHIME_HARMONICS = [1, 0.13, 0.24, 0.05];
/** Semilla del ruido: con ella los soplidos suenan igual en todas las partidas. */
const NOISE_SEED = 20;
/** Segundos de ruido: bastantes para que no se note la repetición en la lluvia y el viento. */
const NOISE_DURATION = 4;

/**
 * Nota que se desliza de una frecuencia a otra (Hz) y se apaga.
 * `wave` es un tipo de onda o una lista con la intensidad de cada armónico.
 */
function playTone(context, output, start, { wave, from, to = from, ...envelope }) {
  const end = start + envelope.duration;
  const oscillator = context.createOscillator();
  if (Array.isArray(wave)) oscillator.setPeriodicWave(createWave(context, wave));
  else oscillator.type = wave;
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

function createWave(context, harmonics) {
  const sine = Float32Array.from([0, ...harmonics]);
  return context.createPeriodicWave(new Float32Array(sine.length), sine);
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
  /** Aleteo: soplido grave con un golpe de ala fuerte y otro más débil. */
  flap(context, output, time) {
    const wing = { filter: 'bandpass', from: 330, to: 400, quality: 5 };
    playNoise(context, output, time, { ...wing, duration: 0.2, volume: 5.5, attack: 0.075, decay: 0.018 });
    playNoise(context, output, time + 0.08, { ...wing, duration: 0.24, volume: 1.3, attack: 0.045, decay: 0.04 });
  },

  /** Punto: campanilla de dos notas; la segunda es más aguda y queda resonando. */
  score(context, output, time) {
    const chime = { wave: CHIME_HARMONICS, attack: 0.006 };
    playTone(context, output, time, { ...chime, from: 1661, duration: 0.135, volume: 0.24, decay: 0.14 });
    playTone(context, output, time + 0.12, { ...chime, from: 2095, duration: 0.8, volume: 0.24, decay: 0.21 });
  },

  /** Moneda: dos notas breves y más graves que las del punto, para distinguirlas. */
  coin(context, output, time) {
    playTone(context, output, time, { wave: 'square', from: 988, duration: 0.08, volume: 0.13 });
    playTone(context, output, time + 0.075, { wave: 'square', from: 1319, duration: 0.24, volume: 0.13 });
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
