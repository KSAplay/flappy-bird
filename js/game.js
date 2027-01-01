import { SILENCE } from './audio/ambience.js';
import { AudioManager } from './audio/audio-manager.js';
import { Achievements } from './core/achievements.js';
import { GameLoop } from './core/game-loop.js';
import { Graphics } from './core/graphics.js';
import { Input } from './core/input.js';
import { createGraySheet } from './core/pixels.js';
import { SaveData } from './core/save-data.js';
import { SceneManager } from './core/scene-manager.js';
import { Viewport } from './core/viewport.js';
import { TEXTS } from './data/texts.js';
import { ROUTES } from './scenes/routes.js';
import { AchievementNotice } from './ui/achievement-notice.js';
import { Cursor } from './ui/cursor.js';
import { createFonts } from './ui/fonts.js';
import { NameInput } from './ui/name-input.js';
import { PageInfo } from './ui/page-info.js';
import { RotateNotice } from './ui/rotate-notice.js';
import { Background } from './world/background.js';

/** Tono más oscuro y más claro de los iconos de los logros pendientes, de 0 a 255. */
const LOCKED_ICON_TONES = [110, 205];

/** Reúne los servicios que comparten las escenas y mueve el juego. */
export class Game {
  constructor({ canvas, nameForm, rotateNotice, loading, info }, images) {
    this.loading = loading;
    this.save = new SaveData();
    this.settings = this.save.settings;
    this.audio = new AudioManager(this.settings);
    this.fonts = createFonts(images);
    images.lockedAchievements = createGraySheet(images.achievements, ...LOCKED_ICON_TONES);
    this.graphics = new Graphics(canvas.getContext('2d', { alpha: false }), images);
    this.nameInput = new NameInput(nameForm);
    this.rotateNotice = new RotateNotice(rotateNotice);
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    this.background = new Background(images, {
      reducedMotion: this.reducedMotion,
      onThunder: () => this.audio.play('thunder'),
    });

    this.pageInfo = new PageInfo(info);
    this.scenes = new SceneManager();
    this.viewport = new Viewport(canvas, () => this.#onResize());
    this.input = new Input(canvas, this.viewport, this.scenes);
    this.cursor = new Cursor(this.viewport);
    this.achievementNotice = new AchievementNotice(this.audio);
    this.achievements = new Achievements(this.save, (achievement) => this.achievementNotice.add(achievement));
    this.achievements.recognizePast();
    this.loop = new GameLoop((dt) => this.#update(dt), () => this.#draw());
    this.isStarted = false;
    document.addEventListener('fullscreenchange', () => this.scenes.refresh());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.#pause();
    });
  }

  get view() {
    return this.viewport.view;
  }

  get texts() {
    return TEXTS[this.settings.language];
  }

  /** Cambia de pantalla principal. Los nombres están en scenes/routes.js. */
  goTo(name) {
    this.audio.play('swoosh');
    this.scenes.change(new ROUTES[name](this));
  }

  setLanguage(language) {
    this.save.changeSetting('language', language);
    this.#applyLanguage();
    this.scenes.refresh();
  }

  /** La primera medida de la pantalla pone el juego en marcha. */
  #onResize() {
    this.background.resize(this.view);
    this.#applyLanguage();
    if (this.rotateNotice.isVisible) this.#pause();

    if (this.isStarted) {
      this.scenes.refresh();
      // Cambiar el tamaño borra el lienzo: se repinta ya para que no parpadee.
      this.#draw();
    } else {
      this.isStarted = true;
      this.background.setDecor(this.save.decor);
      this.scenes.push(new ROUTES.menu(this));
      this.loop.start();
      // Se pinta ya para que el paisaje sustituya a la pantalla de carga sin un parpadeo.
      this.#draw();
      this.loading.hidden = true;
    }
  }

  #applyLanguage() {
    document.documentElement.lang = this.settings.language;
    this.rotateNotice.update(this.view, this.texts.rotate);
  }

  #pause() {
    this.scenes.current?.pause?.();
  }

  #update(dt) {
    this.audio.update(this.scenes.current?.isFrozen ? SILENCE : this.background.weather.sound);
    this.scenes.update(dt);
    this.achievementNotice.update(dt);
    this.cursor.update(dt);
  }

  #draw() {
    this.graphics.begin(this.view);
    this.scenes.draw(this.graphics);
    this.achievementNotice.draw(this.graphics, this);
    this.cursor.draw(this.graphics);
  }
}
