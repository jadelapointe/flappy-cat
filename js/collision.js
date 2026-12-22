// @ts-check

/** @typedef {{ x: number, y: number, width: number, height: number }} Rect */

/**
 * Do two rectangles overlap?
 * @param {Rect} a
 * @param {Rect} b
 */
export function overlaps(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
