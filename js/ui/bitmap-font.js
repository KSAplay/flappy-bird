/** Acento agudo combinado, tal como lo separa normalize('NFD'). */
const ACUTE_ACCENT = '\u0301';
/** Lo que sube la tilde sobre la letra: queda un píxel entre las dos, como en la Ñ de la hoja. */
const ACCENT_LIFT = 2;

/**
 * Fuente dibujada en una hoja con celdas iguales. El ancho de cada letra se mide en la
 * propia imagen, y las versiones de color se guardan para no volver a teñirlas.
 */
export class BitmapFont {
  /**
   * @param {HTMLImageElement} image
   * @param {object} options
   * @param {string[]} options.rows Caracteres de cada fila de la hoja.
   * @param {number} options.cellWidth
   * @param {number} options.cellHeight
   * @param {number} options.baselineOffset Filas vacías encima de las mayúsculas en cada celda.
   * @param {number} options.spaceWidth
   * @param {number} [options.letterSpacing] Píxeles entre letras; con un valor negativo se enciman.
   */
  constructor(image, { rows, cellWidth, cellHeight, baselineOffset, spaceWidth, letterSpacing = 1 }) {
    this.image = image;
    this.cellHeight = cellHeight;
    /** Distancia entre líneas. Con menos, las tildes se pegan a la de arriba y una T parece una J. */
    this.lineHeight = cellHeight + 2;
    this.baselineOffset = baselineOffset;
    this.spaceWidth = spaceWidth;
    this.letterSpacing = letterSpacing;
    this.tinted = new Map();
    this.glyphs = measureGlyphs(image, rows, cellWidth, cellHeight);
  }

  measure(text) {
    let width = -this.letterSpacing;
    for (const character of text.normalize('NFC')) width += this.#getAdvance(character);
    return Math.max(width, 0);
  }

  /**
   * Escribe con la parte alta de las mayúsculas en `y`.
   * @param {object} [options]
   * @param {string} [options.color] Sin color se usan los de la hoja.
   * @param {string} [options.shadow] Color de la sombra, un píxel más abajo.
   * @param {'left' | 'center' | 'right'} [options.align]
   */
  draw(graphics, text, x, y, { color, shadow, align = 'left' } = {}) {
    if (shadow) this.draw(graphics, text, x, y + 1, { color: shadow, align });

    const source = color ? this.#getTinted(color) : this.image;
    const width = align === 'left' ? 0 : this.measure(text);
    let cursor = Math.round(align === 'center' ? x - width / 2 : x - width);
    for (const character of text.normalize('NFC')) {
      this.#drawCharacter(graphics, source, character, cursor, y);
      cursor += this.#getAdvance(character);
    }
  }

  /** Escribe un texto con saltos de línea; `y` es la parte alta de la primera. Admite lo mismo que `draw`. */
  drawLines(graphics, text, x, y, options) {
    text.split('\n').forEach((line, i) => this.draw(graphics, line, x, y + i * this.lineHeight, options));
  }

  #drawCharacter(graphics, source, character, x, y) {
    const { base, isAccented } = this.#resolve(character);
    const glyph = this.glyphs.get(base);
    if (!glyph) return;
    this.#drawGlyph(graphics, source, glyph, x, y);

    const accent = this.glyphs.get('´');
    if (isAccented && accent) {
      const accentX = x + Math.ceil((glyph.w - accent.w) / 2);
      this.#drawGlyph(graphics, source, accent, accentX, y - ACCENT_LIFT);
    }
  }

  #drawGlyph(graphics, source, glyph, x, y) {
    const top = graphics.snap(y - this.baselineOffset);
    graphics.context.drawImage(
      source,
      glyph.x, glyph.y, glyph.w, this.cellHeight,
      graphics.snap(x), top, glyph.w, this.cellHeight,
    );
  }

  #getAdvance(character) {
    const glyph = this.glyphs.get(this.#resolve(character).base);
    return (glyph?.w ?? this.spaceWidth) + this.letterSpacing;
  }

  /** Las vocales con tilde no están en la hoja: se componen con la letra y el acento. */
  #resolve(character) {
    if (this.glyphs.has(character)) return { base: character, isAccented: false };
    const [base, mark] = character.normalize('NFD');
    return { base, isAccented: mark === ACUTE_ACCENT };
  }

  #getTinted(color) {
    let canvas = this.tinted.get(color);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = this.image.width;
      canvas.height = this.image.height;
      const context = canvas.getContext('2d');
      context.drawImage(this.image, 0, 0);
      context.globalCompositeOperation = 'source-in';
      context.fillStyle = color;
      context.fillRect(0, 0, canvas.width, canvas.height);
      this.tinted.set(color, canvas);
    }
    return canvas;
  }
}

/** Recorta cada celda por los lados para conocer el ancho real de la letra. */
function measureGlyphs(image, rows, cellWidth, cellHeight) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, image.width, image.height);

  const isColumnEmpty = (x, top) => {
    for (let y = top; y < Math.min(top + cellHeight, image.height); y++) {
      if (data[(y * image.width + x) * 4 + 3] > 0) return false;
    }
    return true;
  };

  const glyphs = new Map();
  rows.forEach((characters, row) => {
    [...characters].forEach((character, column) => {
      const top = row * cellHeight;
      let left = column * cellWidth;
      let right = Math.min(left + cellWidth, image.width) - 1;
      while (left < right && isColumnEmpty(left, top)) left += 1;
      while (right > left && isColumnEmpty(right, top)) right -= 1;
      glyphs.set(character, { x: left, y: top, w: right - left + 1 });
    });
  });
  return glyphs;
}
