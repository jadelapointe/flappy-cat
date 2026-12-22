// @ts-check
import { BEST_SCORE_KEY } from "./config.js";

export function loadBestScore() {
  try {
    return Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
  } catch {
    return 0;
  }
}

/** @param {number} value */
export function saveBestScore(value) {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(value));
  } catch {
    // storage unavailable (e.g. private mode): just don't save
  }
}
