/** Carga todas las imágenes a la vez y las devuelve con el mismo nombre que en `sources`. */
export async function loadImages(sources) {
  const entries = await Promise.all(
    Object.entries(sources).map(async ([name, path]) => [name, await loadImage(path)]),
  );
  return Object.fromEntries(entries);
}

async function loadImage(path) {
  const image = new Image();
  image.src = path;
  try {
    await image.decode();
  } catch {
    throw new Error(`No se pudo cargar la imagen «${path}».`);
  }
  return image;
}
