// @ts-check

// Pixel art
export const PX = 4; // size of one "art pixel"

// World
export const WIDTH = 360;
export const HEIGHT = 640;
export const GROUND_Y = 500;
export const GRASS_HEIGHT = 16;
export const GRAVITY = 1500;

// Cat
export const CAT_WIDTH = 40;
export const CAT_HEIGHT = 40;
export const FLAP_STRENGTH = 450;
export const CAT_PLAY_X = 80;
export const CAT_START_Y = 250;
export const CAT_HOME_Y = 290;
export const HITBOX_PADDING = 4;
export const HOVER_SPEED = 4;
export const HOVER_HEIGHT = 6;

// Cat tilt
export const TILT_FACTOR = 0.0015;
export const MAX_TILT_UP = -0.35;
export const MAX_TILT_DOWN = 0.8;

// Pipes
export const PIPE_WIDTH = 56;
export const PIPE_LIP_WIDTH = 80;
export const PIPE_LIP_HEIGHT = 16;
export const PIPE_SEAM_SPACING = 48;
export const PIPE_GAP = 140; // space the cat flies through
export const PIPE_SPEED = 150; // pixels per second
export const PIPE_INTERVAL = 1.6; // seconds between new pipes

// Game
export const GAMEOVER_DELAY_MS = 600;
export const BEST_SCORE_KEY = "flappy-cat-best";
export const FONT = '"Press Start 2P", monospace';

// Ground
// export const GROUND_STRIPE_SPACING = 24;
// export const GROUND_STRIPE_WIDTH = 12;
export const GROUND_TILE_WIDTH = 64;
export const GROUND_TUFT_SPACE = 8;

// Clouds
export const CLOUD_DRIFT = 8;
export const CLOUD_PARALLAX = 0.15;

// Debug
export const DEBUG_HITBOXES = false;

export const COLORS = {
  // ground
  grass: "#6FA05A",
  grassLight: "#9CCB6B",
  grassDark: "#4C7A45",
  flower: "#F4A7B9",
  dirt: "#B9855A",
  dirtDark: "#8F6242",
  pebble: "#D9B07F",

  // pipes
  pipeOutline: "#1F2E3F",
  pipeDark: "#2F4A63",
  pipe: "#3F6585",
  pipeLight: "#5C88A8",
  pipeHighlight: "#8EB6CC",
};

export const SOUND_VOLUME = 0.5; // 0 = silent, 1 = full
