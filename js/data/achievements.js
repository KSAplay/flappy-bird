/** Monedas que da cada logro según lo que cuesta. */
const EASY = 25;
const MEDIUM = 75;
const HARD = 150;
const EXTREME = 300;

/**
 * Logros, en el orden de los iconos de logros.png: 5 por fila. Los nuevos van al final.
 *
 * - name: con él se guardan y se buscan sus textos en texts.js. No se puede cambiar.
 * - stat: dato que miran. world/run-progress.js explica cada uno.
 * - goal: valor al que hay que llegar.
 * - reward: monedas que da.
 */
export const ACHIEVEMENTS = Object.freeze([
  // Puntos
  { name: 'firstFlight', stat: 'score', goal: 1, reward: EASY },
  { name: 'warmingUp', stat: 'score', goal: 10, reward: EASY },
  { name: 'onFire', stat: 'score', goal: 25, reward: MEDIUM },
  { name: 'halfHundred', stat: 'score', goal: 50, reward: HARD },
  { name: 'hundred', stat: 'score', goal: 100, reward: EXTREME },
  // Clima
  { name: 'rain', stat: 'rainPipes', goal: 10, reward: EASY },
  { name: 'snow', stat: 'snowPipes', goal: 10, reward: EASY },
  { name: 'storm', stat: 'stormPipes', goal: 20, reward: MEDIUM },
  { name: 'blizzard', stat: 'blizzardPipes', goal: 20, reward: HARD },
  { name: 'fog', stat: 'fogStreak', goal: 20, reward: HARD },
  // Cielo y viento
  { name: 'nightOwl', stat: 'nightPipes', goal: 15, reward: EASY },
  { name: 'headwind', stat: 'headwindPipes', goal: 10, reward: MEDIUM },
  { name: 'hurricane', stat: 'hurricanes', goal: 1, reward: HARD },
  { name: 'fullDay', stat: 'flightTime', goal: 120, reward: EXTREME },
  { name: 'blindFlight', stat: 'fogStreak', goal: 30, reward: EXTREME },
  // Power-ups
  { name: 'saved', stat: 'shieldSaves', goal: 1, reward: EASY },
  { name: 'wrecker', stat: 'giantSmashes', goal: 5, reward: MEDIUM },
  { name: 'fullThrottle', stat: 'turboPipes', goal: 20, reward: MEDIUM },
  { name: 'trio', stat: 'powerUpsAtOnce', goal: 3, reward: MEDIUM },
  { name: 'poker', stat: 'powerUpsAtOnce', goal: 4, reward: HARD },
  // Monedas y tienda
  { name: 'piggyBank', stat: 'totalCoins', goal: 100, reward: EASY },
  { name: 'firstBuy', stat: 'purchases', goal: 1, reward: EASY },
  { name: 'fullPockets', stat: 'runCoins', goal: 50, reward: MEDIUM },
  { name: 'stylish', stat: 'purchases', goal: 10, reward: MEDIUM },
  { name: 'collector', stat: 'purchases', goal: 30, reward: HARD },
  // Retos
  { name: 'persistent', stat: 'games', goal: 25, reward: EASY },
  { name: 'penniless', stat: 'scoreWithoutCoins', goal: 20, reward: MEDIUM },
  { name: 'unaided', stat: 'scoreWithoutPowerUps', goal: 30, reward: HARD },
  { name: 'thousandPipes', stat: 'totalPipes', goal: 1000, reward: HARD },
  { name: 'fullSet', stat: 'powerUpTypes', goal: 6, reward: EXTREME },
]);

/** Datos que se guardan, sin repetir. */
export const STATS = Object.freeze([...new Set(ACHIEVEMENTS.map(({ stat }) => stat))]);
