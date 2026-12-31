import { DESIGN, MEDALS } from '../config.js';
import { clamp } from '../core/math.js';
import { FLAT_TAGS, SPRITES } from '../data/sprites.js';
import { COLORS } from '../data/colors.js';
import { createButtonRow } from '../ui/button.js';
import { drawTitle } from '../ui/title.js';
import { Sparkles } from '../world/sparkles.js';
import { NameScene } from './name-scene.js';
import { Scene } from './scene.js';

const TITLE_Y = 39;
const PANEL = { x: 16, y: 101 };
const MEDAL = { x: 61, y: 121 };
const NEW_TAG = { x: 58, y: 141 };
const BUTTONS_Y = 219;
/** Centro de cada columna del panel y altura de sus textos. */
const SCORE_X = 39.5;
const BEST_X = 106.5;
const MEDAL_X = 73;
const LABEL_Y = 118;
const MEDAL_LABEL_Y = 112;
const NUMBER_Y = 127;

/** Momentos de la animación, en segundos desde que se abre. */
const PANEL_START = 0.25;
const PANEL_END = 0.6;
const COUNT_END = 1.1;
const BUTTONS_START = 1.3;
const SPARKLE_INTERVAL = 0.55;

/** Resultado de la partida, encima del mundo detenido. */
export class GameOverScene extends Scene {
  isOpaque = false;

  /** Con `isTest`, la puntuación no cuenta: ni récord ni clasificación. */
  constructor(game, score, { isTest }) {
    super(game);
    const { save } = game;
    this.score = score;
    this.previousBest = save.best;
    this.isRecord = !isTest && score > save.best;
    this.medal = MEDALS.findLast(({ minScore }) => score >= minScore);
    // Se guarda ya con el último nombre usado, por si el jugador cierra antes de escribirlo.
    const isRanked = !isTest && save.isRankingScore(score);
    this.rankingEntry = isRanked ? save.addToRanking(save.playerName, score) : null;

    this.sparkles = new Sparkles();
    this.time = 0;
    this.sparkleTimer = 0;
  }

  enter() {
    super.enter();
    this.game.audio.playGameOverMusic();
  }

  createButtons() {
    if (this.time < BUTTONS_START) return [];
    const { game } = this;
    const { texts } = game;
    return createButtonRow(
      game.fonts.text,
      [
        { text: texts.home, onPress: () => game.goTo('menu') },
        { text: texts.retry, onPress: () => game.goTo('play') },
      ],
      this.atGround(DESIGN.WIDTH / 2, BUTTONS_Y),
    );
  }

  /** La tecla de confirmar repite partida, que es lo más habitual. */
  keyDown(action) {
    if (action === 'confirm' && this.buttons.focusIndex === -1 && this.time >= BUTTONS_START) {
      this.buttons.focusIndex = 1;
    }
    super.keyDown(action);
  }

  update(dt) {
    super.update(dt);
    const previousTime = this.time;
    this.time += dt;
    const reached = (moment) => previousTime < moment && this.time >= moment;

    if (reached(PANEL_START)) this.game.audio.play('swoosh');
    if (reached(COUNT_END)) this.#revealResult();
    if (reached(BUTTONS_START)) this.#finishAnimation();
    this.#updateSparkles(dt);
  }

  draw(graphics) {
    const { texts } = this.game;
    this.drawInMiddle(graphics, () => {
      graphics.faded(this.time / PANEL_START, () => drawTitle(graphics, texts.titles.gameOver, TITLE_Y));
    });

    const progress = (this.time - PANEL_START) / (PANEL_END - PANEL_START);
    if (progress > 0) {
      // El panel sube desde fuera de la pantalla y frena al llegar.
      const remaining = (1 - Math.min(progress, 1)) ** 3;
      const { left, middle, height } = this.game.view;
      graphics.translated(left, middle + remaining * height, () => this.#drawPanel(graphics));
    }
    // Mientras se escribe el nombre, los botones no responden: se ocultan.
    if (this.game.scenes.current === this) this.drawButtons(graphics);
  }

  #revealResult() {
    const { audio } = this.game;
    if (this.isRecord) audio.play('record');
    else if (this.medal) audio.play('medal');
  }

  #finishAnimation() {
    this.refresh();
    if (this.rankingEntry) {
      this.game.scenes.push(new NameScene(this.game, this.rankingEntry, this.isRecord));
    }
  }

  #updateSparkles(dt) {
    this.sparkles.update(dt);
    if (!this.medal || this.time < COUNT_END) return;
    this.sparkleTimer += dt;
    if (this.sparkleTimer < SPARKLE_INTERVAL) return;
    this.sparkleTimer = 0;
    const { w } = SPRITES[this.medal.sprite];
    this.sparkles.add('white', MEDAL.x + 3 + Math.random() * (w - 6), MEDAL.y + 3 + Math.random() * (w - 6));
  }

  #drawPanel(graphics) {
    const { fonts, texts } = this.game;
    const label = { color: COLORS.LABEL, shadow: COLORS.SAND_LIGHT, align: 'center' };
    const isRevealed = this.time >= COUNT_END;
    const counted = clamp((this.time - PANEL_END) / (COUNT_END - PANEL_END), 0, 1);
    const best = isRevealed && this.isRecord ? this.score : this.previousBest;

    graphics.sprite(SPRITES.panelScore, PANEL.x, PANEL.y);
    fonts.text.draw(graphics, texts.score, SCORE_X, LABEL_Y, label);
    fonts.text.draw(graphics, texts.medal, MEDAL_X, MEDAL_LABEL_Y, label);
    fonts.text.draw(graphics, texts.best, BEST_X, LABEL_Y, label);
    fonts.score.draw(graphics, String(Math.round(this.score * counted)), SCORE_X, NUMBER_Y, { align: 'center' });
    fonts.score.draw(graphics, String(best), BEST_X, NUMBER_Y, { align: 'center' });

    if (isRevealed && this.medal) {
      graphics.sprite(SPRITES[this.medal.sprite], MEDAL.x, MEDAL.y);
      this.sparkles.draw(graphics);
    }
    if (isRevealed && this.isRecord) this.#drawNewTag(graphics);
  }

  #drawNewTag(graphics) {
    const { fonts, texts } = this.game;
    const tag = FLAT_TAGS.find(({ w }) => w >= fonts.text.measure(texts.new) + 2);
    const centerX = NEW_TAG.x + 14;
    graphics.sprite(tag, centerX - tag.w / 2, NEW_TAG.y);
    fonts.text.draw(graphics, texts.new, centerX, NEW_TAG.y + 1, { color: COLORS.WHITE, align: 'center' });
  }
}
