// @ts-check
import { ctx } from "./canvas.js";
import {
  WIDTH,
  HEIGHT,
  GROUND_Y,
  GRASS_HEIGHT,
  PIPE_SPEED,
  PX,
  COLORS,
  GROUND_TILE_WIDTH,
  GROUND_TUFT_SPACE,
  CLOUD_DRIFT,
  CLOUD_PARALLAX,
} from "./config.js";

// ==================== ART DATA ====================
// sunset, top → bottom
const SKY_COLORS = [
  "#3B2E5A",
  "#5B3A6E",
  "#83467A",
  "#B0567E",
  "#D86F7C",
  "#F08F73",
  "#F7B26E",
  "#FAD47E",
];

const SUN = { x: 260, y: 372, radius: 40, color: "#FFE9A8", glow: "#FBC77A" };

const HILLS = [
  {
    color: "#A0618A",
    baseY: 430,
    amplitude: 26,
    wavelength: 220,
    parallax: 0.1,
  },
  {
    color: "#70507A",
    baseY: 468,
    amplitude: 16,
    wavelength: 140,
    parallax: 0.3,
  },
];

// H = lit top, B = body, S = shadow, . = transparent
const CLOUD_PALETTE = { H: "#FFE4D6", B: "#F6BFC0", S: "#D98FA3" };

const CLOUD_BIG = [
  "......HHHH........",
  "...HHHHHHHH.HH....",
  "..HBBBBBBBBHHHH...",
  ".HBBBBBBBBBBBBBH..",
  "HBBBBBBBBBBBBBBBBH",
  "SBBBBBBBBBBBBBBBBS",
  ".SSSBBBBBBBBBSSSS.",
  "...SSSSSSSSSSSS...",
];

const CLOUD_SMALL = [
  "...HHHH.....",
  ".HHBBBBHH...",
  "HBBBBBBBBHH.",
  "SBBBBBBBBBBS",
  ".SSSSSSSSSS.",
];

// grass tuft heights (in PX) for each column of the ground tile
const TUFTS = [0, 1, 0, 0, 2, 1, 0, 0, 1, 0, 0, 2, 1, 0, 1, 0];

// ==================== STATE ====================
let distance = 0; // how far the world has scrolled
let time = 0; // total seconds, for cloud drift

// ==================== PRE-RENDERED IMAGES ====================
const skyImage = makeSky();
const cloudBig = makeSprite(CLOUD_BIG, CLOUD_PALETTE);
const cloudSmall = makeSprite(CLOUD_SMALL, CLOUD_PALETTE);
const groundTile = makeGroundTile();

const clouds = [
  { sprite: cloudBig, x: 20, y: 70, speed: 1 },
  { sprite: cloudSmall, x: 210, y: 135, speed: 0.7 },
  { sprite: cloudBig, x: 300, y: 225, speed: 0.85 },
  { sprite: cloudSmall, x: 120, y: 290, speed: 0.6 },
];

// ==================== PUBLIC ====================
/**
 * @param {number} dt
 * @param {boolean} scrolling false on game over, so the world stops
 */
export function updateScenery(dt, scrolling) {
  time += dt;
  if (scrolling) distance += PIPE_SPEED * dt;
}

export function drawSky() {
  ctx.drawImage(skyImage, 0, 0);
  for (const layer of HILLS) drawHills(layer);
  drawClouds();
}

export function drawGround() {
  const offset = distance % GROUND_TILE_WIDTH;
  for (let x = -offset; x < WIDTH; x += GROUND_TILE_WIDTH) {
    ctx.drawImage(groundTile, Math.round(x), GROUND_Y - GROUND_TUFT_SPACE);
  }
}

// ==================== DRAWING EACH FRAME ====================
/** @param {typeof HILLS[number]} layer */
function drawHills(layer) {
  ctx.fillStyle = layer.color;
  const offset = distance * layer.parallax;

  for (let x = 0; x < WIDTH; x += PX) {
    const a = ((x + offset) / layer.wavelength) * Math.PI * 2;
    const h =
      Math.sin(a) * layer.amplitude +
      Math.sin(a * 2.3 + 1) * layer.amplitude * 0.4;
    const top = snap(layer.baseY - h);
    ctx.fillRect(x, top, PX, GROUND_Y - top);
  }
}

function drawClouds() {
  const scroll = time * CLOUD_DRIFT + distance * CLOUD_PARALLAX;

  for (const cloud of clouds) {
    const w = cloud.sprite.width;
    // wrap around: leaves on the left, comes back on the right
    const x = mod(cloud.x - scroll * cloud.speed, WIDTH + w) - w;
    ctx.drawImage(cloud.sprite, Math.round(x), cloud.y);
  }
}

