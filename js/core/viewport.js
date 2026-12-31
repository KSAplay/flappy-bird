import { DESIGN } from '../config.js';

/**
 * Adapta el lienzo a la pantalla. Usa todos los píxeles físicos y elige la mayor escala
 * entera en la que cabe el diseño base; lo que sobra se rellena con más escenario.
 *
 * `view` describe la zona visible en píxeles lógicos:
 * - width, height, scale: tamaño visible y píxeles físicos por píxel lógico.
 * - left: x donde empieza la columna de 144 px del diseño, centrada.
 * - top: desplazamiento vertical del mundo respecto al diseño.
 * - middle: desplazamiento vertical de los paneles, para que queden centrados.
 * - safeTop: alto ocupado por la muesca del móvil.
 */
export class Viewport {
  constructor(canvas, onResize) {
    this.canvas = canvas;
    this.onResize = onResize;
    this.view = {
      width: DESIGN.WIDTH,
      height: DESIGN.HEIGHT,
      scale: 1,
      left: 0,
      top: 0,
      middle: 0,
      safeTop: 0,
      cssPixelsPerUnit: 1,
    };
    this.#observe();
  }

  /** Convierte una posición de la página en coordenadas lógicas de la vista. */
  toLogical(clientX, clientY) {
    const bounds = this.canvas.getBoundingClientRect();
    const unit = this.view.cssPixelsPerUnit;
    return { x: (clientX - bounds.left) / unit, y: (clientY - bounds.top) / unit };
  }

  #observe() {
    const observer = new ResizeObserver(([entry]) => {
      const { width: cssWidth, height: cssHeight } = entry.contentRect;
      const exact = entry.devicePixelContentBoxSize?.[0];
      const width = toPhysicalPixels(cssWidth, exact?.inlineSize);
      const height = toPhysicalPixels(cssHeight, exact?.blockSize);
      if (width > 0 && height > 0) this.#resize(width, height, cssWidth);
    });

    try {
      observer.observe(this.canvas, { box: 'device-pixel-content-box' });
    } catch {
      // Safari antiguo no admite esa opción: se calcula con devicePixelRatio.
      observer.observe(this.canvas);
    }
  }

  #resize(physicalWidth, physicalHeight, cssWidth) {
    this.canvas.width = physicalWidth;
    this.canvas.height = physicalHeight;

    const fit = Math.min(physicalWidth / DESIGN.WIDTH, physicalHeight / DESIGN.HEIGHT);
    const scale = fit >= 1 ? Math.floor(fit) : fit;
    const width = physicalWidth / scale;
    const height = physicalHeight / scale;
    const top = Math.round((height - DESIGN.HEIGHT) * DESIGN.EXTRA_SKY_RATIO);
    const cssPixelsPerUnit = cssWidth / width;

    Object.assign(this.view, {
      width,
      height,
      scale,
      left: Math.floor((width - DESIGN.WIDTH) / 2),
      top,
      middle: Math.round(top / 2),
      safeTop: Math.ceil(readSafeAreaTop() / cssPixelsPerUnit),
      cssPixelsPerUnit,
    });
    this.onResize(this.view);
  }
}

/**
 * Píxeles físicos que ocupa una medida CSS. El zoom del navegador cambia las dos cosas a la vez,
 * así que este resultado no varía y el juego conserva su tamaño.
 *
 * `exact` es la medida del navegador, sin errores de redondeo. Se descarta si no concuerda,
 * como ocurre al simular un móvil con las herramientas de desarrollo.
 */
function toPhysicalPixels(cssSize, exact) {
  const estimate = Math.round(cssSize * (window.devicePixelRatio || 1));
  return exact !== undefined && Math.abs(exact - estimate) <= 2 ? exact : estimate;
}

/** Alto de la muesca en píxeles CSS; css/styles.css lo expone como variable. */
function readSafeAreaTop() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--safe-top');
  return Number.parseFloat(value) || 0;
}
