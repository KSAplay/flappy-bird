/**
 * Efectos de sonido generados por código. Cada función recibe el contexto de audio,
 * la salida y el instante en que empieza a sonar.
 */

/** Volumen casi nulo: las rampas exponenciales no admiten el cero. */
const SILENCE = 0.0001;

/** Nota que se desliza de una frecuencia a otra (Hz) y se apaga. */
function playTone(context, output, start, {
  wave,
  from,
  to = from,
  duration,
  volume,
  attack = 0.004,
}) {
  const oscillator = context.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);

  oscillator.connect(createEnvelope(context, output, start, duration, volume, attack));
  oscillator.start(start);
  oscillator.stop(start + duration);
}

/** Ruido filtrado cuya frecuencia central se desliza: sirve para aire y golpes. */
function playNoise(context, output, start, {
  filter,
  from,
  to = from,
  quality = 1,
  duration,
  volume,
  attack = 0.004,
}) {
  const source = context.createBufferSource();
  source.buffer = getNoiseBuffer(context);

  const biquad = context.createBiquadFilter();
  biquad.type = filter;
  biquad.Q.value = quality;
  biquad.frequency.setValueAtTime(from, start);
  biquad.frequency.exponentialRampToValueAtTime(to, start + duration);

  source.connect(biquad);
  biquad.connect(createEnvelope(context, output, start, duration, volume, attack));
  source.start(start);
  source.stop(start + duration);
}

function createEnvelope(context, output, start, duration, volume, attack) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(SILENCE, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(SILENCE, start + duration);
  gain.connect(output);
  return gain;
}

/** Un segundo de ruido blanco por contexto, reutilizado por todos los efectos. */
const noiseBuffers = new WeakMap();

function getNoiseBuffer(context) {
  let buffer = noiseBuffers.get(context);
  if (!buffer) {
    buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    noiseBuffers.set(context, buffer);
  }
  return buffer;
}

export const EFFECTS = Object.freeze({
  /** Aleteo: soplido corto que sube de tono. */
  flap(context, output, time) {
    playNoise(context, output, time, {
      filter: 'bandpass',
      from: 500,
      to: 1900,
      duration: 0.1,
      volume: 0.9,
      attack: 0.02,
    });
    playTone(context, output, time, { wave: 'triangle', from: 260, to: 620, duration: 0.09, volume: 0.2 });
  },

  /** Punto: dos notas agudas seguidas. */
  score(context, output, time) {
    playTone(context, output, time, { wave: 'square', from: 988, duration: 0.08, volume: 0.13 });
    playTone(context, output, time + 0.075, { wave: 'square', from: 1319, duration: 0.24, volume: 0.13 });
  },

  /** Moneda: más aguda y breve que el punto, para distinguirlas. */
  coin(context, output, time) {
    playTone(context, output, time, { wave: 'triangle', from: 1568, duration: 0.06, volume: 0.24 });
    playTone(context, output, time + 0.05, { wave: 'triangle', from: 2093, duration: 0.18, volume: 0.24 });
  },

  /** Tinta: burbuja que sube. */
  ink(context, output, time) {
    playTone(context, output, time, { wave: 'sine', from: 300, to: 900, duration: 0.12, volume: 0.35 });
    playTone(context, output, time + 0.09, {
      wave: 'sine',
      from: 500,
      to: 1400,
      duration: 0.16,
      volume: 0.3,
    });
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

  /** Caída después del choque: silbido que baja. */
  fall(context, output, time) {
    playTone(context, output, time, {
      wave: 'triangle',
      from: 1050,
      to: 170,
      duration: 0.55,
      volume: 0.3,
      attack: 0.03,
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
});
