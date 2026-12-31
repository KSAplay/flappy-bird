import { COIN_SPARKLE_FRAMES, WHITE_SPARKLE_FRAMES } from '../data/sprites.js';

const FRAME_TIME = 0.06;
const CELL_SIZE = 16;
const ANIMATIONS = Object.freeze({ coin: COIN_SPARKLE_FRAMES, white: WHITE_SPARKLE_FRAMES });

/** Destellos de un solo uso: al recoger un objeto o sobre una medalla. */
export class Sparkles {
  constructor() {
    this.sparkles = [];
  }

  add(type, x, y) {
    this.sparkles.push({ frames: ANIMATIONS[type], x, y, time: 0 });
  }

  update(dt, distance = 0) {
    this.sparkles = this.sparkles.filter((sparkle) => {
      sparkle.time += dt;
      sparkle.x -= distance;
      return sparkle.time < sparkle.frames.length * FRAME_TIME;
    });
  }

  draw(graphics) {
    for (const { frames, x, y, time } of this.sparkles) {
      graphics.sprite(frames[Math.floor(time / FRAME_TIME)], x - CELL_SIZE / 2, y - CELL_SIZE / 2);
    }
  }
}
