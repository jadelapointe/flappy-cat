// @ts-check
import { SOUND_VOLUME } from "./config.js";

/** @param {string} file */
function loadSound(file) {
  const audio = new Audio(`assets/sounds/${file}`);
  audio.volume = SOUND_VOLUME;
  return audio;
}

const sounds = {
  flap: loadSound("flap.wav"),
  score: loadSound("score.wav"),
  hit: loadSound("hit.wav"),
};

/** @param {keyof typeof sounds} name */
export function playSound(name) {
  const sound = sounds[name];
  sound.currentTime = 0; // restart, so fast taps each make a sound
  sound.play().catch(() => {
    // browser blocked audio (no tap yet): ignore
  });
}
