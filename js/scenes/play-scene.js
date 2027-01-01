import { DESIGN } from '../config.js';
import { ARROW_TAGS, SPRITES } from '../data/sprites.js';
import { COLORS } from '../data/colors.js';
import { createIconButton } from '../ui/button.js';
import { createDeveloperButtons, drawDeveloperLabels, getDeveloperPanelPosition } from '../ui/developer-panel.js';
import { GapHint } from '../ui/gap-hint.js';
import { drawCoins, drawPowerUps, drawScore } from '../ui/hud.js';
import { drawTitle } from '../ui/title.js';
import { DeveloperControls } from '../world/developer-controls.js';
import { RunProgress } from '../world/run-progress.js';
import { World } from '../world/world.js';
import { CountdownScene } from './countdown-scene.js';
import { GameOverScene } from './game-over-scene.js';
import { PauseScene } from './pause-scene.js';
import { Scene } from './scene.js';

/** Los movimientos largos se dividen para no atravesar tuberías ni monedas. */
const MAX_STEP_TIME = 1 / 60;
/** Segundos entre tocar el suelo y mostrar el resultado. */
const GAME_OVER_DELAY = 0.45;
const FLASH_TIME = 0.18;
/** Segundos que tardan en desaparecer las instrucciones al empezar. */
const TUTORIAL_FADE_TIME = 0.25;
/** Distancia de los avisos de logros a la parte de arriba del suelo. */
const NOTICE_OFFSET_Y = 12;
/** Retardo del silbido de caída, para que no tape el golpe. */
const FALL_SOUND_DELAY = 180;

/** Instrucciones según el dispositivo: dibujo, texto y posición de su etiqueta. */
const TUTORIAL_POSITION = { x: 62, y: 111 };
const TUTORIALS = Object.freeze({
  touch: { sprite: SPRITES.tutorialTouch, text: 'touch', tagX: 16 },
  mouse: { sprite: SPRITES.tutorialMouse, text: 'click', tagX: 16 },
  keyboard: { sprite: SPRITES.tutorialKeyboard, text: 'press', tagX: 20 },
});
const TAG_Y = 25;
const TAG_TEXT_OFFSET = { x: 6, y: 2 };
const TAG_PADDING = 9;

/** La partida, desde «Prepárate» hasta que el pájaro toca el suelo. */
export class PlayScene extends Scene {
  constructor(game) {
    super(game);
    this.world = new World({
      birdOptions: { color: game.save.birds.selected, outfit: game.save.outfit },
      pipeColor: game.save.pipes.selected,
      background: game.background,
      events: this.#createEvents(),
    });
    /** Apunta lo que pasa para los logros, o null si la partida no cuenta. */
    this.progress = new RunProgress(game.achievements, this.world);
    /** Logros que ya se tenían al empezar. */
    this.previousAchievements = game.achievements.unlocked.length;
    /** Controles del modo desarrollador, o null si está apagado. */
    this.developer = null;
    /** Una partida que ha estado en modo desarrollador no guarda ni monedas ni puntuación. */
    this.isTest = false;
    /** Monedas recogidas en esta partida, sin contar las del modo desarrollador. */
    this.earnedCoins = 0;
    /** Monedas recogidas en modo desarrollador: empiezan en cero y no se guardan. */
    this.testCoins = 0;
    this.gapHint = new GapHint();
    this.flash = 0;
    this.tutorialAlpha = 1;
    this.landedTime = 0;
    this.isFinished = false;
  }

  enter() {
    this.#syncDeveloperMode();
    super.enter();
    this.game.audio.playGameMusic();
  }

  /** En la pausa se puede haber cambiado el modo desarrollador. */
  resume() {
    this.#syncDeveloperMode();
    super.resume();
  }

  exit() {
    this.developer?.release();
  }

  createButtons() {
    const { view, texts, save } = this.game;
    const pauseButton = createIconButton('pause', { x: 8, y: view.safeTop + 8 }, () => this.pause());
    if (!this.developer) return [pauseButton];
    const position = getDeveloperPanelPosition(view);
    const options = { texts, birdColor: save.birds.selected, position };
    return [pauseButton, ...createDeveloperButtons(this.developer, options)];
  }

