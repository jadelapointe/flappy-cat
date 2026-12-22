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
