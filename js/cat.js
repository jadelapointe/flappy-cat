// @ts-check
import { ctx } from "./canvas.js";
import {
  CAT_WIDTH,
  CAT_HEIGHT,
  CAT_PLAY_X,
  CAT_START_Y,
  GRAVITY,
  FLAP_STRENGTH,
  GROUND_Y,
  HITBOX_PADDING,
  HOVER_SPEED,
  HOVER_HEIGHT,
  DEBUG_HITBOXES,
  TILT_FACTOR,
  MAX_TILT_UP,
  MAX_TILT_DOWN,
} from "./config.js";

/** @typedef {import("./collision.js").Rect} Rect */

const catImg = new Image();
catImg.src = "assets/cat.png";

export const cat = {
  x: CAT_PLAY_X,
  y: CAT_START_Y,
  width: CAT_WIDTH,
  height: CAT_HEIGHT,
  velocity: 0, // + = down, - = up
};

/**
 * @param {number} x
 * @param {number} y
 */
export function resetCat(x, y) {
  cat.x = x;
  cat.y = y;
  cat.velocity = 0;
}

export function flap() {
  cat.velocity = -FLAP_STRENGTH;
}

/** @param {number} dt */
export function updateCat(dt) {
  cat.velocity += GRAVITY * dt;
  cat.y += cat.velocity * dt;

  // stop at the ground
  if (cat.y + cat.height > GROUND_Y) {
    cat.y = GROUND_Y - cat.height;
    cat.velocity = 0;
  }

  // stop at the top of the screen
  if (cat.y < 0) {
    cat.y = 0;
    cat.velocity = 0;
  }
}

/**
 * Gentle up-and-down bobbing.
 * @param {number} baseY
 * @param {number} elapsed total seconds
 */
export function hoverCat(baseY, elapsed) {
  cat.y = baseY + Math.sin(elapsed * HOVER_SPEED) * HOVER_HEIGHT;
}

export function isOnGround() {
  return cat.y + cat.height >= GROUND_Y;
}

/** @returns {Rect} */
export function getCatHitbox() {
  return {
    x: cat.x + HITBOX_PADDING,
    y: cat.y + HITBOX_PADDING,
    width: cat.width - HITBOX_PADDING * 2,
    height: cat.height - HITBOX_PADDING * 2,
  };
}

export function drawCat() {
  // velocity → angle, clamped between the two limits
  const angle = Math.min(
    Math.max(cat.velocity * TILT_FACTOR, MAX_TILT_UP),
    MAX_TILT_DOWN,
  );

  ctx.save();
  ctx.translate(cat.x + cat.width / 2, cat.y + cat.height / 2);
  ctx.rotate(angle);
  ctx.drawImage(catImg, -cat.width / 2, -cat.height / 2, cat.width, cat.height);
  ctx.restore();

  if (DEBUG_HITBOXES) {
    const h = getCatHitbox();
    ctx.strokeStyle = "red";
    ctx.strokeRect(h.x, h.y, h.width, h.height);
  }
}
