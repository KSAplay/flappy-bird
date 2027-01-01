import { loadImages } from './core/assets.js';
import { enableOfflinePlay } from './core/offline.js';
import { SHEETS } from './data/sprites.js';
import { Game } from './game.js';

/** Punto de entrada: carga las imágenes y crea el juego. */
async function main() {
  const images = await loadImages(SHEETS);
  new Game(
    {
      canvas: document.getElementById('game'),
      nameForm: document.getElementById('name-form'),
      rotateNotice: document.getElementById('rotate-notice'),
      loading: document.getElementById('loading'),
      info: document.getElementById('info'),
    },
    images,
  );
  // Al final, cuando ya está cargado todo lo que hay que guardar.
  enableOfflinePlay();
}

main().catch((error) => {
  console.error(error);
  // Está en index.html, para que también avise si no se puede cargar este archivo.
  window.showLoadError();
});
