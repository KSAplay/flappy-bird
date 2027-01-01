/**
 * Prepara el juego para abrirse sin conexión. Es un extra: si el navegador no lo admite o lo tiene
 * bloqueado, el juego funciona igual con conexión.
 */
export async function enableOfflinePlay() {
  // Solo en la versión publicada: en local respondería también por otros proyectos del mismo puerto.
  if (!('serviceWorker' in navigator) || window.location.protocol !== 'https:') return;
  const { serviceWorker } = navigator;
  try {
    await serviceWorker.register('service-worker.js');
    // Si ya atendía esta página, ha guardado cada archivo al cargarlo.
    if (serviceWorker.controller) return;
    const { active, scope } = await serviceWorker.ready;
    const loaded = performance.getEntriesByType('resource').map(({ name }) => name);
    active.postMessage({ urls: [scope, ...loaded] });
  } catch (error) {
    console.warn('No se podrá jugar sin conexión:', error);
  }
}
