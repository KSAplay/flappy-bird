import { ACHIEVEMENT_NOTICE } from '../config.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { COLORS } from '../data/colors.js';
import { ACHIEVEMENT_ICONS, SPRITES } from '../data/sprites.js';
import { drawPanel } from './panel.js';

/** Medidas del panel y posiciones dentro de él. */
const HEIGHT = 28;
const ICON = Object.freeze({ x: 6, y: 5 });
const TEXT_X = 27;
const NAME_Y = 7;
const REWARD_Y = 16;
const COIN_GAP = 2;
const PADDING_RIGHT = 8;

/** Aviso de los logros conseguidos, encima de cualquier pantalla. Si hay varios, salen de uno en uno. */
export class AchievementNotice {
  constructor(audio) {
    this.audio = audio;
    /** El primero es el que se está viendo. */
    this.queue = [];
    /** Segundos que lleva a la vista. */
    this.time = 0;
  }

  add(achievement) {
    this.queue.push(achievement);
    if (this.queue.length === 1) this.#showNext();
  }

  /** Quita los avisos que queden por enseñar. */
  clear() {
    this.queue = [];
  }

  update(dt) {
    if (this.queue.length === 0) return;
    this.time += dt;
    if (this.time < ACHIEVEMENT_NOTICE.DURATION) return;
    this.queue.shift();
    if (this.queue.length > 0) this.#showNext();
  }

  /** La pantalla de arriba decide a qué altura sale. */
  draw(graphics, { fonts, scenes, texts, view }) {
    if (this.queue.length === 0) return;
    const [{ name, reward }] = this.queue;
    const { DURATION, FADE_TIME } = ACHIEVEMENT_NOTICE;
    const label = texts.achievements[name].name;
    const width = TEXT_X + fonts.text.measure(label) + PADDING_RIGHT;
    const x = Math.round((view.width - width) / 2);
    const icon = ACHIEVEMENT_ICONS[ACHIEVEMENTS.findIndex((achievement) => achievement.name === name)];

    graphics.faded(Math.min(this.time, DURATION - this.time) / FADE_TIME, () => {
      graphics.translated(x, scenes.current.noticeY, () => {
        drawPanel(graphics, 0, 0, width, HEIGHT);
        graphics.sprite(icon, ICON.x, ICON.y);
        fonts.text.draw(graphics, label, TEXT_X, NAME_Y, { color: COLORS.HIGHLIGHT });
        graphics.sprite(SPRITES.miniCoin, TEXT_X, REWARD_Y);
        fonts.text.draw(graphics, `+${reward}`, TEXT_X + SPRITES.miniCoin.w + COIN_GAP, REWARD_Y, { color: COLORS.OUTLINE });
      });
    });
  }

  #showNext() {
    this.time = 0;
    this.audio.play('achievement');
  }
}