// ==================== BUILDING THE IMAGES ====================
function makeSky() {
  const { canvas, g } = makeCanvas(WIDTH, GROUND_Y);
  const n = SKY_COLORS.length;

  for (let i = 0; i < n; i++) {
    const y0 = snap((i * GROUND_Y) / n);
    const y1 = snap(((i + 1) * GROUND_Y) / n);
    g.fillStyle = SKY_COLORS[i];
    g.fillRect(0, y0, WIDTH, y1 - y0);

    // dithering: a checkerboard where two bands meet
    if (i > 0) {
      for (let x = 0; x < WIDTH; x += PX * 2) {
        g.fillStyle = SKY_COLORS[i];
        g.fillRect(x, y0 - PX, PX, PX);
        g.fillStyle = SKY_COLORS[i - 1];
        g.fillRect(x + PX, y0, PX, PX);
      }
    }
  }

  pixelCircle(g, SUN.x, SUN.y, SUN.radius + PX * 2, SUN.glow);
  pixelCircle(g, SUN.x, SUN.y, SUN.radius, SUN.color);
  return canvas;
}

/**
 * Turn rows of letters into an image.
 * @param {string[]} rows
 * @param {Record<string, string>} palette
 */
function makeSprite(rows, palette) {
  const { canvas, g } = makeCanvas(rows[0].length * PX, rows.length * PX);

  rows.forEach((row, y) => {
    [...row].forEach((char, x) => {
      if (char === ".") return;
      g.fillStyle = palette[char];
      g.fillRect(x * PX, y * PX, PX, PX);
    });
  });
  return canvas;
}

function makeGroundTile() {
  const height = HEIGHT - GROUND_Y + GROUND_TUFT_SPACE;
  const { canvas, g } = makeCanvas(GROUND_TILE_WIDTH, height);

  const cols = GROUND_TILE_WIDTH / PX;
  const rows = height / PX;
  const tuftRows = GROUND_TUFT_SPACE / PX;
  const dirtTop = tuftRows + GRASS_HEIGHT / PX;

  /** paint a block, measured in art pixels */
  const p = (
    /** @type {number} */ col,
    /** @type {number} */ row,
    /** @type {number} */ w,
    /** @type {number} */ h,
    /** @type {string} */ color,
  ) => {
    g.fillStyle = color;
    g.fillRect(col * PX, row * PX, w * PX, h * PX);
  };

  // dirt + two darker layers
  p(0, dirtTop, cols, rows - dirtTop, COLORS.dirt);
  p(0, dirtTop + 9, cols, 1, COLORS.dirtDark);
  for (const c of [3, 4, 10]) p(c, dirtTop + 8, 1, 1, COLORS.dirtDark);
  p(0, dirtTop + 21, cols, 1, COLORS.dirtDark);
  for (const c of [6, 12, 13]) p(c, dirtTop + 20, 1, 1, COLORS.dirtDark);

  // pebbles
  for (const [c, r] of [
    [2, 3],
    [9, 6],
    [13, 2],
    [5, 14],
    [11, 17],
    [1, 26],
    [7, 28],
    [14, 25],
  ]) {
    p(c, dirtTop + r, 2, 1, COLORS.pebble);
    p(c + 1, dirtTop + r + 1, 1, 1, COLORS.dirtDark);
  }

  // grass band with a shadowed bottom edge and little drips
  p(0, tuftRows, cols, GRASS_HEIGHT / PX, COLORS.grass);
  p(0, dirtTop - 1, cols, 1, COLORS.grassDark);
  for (const c of [1, 6, 12]) p(c, dirtTop, 1, 1, COLORS.grassDark);
  p(6, dirtTop + 1, 1, 1, COLORS.grassDark);

  // tufts with a lit top pixel
  for (let c = 0; c < cols; c++) {
    const h = TUFTS[c % TUFTS.length];
    if (h > 0) p(c, tuftRows - h, 1, h, COLORS.grass);
    p(c, tuftRows - h, 1, 1, COLORS.grassLight);
  }

  // a few flowers
  p(5, tuftRows + 1, 1, 1, COLORS.flower);
  p(13, tuftRows + 2, 1, 1, COLORS.flower);

  return canvas;
}

// ==================== HELPERS ====================
/**
 * An invisible canvas to draw on once and reuse.
 * @param {number} w
 * @param {number} h
 */
function makeCanvas(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  return { canvas, g };
}

/**
 * A blocky circle made of PX-tall rows.
 * @param {CanvasRenderingContext2D} g
 * @param {number} cx
 * @param {number} cy
 * @param {number} r
 * @param {string} color
 */
function pixelCircle(g, cx, cy, r, color) {
  g.fillStyle = color;
  for (let dy = -r; dy < r; dy += PX) {
    const half = snap(Math.sqrt(r * r - (dy + PX / 2) ** 2));
    g.fillRect(cx - half, cy + dy, half * 2, PX);
  }
}

/** round to the pixel-art grid @param {number} v */
function snap(v) {
  return Math.round(v / PX) * PX;
}

/** modulo that also works for negative numbers @param {number} a @param {number} n */
function mod(a, n) {
  return ((a % n) + n) % n;
}
