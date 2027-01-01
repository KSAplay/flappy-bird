import { DESIGN, MEDALS } from '../config.js';
import { exportImage } from '../core/image-export.js';
import { clamp } from '../core/math.js';
import { SPRITES } from '../data/sprites.js';
import { Button, chooseTextButton, createButtonRow } from '../ui/button.js';
import { drawEarnedAchievements, drawEarnedCoins, drawResultPanel, MEDAL_POSITION } from '../ui/result-panel.js';
import { createScoreCard } from '../ui/score-card.js';
import { drawTitle } from '../ui/title.js';
import { Sparkles } from '../world/sparkles.js';
import { NameScene } from './name-scene.js';
import { Scene } from './scene.js';

const TITLE_Y = 39;
const PANEL = { x: 16, y: 101 };
const BUTTONS_Y = 215;
const SHARE_BUTTON_Y = 236;
/** Segundos que se ve en el botón de compartir si la imagen se ha copiado. */
const SHARE_STATUS_TIME = 2.5;

/** Momentos de la animación, en segundos desde que se abre. */
const PANEL_START = 0.25;
const PANEL_END = 0.6;
const COUNT_END = 1.1;
const BUTTONS_START = 1.3;
const SPARKLE_INTERVAL = 0.55;

/** Resultado de la partida, encima del mundo detenido. */
export class GameOverScene extends Scene {
  isOpaque = false;

  /**
   * Con `isTest`, la puntuación no cuenta: ni récord, ni clasificación, ni se puede compartir.
   * `coins` son las monedas recogidas en la partida y `achievements`, los nombres de los logros conseguidos.
   * `drawWorld(graphics)` dibuja la partida terminada.
   */
  constructor(game, score, { isTest, coins, achievements, drawWorld }) {
    super(game);
    const { save } = game;
    this.drawWorld = drawWorld;
    this.canShare = !isTest;
    /** Texto del botón de compartir, por su nombre en texts.share, y segundos hasta que vuelve al normal. */
    this.shareStatus = 'ready';
    this.shareStatusTime = 0;
    this.score = score;
    this.coins = coins;
    this.achievements = achievements;
    this.previousBest = save.best;
    this.isRecord = !isTest && score > save.best;
    this.medal = MEDALS.findLast(({ minScore }) => score >= minScore);
    // Se guarda ya con el último nombre usado, por si el jugador cierra antes de escribirlo. Si cancela, se deshace.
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
    const buttons = createButtonRow(
      game.fonts.text,
      [
        { text: texts.home, onPress: () => game.goTo('menu') },
        { text: texts.retry, onPress: () => game.goTo('play') },
      ],
      this.atGround(DESIGN.WIDTH / 2, BUTTONS_Y),
    );
    return this.canShare ? [...buttons, this.#createShareButton()] : buttons;
  }

  /** Tiene siempre el mismo ancho, aunque cambie su texto. */
  #createShareButton() {
    const { fonts, texts } = this.game;
    const widths = Object.values(texts.share).map((text) => fonts.text.measure(text));
    const states = chooseTextButton(Math.max(...widths));
    return new Button({
      ...this.atGround((DESIGN.WIDTH - states.normal.w) / 2, SHARE_BUTTON_Y),
      states,
      label: texts.share[this.shareStatus],
      onPress: () => this.#share(),
    });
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
    this.#updateShareStatus(dt);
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
      const y = PANEL.y + middle + remaining * height;
      graphics.translated(left + PANEL.x, y, () => this.#drawPanel(graphics));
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
      const options = { isRecord: this.isRecord, onCancel: () => this.#discardScore() };
      this.game.scenes.push(new NameScene(this.game, this.rankingEntry, options));
    }
  }

  /** La puntuación no se guarda, así que tampoco cuenta como récord: el panel vuelve a enseñar el anterior. */
  #discardScore() {
    this.game.save.undoRanking();
    this.isRecord = false;
  }

  /** Copia una imagen vertical con el resultado y la dirección del juego. */
  async #share() {
    const card = createScoreCard(this.game, this.#getResult(), this.drawWorld);
    try {
      this.shareStatus = await exportImage(card, `flappy-bird-${this.score}.png`);
    } catch (error) {
      console.error(error);
      this.shareStatus = 'failed';
    }
    this.shareStatusTime = SHARE_STATUS_TIME;
    this.refresh();
  }

  #updateShareStatus(dt) {
    if (this.shareStatusTime === 0) return;
    this.shareStatusTime = Math.max(0, this.shareStatusTime - dt);
    if (this.shareStatusTime > 0) return;
    this.shareStatus = 'ready';
    this.refresh();
  }

  /** Lo que enseña el panel cuando acaba la animación. */
  #getResult() {
    const { score, medal, isRecord } = this;
    return { score, medal, isRecord, best: isRecord ? score : this.previousBest };
  }

  #updateSparkles(dt) {
    this.sparkles.update(dt);
    if (!this.medal || this.time < COUNT_END) return;
    this.sparkleTimer += dt;
    if (this.sparkleTimer < SPARKLE_INTERVAL) return;
    this.sparkleTimer = 0;
    const { w } = SPRITES[this.medal.sprite];
    const { x, y } = MEDAL_POSITION;
    this.sparkles.add('white', x + 3 + Math.random() * (w - 6), y + 3 + Math.random() * (w - 6));
  }

  #drawPanel(graphics) {
    const counted = clamp((this.time - PANEL_END) / (COUNT_END - PANEL_END), 0, 1);
    const isRevealed = this.time >= COUNT_END;
    const result = isRevealed
      ? this.#getResult()
      : { score: Math.round(this.score * counted), best: this.previousBest };
    drawResultPanel(graphics, this.game, result);
    if (this.coins > 0) drawEarnedCoins(graphics, this.game.fonts.score, Math.round(this.coins * counted));
    drawEarnedAchievements(graphics, this.achievements);
    if (isRevealed && this.medal) this.sparkles.draw(graphics);
  }
}
