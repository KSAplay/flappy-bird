/**
 * Abre una página en otra pestaña, para no salir del juego. Hay que llamarla mientras se atiende
 * una pulsación: si no, el navegador bloquea la pestaña y la página se abre en la actual.
 */
export function openLink(url) {
  const tab = window.open(url, '_blank');
  // La página abierta no necesita acceso a la del juego.
  if (tab) tab.opener = null;
  else window.location.assign(url);
}
