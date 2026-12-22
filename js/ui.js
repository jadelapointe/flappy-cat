// @ts-check

/** @param {string} id */
export function getEl(id) {
  return /** @type {HTMLElement} */ (document.getElementById(id));
}

const screens = {
  home: getEl("home-screen"),
  score: getEl("score-screen"),
  gameover: getEl("gameover-screen"),
};

/**
 * Show one screen and hide the others. Pass null to hide all.
 * @param {keyof typeof screens | null} name
 */
export function showScreen(name) {
  for (const [key, screen] of Object.entries(screens)) {
    screen.hidden = key !== name;
  }
}
