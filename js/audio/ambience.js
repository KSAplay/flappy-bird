import { getNoiseBuffer } from './effects.js';

/** Volumen con el fenómeno al máximo. */
const RAIN_VOLUME = 0.12;
const WIND_VOLUME = 0.55;
/** Tono del viento suave y al máximo, en hercios. */
const WIND_PITCH = Object.freeze({ soft: 260, strong: 640 });
/** Segundos que tarda cada cambio en notarse. */
const SMOOTHING = 0.25;

/** Sonido continuo de lluvia y viento: ruido filtrado que se repite sin fin. */
export class Ambience {
  constructor(context, output) {
    this.context = context;
    this.rain = this.#createLoop(output, [
      { type: 'highpass', frequency: 1100 },
      { type: 'lowpass', frequency: 7500 },
    ]);
    this.wind = this.#createLoop(output, [{ type: 'bandpass', frequency: WIND_PITCH.soft, Q: 1.4 }]);
  }

  /** `rain` y `wind` van de 0 a 1. */
  setLevels({ rain, wind }) {
    const now = this.context.currentTime;
    const pitch = WIND_PITCH.soft + (WIND_PITCH.strong - WIND_PITCH.soft) * wind;
    this.rain.gain.gain.setTargetAtTime(rain * RAIN_VOLUME, now, SMOOTHING);
    this.wind.gain.gain.setTargetAtTime(wind * wind * WIND_VOLUME, now, SMOOTHING);
    this.wind.filters[0].frequency.setTargetAtTime(pitch, now, SMOOTHING);
  }

  #createLoop(output, filterOptions) {
    const source = new AudioBufferSourceNode(this.context, { buffer: getNoiseBuffer(this.context), loop: true });
    const filters = filterOptions.map((options) => new BiquadFilterNode(this.context, options));
    const gain = new GainNode(this.context, { gain: 0 });
    [source, ...filters, gain, output].reduce((from, to) => from.connect(to));
    source.start();
    return { filters, gain };
  }
}
