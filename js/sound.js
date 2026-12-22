// @ts-check
import { SOUND_VOLUME } from "./config.js";

const FILES = {
  flap: "flap.wav",
  score: "score.wav",
  hit: "hit.wav",
};

/** @typedef {keyof typeof FILES} SoundName */

const audioCtx = new AudioContext();
const volume = audioCtx.createGain();
volume.gain.value = SOUND_VOLUME;
volume.connect(audioCtx.destination);

/** @type {Partial<Record<SoundName, AudioBuffer>>} */
const buffers = {};

/** @param {SoundName} name */
async function load(name) {
  const response = await fetch(`assets/sounds/${FILES[name]}`);
  const data = await response.arrayBuffer();
  buffers[name] = await audioCtx.decodeAudioData(data);
}

for (const name of /** @type {SoundName[]} */ (Object.keys(FILES))) {
  load(name).catch((err) => console.error(`Sound "${name}" failed:`, err));
}

/** @param {SoundName} name */
export function playSound(name) {
  // phones keep audio paused until the first tap
  if (audioCtx.state === "suspended") audioCtx.resume();

  const buffer = buffers[name];
  if (!buffer) return; // not loaded yet

  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  source.connect(volume);
  source.start();
}
