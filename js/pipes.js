// @ts-check
import { ctx, makeCanvas } from "./canvas.js";
import { overlaps } from "./collision.js";
import {
  WIDTH,
  GROUND_Y,
  COLORS,
  PIPE_WIDTH,
  PIPE_LIP_WIDTH,
  PIPE_LIP_HEIGHT,
  PIPE_GAP,
  PIPE_SPEED,
  PIPE_INTERVAL,
  PX,
  PIPE_SEAM_SPACING,
} from "./config.js";

/** @typedef {import("./collision.js").Rect} Rect */
/** @typedef {{ x: number, gapY: number, passed: boolean }} Pipe */

// private: other files can only use the exported functions below
/** @type {Pipe[]} */
const pipes = [];
let spawnTimer = 0;

export function resetPipes() {
  pipes.length = 0;
  spawnTimer = 0;
}

function spawnPipe() {
  const margin = 60;
  const minY = margin;
  const maxY = GROUND_Y - margin - PIPE_GAP;
  const gapY = Math.round((minY + Math.random() * (maxY - minY)) / PX) * PX;

  pipes.push({ x: WIDTH + PIPE_LIP_WIDTH, gapY, passed: false });
}

/** @param {number} dt */
export function updatePipes(dt) {
  spawnTimer += dt;
  if (spawnTimer >= PIPE_INTERVAL) {
    spawnTimer -= PIPE_INTERVAL;
    spawnPipe();
  }

  for (const pipe of pipes) {
    pipe.x -= PIPE_SPEED * dt;
  }

  while (pipes.length > 0 && pipes[0].x < -PIPE_LIP_WIDTH) {
    pipes.shift();
  }
}

/**
 * Marks pipes the cat has flown past.
 * @param {number} catX
 * @returns {number} how many pipes were newly passed
 */
export function countPassedPipes(catX) {
  let count = 0;
  for (const pipe of pipes) {
    if (!pipe.passed && pipe.x + PIPE_WIDTH < catX) {
      pipe.passed = true;
      count++;
    }
  }
  return count;
}

/**
 * The 4 rectangles that make up a pipe pair.
 * @param {Pipe} pipe
 * @returns {Rect[]}
 */
function getPipeRects(pipe) {
  const lipX = pipe.x - (PIPE_LIP_WIDTH - PIPE_WIDTH) / 2;
  const bottomY = pipe.gapY + PIPE_GAP;

  return [
    { x: pipe.x, y: 0, width: PIPE_WIDTH, height: pipe.gapY },
    {
      x: lipX,
      y: pipe.gapY - PIPE_LIP_HEIGHT,
      width: PIPE_LIP_WIDTH,
      height: PIPE_LIP_HEIGHT,
    },
    { x: pipe.x, y: bottomY, width: PIPE_WIDTH, height: GROUND_Y - bottomY },
    { x: lipX, y: bottomY, width: PIPE_LIP_WIDTH, height: PIPE_LIP_HEIGHT },
  ];
}

/** @param {Rect} rect */
export function hitsAnyPipe(rect) {
  for (const pipe of pipes) {
    for (const pipeRect of getPipeRects(pipe)) {
      if (overlaps(rect, pipeRect)) return true;
    }
  }
  return false;
}

/**
 * Colour for each PX-wide column of a pipe, left → right.
 * @param {number} width
 */
function pipeColumns(width) {
  const n = Math.round(width / PX);
  return [
    COLORS.pipeOutline,
    COLORS.pipeHighlight,
    COLORS.pipeLight,
    COLORS.pipeLight,
    ...new Array(n - 7).fill(COLORS.pipe),
    COLORS.pipeDark,
    COLORS.pipeDark,
    COLORS.pipeOutline,
  ];
}

/**
 * @param {CanvasRenderingContext2D} g
 * @param {number} height
 * @param {string[]} columns
 */
function drawColumns(g, height, columns) {
  columns.forEach((color, i) => {
    g.fillStyle = color;
    g.fillRect(i * PX, 0, PX, height);
  });
}

/**
 * A pipe body as tall as the screen, with rings.
 * @param {boolean} ringsFromTop true for bottom pipes, false for top pipes
 */
function makePipeBody(ringsFromTop) {
  const { canvas, g } = makeCanvas(PIPE_WIDTH, GROUND_Y);
  drawColumns(g, GROUND_Y, pipeColumns(PIPE_WIDTH));

  for (
    let d = PIPE_LIP_HEIGHT + PIPE_SEAM_SPACING - PX * 2;
    d < GROUND_Y;
    d += PIPE_SEAM_SPACING
  ) {
    const y = ringsFromTop ? d : GROUND_Y - d - PX * 2;
    g.fillStyle = COLORS.pipeDark;
    g.fillRect(PX, y, PIPE_WIDTH - PX * 2, PX);
    g.fillStyle = COLORS.pipeLight;
    g.fillRect(PX, y + PX, PIPE_WIDTH - PX * 2, PX);
  }
  return canvas;
}

function makePipeCap() {
  const { canvas, g } = makeCanvas(PIPE_LIP_WIDTH, PIPE_LIP_HEIGHT);
  drawColumns(g, PIPE_LIP_HEIGHT, pipeColumns(PIPE_LIP_WIDTH));
  g.fillStyle = COLORS.pipeOutline;
  g.fillRect(0, 0, PIPE_LIP_WIDTH, PX);
  g.fillRect(0, PIPE_LIP_HEIGHT - PX, PIPE_LIP_WIDTH, PX);
  return canvas;
}

// built once, when the game loads
const topBodyImg = makePipeBody(false);
const bottomBodyImg = makePipeBody(true);
const capImg = makePipeCap();

export function drawPipes() {
  for (const pipe of pipes) {
    const [topBody, topLip, bottomBody, bottomLip] = getPipeRects(pipe);
    const x = Math.round(topBody.x);

    // top body: copy the BOTTOM slice of the tall image
    ctx.drawImage(
      topBodyImg,
      0,
      GROUND_Y - topBody.height,
      PIPE_WIDTH,
      topBody.height,
      x,
      0,
      PIPE_WIDTH,
      topBody.height,
    );
    // bottom body: copy the TOP slice
    ctx.drawImage(
      bottomBodyImg,
      0,
      0,
      PIPE_WIDTH,
      bottomBody.height,
      x,
      bottomBody.y,
      PIPE_WIDTH,
      bottomBody.height,
    );

    ctx.drawImage(capImg, Math.round(topLip.x), topLip.y);
    ctx.drawImage(capImg, Math.round(bottomLip.x), bottomLip.y);
  }
}
