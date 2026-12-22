// @ts-check
import { WIDTH, HEIGHT } from "./config.js";

export const canvas = /** @type {HTMLCanvasElement} */ (
  document.getElementById("game")
);
canvas.width = WIDTH;
canvas.height = HEIGHT;

export const ctx = /** @type {CanvasRenderingContext2D} */ (
  canvas.getContext("2d")
);
ctx.imageSmoothingEnabled = false;

/**
 * An invisible canvas to draw on once and reuse.
 * @param {number} w
 * @param {number} h
 */
export function makeCanvas(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  return { canvas, g };
}
