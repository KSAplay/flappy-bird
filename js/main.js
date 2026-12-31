import { loadImages } from './core/assets.js';
import { ART_SHEETS } from './art/index.js';
import { SHEETS } from './data/sprites.js';
import { Game } from './game.js';

/** Punto de entrada: carga las imágenes y crea el juego. */
async function main() {
  const images = await loadImages(SHEETS);
  for (const sheet of ART_SHEETS) images[sheet.name] = sheet.paint();
  new Game(
    {
      canvas: document.getElementById('game'),
      nameForm: document.getElementById('name-form'),
      rotateNotice: document.getElementById('rotate-notice'),
    },
    images,
  );
}

main().catch((error) => {
  console.error(error);
  const message = document.getElementById('message');
  message.textContent = 'No se pudo cargar el juego. Recarga la página para intentarlo de nuevo.';
  message.hidden = false;
});