  pause() {
    const { state } = this.world;
    const isCurrent = this.game.scenes.current === this;
    if (isCurrent && (state === 'ready' || state === 'playing')) {
      this.game.scenes.push(new PauseScene(this.game, () => this.#continue()));
    }
  }

  pointerDown(point) {
    const { cssPixelsPerUnit } = this.game.view;
    // Cuenta al tocar, no al soltar: el aleteo tiene que ser inmediato.
    const isOnButton = this.buttons.pointerDown(point, cssPixelsPerUnit);
    if (!isOnButton && !this.developer) this.world.flap();
  }

  keyDown(action) {
    if (action === 'cancel') this.pause();
    else if (this.developer) super.keyDown(action);
    else if (action === 'confirm' || action === 'up') this.world.flap();
  }

  update(dt) {
    const steps = Math.max(1, Math.ceil(dt / MAX_STEP_TIME - 0.001));
    for (let i = 0; i < steps; i++) this.world.update(dt / steps, this.game.view);
    if (this.world.state === 'playing') this.progress?.update(dt);

    this.game.background.update(dt, this.world.speed, true);
    this.gapHint.update(dt, {
      pipes: this.world.pipes,
      birdX: this.world.bird.x,
      rightEdge: this.#rightEdge,
      speed: this.world.state === 'playing' ? this.world.speed : 0,
    });
    this.flash = Math.max(0, this.flash - dt / FLASH_TIME);
    if (this.world.state !== 'ready') {
      this.tutorialAlpha = Math.max(0, this.tutorialAlpha - dt / TUTORIAL_FADE_TIME);
    }
    if (this.world.state === 'landed') this.#waitForGameOver(dt);
  }

  draw(graphics) {
    const { game, world } = this;
    const { view } = game;
    this.#drawWorld(graphics);

    this.drawOnGround(graphics, () => this.gapHint.draw(graphics, this.#rightEdge));
    // En pausa se ocultan las instrucciones para que no se mezclen con su menú.
    const showsTutorial = this.tutorialAlpha > 0 && game.scenes.current === this && !this.developer;
    if (showsTutorial) graphics.faded(this.tutorialAlpha, () => this.#drawTutorial(graphics));
    if (this.flash > 0) {
      graphics.faded(this.flash, () => graphics.rect(COLORS.WHITE, 0, 0, view.width, view.height));
    }
    const showsCoins = world.state !== 'ready';
    const coinsLeft = showsCoins
      ? drawCoins(graphics, game.fonts.score, this.developer ? this.testCoins : game.save.coins, view)
      : undefined;
    if (this.isFinished) return;

    drawScore(graphics, game.fonts.counter, world.score, view, coinsLeft);
    drawPowerUps(graphics, world.powerUps, view);
    if (world.state !== 'ready' && world.state !== 'playing') return;
    this.drawButtons(graphics);
    if (this.developer) {
      drawDeveloperLabels(graphics, game.fonts.text, game.texts, getDeveloperPanelPosition(view));
    }
  }

  /** Cierra la pausa. Si el pájaro estaba en el aire y lo lleva el jugador, antes hay una cuenta atrás. */
  #continue() {
    const { scenes } = this.game;
    scenes.pop();
    if (this.world.state !== 'playing' || this.developer) return;
    scenes.push(new CountdownScene(this.game, { onSkip: () => this.world.flap(), onPause: () => this.pause() }));
  }

  /** En la partida salen sobre el suelo, para no tapar las tuberías. */
  get noticeY() {
    return this.atGround(0, DESIGN.GROUND_Y + NOTICE_OFFSET_Y).y;
  }

  /** Borde derecho de la pantalla en coordenadas del diseño. */
  get #rightEdge() {
    const { left, width } = this.game.view;
    return width - left;
  }

  /** Pasa el mando a la máquina o se lo devuelve al jugador, según los ajustes. */
  #syncDeveloperMode() {
    const isOn = this.game.settings.developer;
    if (isOn && !this.developer) {
      this.developer = new DeveloperControls(this.world);
      this.isTest = true;
      this.progress = null;
    } else if (!isOn && this.developer) {
      this.developer.release();
      this.developer = null;
    }
  }

  #createEvents() {
    const { audio, save } = this.game;
    return {
      onFlap: () => audio.play('flap'),
      onScore: (score) => {
        audio.play('score', score);
        this.progress?.passPipe(score);
      },
      onCoin: (value) => {
        if (this.isTest) {
          this.testCoins += value;
        } else {
          this.earnedCoins += value;
          save.addCoins(value);
          this.progress.collectCoin(value);
        }
        audio.play('coin', value);
      },
      onPowerUp: (type) => {
        audio.play('powerUp');
        this.progress?.collectPowerUp(type);
      },
      onPowerUpEnd: () => audio.play('powerDown'),
      onShieldBreak: () => {
        audio.play('shieldBreak');
        this.progress?.breakShield();
      },
      onSmash: () => {
        audio.play('smash');
        audio.vibrate(30);
        this.progress?.smashPipe();
      },
      onHit: (target) => {
        audio.stopMusic();
        audio.play('hit');
        audio.vibrate(80);
        if (!this.game.reducedMotion.matches) this.flash = 1;
        if (target === 'pipe') setTimeout(() => audio.play('fall'), FALL_SOUND_DELAY);
      },
      onLand: () => {
        this.landedTime = 0;
      },
    };
  }

  #waitForGameOver(dt) {
    this.landedTime += dt;
    if (this.isFinished || this.landedTime < GAME_OVER_DELAY) return;
    this.isFinished = true;
    this.game.scenes.push(
      new GameOverScene(this.game, this.world.score, {
        isTest: this.isTest,
        coins: this.earnedCoins,
        achievements: this.game.achievements.unlocked.slice(this.previousAchievements),
        drawWorld: (graphics) => this.#drawWorld(graphics),
      }),
    );
  }

  /** La partida sin nada de la interfaz. */
  #drawWorld(graphics) {
    this.game.background.drawScenery(graphics);
    this.world.draw(graphics, this.game.view);
  }

  #drawTutorial(graphics) {
    const { fonts, input, texts } = this.game;
    const { sprite, text, tagX } = TUTORIALS[input.device];
    const label = texts[text];
    const tag = ARROW_TAGS.find(({ w }) => w >= fonts.text.measure(label) + TAG_PADDING);

    this.drawInMiddle(graphics, () => drawTitle(graphics, texts.titles.ready, 39));
    // Va con el mundo, igual que el pájaro, para que no se encimen en pantallas altas.
    this.drawOnGround(graphics, () => {
      const { x, y } = TUTORIAL_POSITION;
      graphics.sprite(sprite, x, y);
      graphics.sprite(tag, x + tagX, y + TAG_Y);
      fonts.text.draw(graphics, label, x + tagX + TAG_TEXT_OFFSET.x, y + TAG_Y + TAG_TEXT_OFFSET.y, {
        color: COLORS.WHITE,
      });
    });
  }
}
