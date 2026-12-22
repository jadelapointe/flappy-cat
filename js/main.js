// @ts-check
import { canvas } from "./canvas.js";
import {
  WIDTH,
  CAT_PLAY_X,
  CAT_START_Y,
  CAT_HOME_Y,
  GAMEOVER_DELAY_MS,
} from "./config.js";
import {
  cat,
  resetCat,
  flap,
  updateCat,
  hoverCat,
  isOnGround,
  getCatHitbox,
  drawCat,
} from "./cat.js";
import {
  resetPipes,
  updatePipes,
  countPassedPipes,
  hitsAnyPipe,
  drawPipes,
} from "./pipes.js";
import { drawOutlinedText } from "./render.js";
import { loadBestScore, saveBestScore } from "./storage.js";
import { getEl, showScreen } from "./ui.js";
import { playSound } from "./sound.js";
import { updateScenery, drawSky, drawGround } from "./scenery.js";

/** @typedef {"home" | "ready" | "playing" | "gameover"} GameState */

// ==================== STATE ====================
/** @type {GameState} */
let state = "home";
let score = 0;
let bestScore = loadBestScore();
let elapsed = 0;

// ==================== GAME FLOW ====================
function resetGame() {
  resetCat(CAT_PLAY_X, CAT_START_Y);
  resetPipes();
  score = 0;
}

function goHome() {
  state = "home";
  resetGame();
  resetCat((WIDTH - cat.width) / 2, CAT_HOME_Y);
  showScreen("home");
}

function goReady() {
  state = "ready";
  resetGame();
  showScreen(null);
}

function playerFlap() {
  flap();
  playSound("flap");
}

function startPlaying() {
  state = "playing";
  playerFlap();
}

function endGame() {
  playSound("hit");
  state = "gameover";

  const isNewBest = score > bestScore;
  if (isNewBest) {
    bestScore = score;
    saveBestScore(bestScore);
  }
  getEl("new-best").hidden = !isNewBest;

  // wait a moment so a frantic tap can't hit RETRY by accident
  setTimeout(() => {
    getEl("final-score").textContent = String(score);
    getEl("final-best").textContent = String(bestScore);
    showScreen("gameover");
  }, GAMEOVER_DELAY_MS);
}

// ==================== INPUT ====================
function handleTap() {
  if (state === "ready") startPlaying();
  else if (state === "playing") playerFlap();
}

window.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !e.repeat) {
    e.preventDefault();
    handleTap();
  }
});

canvas.addEventListener("pointerdown", handleTap);

getEl("start-btn").addEventListener("click", goReady);
getEl("restart-btn").addEventListener("click", goReady);
getEl("home-btn").addEventListener("click", goHome);
getEl("back-btn").addEventListener("click", () => showScreen("home"));
getEl("score-btn").addEventListener("click", () => {
  getEl("best-score").textContent = String(bestScore);
  showScreen("score");
});

// ==================== UPDATE ====================
/** @param {number} dt seconds since the last frame */
function update(dt) {
  elapsed += dt;

  updateScenery(dt, state !== "gameover");

  if (state === "home" || state === "ready") {
    hoverCat(state === "home" ? CAT_HOME_Y : CAT_START_Y, elapsed);
    return;
  }

  updateCat(dt); // playing or gameover: gravity applies
  if (state !== "playing") return;

  updatePipes(dt);
  const passed = countPassedPipes(cat.x);
  if (passed > 0) {
    score += passed;
    playSound("score");
  }

  if (isOnGround() || hitsAnyPipe(getCatHitbox())) {
    endGame();
  }
}

// ==================== DRAW ====================
function draw() {
  drawSky();
  drawPipes();
  drawGround();
  drawCat();

  if (state === "ready" || state === "playing") {
    drawOutlinedText(String(score), WIDTH / 2, 90, 32);
  }
  if (state === "ready") {
    drawOutlinedText("TAP TO START", WIDTH / 2, 380, 16);
  }
}

// ==================== GAME LOOP ====================
let lastTime = 0;

/** @param {number} time */
function loop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  update(dt);
  draw();

  requestAnimationFrame(loop);
}

goHome();
requestAnimationFrame(loop);
