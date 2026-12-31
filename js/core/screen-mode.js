/**
 * Pantalla completa. No se guarda como los demás ajustes: el navegador solo deja activarla al pulsar algo.
 *
 * Este archivo no se puede llamar «fullscreen.js»: los bloqueadores de anuncios impiden cargar
 * cualquiera con ese nombre en github.io, y sin él no arranca el juego.
 */

/** En iPhone, por ejemplo, las páginas no pueden ponerse a pantalla completa. */
export const canUseFullscreen = Boolean(document.fullscreenEnabled);

export function isFullscreen() {
  return Boolean(document.fullscreenElement);
}

/** El cambio se conoce después, con el evento «fullscreenchange». */
export async function toggleFullscreen() {
  try {
    if (isFullscreen()) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    // El navegador puede negarse; el juego sigue igual en la ventana.
  }
}
