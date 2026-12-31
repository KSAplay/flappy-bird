/** Margen para que empiece una descarga, en milisegundos. */
const DOWNLOAD_TIME = 10000;

/**
 * Copia el contenido de un lienzo como imagen PNG o, si el navegador no lo permite, la descarga con
 * el nombre `fileName`. Hay que llamarla mientras se atiende una pulsación. Devuelve 'copied' o 'saved'.
 */
export async function exportImage(canvas, fileName) {
  const image = createPng(canvas);
  try {
    // Se entrega la promesa, sin esperarla: Safari solo deja copiar durante la pulsación.
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })]);
    return 'copied';
  } catch {
    download(await image, fileName);
    return 'saved';
  }
}

function createPng(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo crear la imagen.'))), 'image/png');
  });
}

function download(blob, fileName) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  // La descarga empieza después de este evento: se libera la imagen cuando ya la ha leído.
  setTimeout(() => URL.revokeObjectURL(link.href), DOWNLOAD_TIME);
}
