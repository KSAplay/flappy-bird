import { ACHIEVEMENTS } from '../data/achievements.js';

/** Lleva la cuenta de los logros: guarda los datos del jugador y da las monedas al conseguir uno. */
export class Achievements {
  /** `onUnlock(logro)` avisa de cada uno que se consigue. */
  constructor(save, onUnlock) {
    this.save = save;
    this.onUnlock = onUnlock;
  }

  /** Nombres de los conseguidos, del primero al último. */
  get unlocked() {
    return this.save.achievements;
  }

  isUnlocked({ name }) {
    return this.unlocked.includes(name);
  }

  /** Lo que se lleva de un logro, sin pasar de su meta. */
  getProgress({ stat, goal }) {
    return Math.min(this.save.stats[stat], goal);
  }

  /** Reconoce lo que ya se había conseguido antes de que hubiera logros. */
  recognizePast() {
    this.record({ score: this.save.best, purchases: this.save.purchaseCount });
  }

  /** Apunta los valores que superan al mejor que había: { dato: valor }. */
  record(values) {
    const { stats } = this.save;
    const improved = Object.entries(values).filter(([stat, value]) => value > stats[stat]);
    if (improved.length === 0) return;
    for (const [stat, value] of improved) stats[stat] = value;
    this.save.save();
    this.#unlockReached();
  }

  /** Suma a un dato que se acumula entre partidas. */
  add(stat, amount = 1) {
    this.record({ [stat]: this.save.stats[stat] + amount });
  }

  #unlockReached() {
    for (const achievement of ACHIEVEMENTS) {
      if (this.isUnlocked(achievement) || this.getProgress(achievement) < achievement.goal) continue;
      this.unlocked.push(achievement.name);
      this.save.addCoins(achievement.reward);
      this.onUnlock(achievement);
    }
  }
}
