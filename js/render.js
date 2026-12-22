// @ts-check
import { ctx } from "./canvas.js";
import { FONT } from "./config.js";

/**
 * White text with a black outline.
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {number} size font size in pixels
 */
export function drawOutlinedText(text, x, y, size) {
  ctx.font = ` ${size}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineWidth = size / 8;
  ctx.strokeStyle = "#3B2E5A";
  ctx.fillStyle = "#FFF1D6";
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
}
