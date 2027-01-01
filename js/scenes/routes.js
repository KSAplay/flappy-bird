import { AchievementsScene } from './achievements-scene.js';
import { MenuScene } from './menu-scene.js';
import { PlayScene } from './play-scene.js';
import { RankingScene } from './ranking-scene.js';
import { ShopScene } from './shop-scene.js';

/**
 * Pantallas principales por nombre, para `game.goTo(nombre)`. Así las escenas pueden
 * llevar unas a otras sin importarse entre sí.
 */
export const ROUTES = Object.freeze({
  menu: MenuScene,
  play: PlayScene,
  ranking: RankingScene,
  shop: ShopScene,
  achievements: AchievementsScene,
});
