/** Indica si un círculo toca un rectángulo definido por su borde izquierdo, superior, ancho e inferior. */
export function circleTouchesRect(x, y, radius, left, top, width, bottom) {
  const nearestX = Math.min(Math.max(x, left), left + width);
  const nearestY = Math.min(Math.max(y, top), bottom);
  return (x - nearestX) ** 2 + (y - nearestY) ** 2 < radius ** 2;
}

export function circlesTouch(x1, y1, radius1, x2, y2, radius2) {
  return (x1 - x2) ** 2 + (y1 - y2) ** 2 < (radius1 + radius2) ** 2;
}
