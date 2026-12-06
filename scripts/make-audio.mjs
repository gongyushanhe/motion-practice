import { writeFileSync } from "node:fs";

const sampleRate = 48_000;
const seconds = 6.2;
const samples = Math.round(sampleRate * seconds);
const tau = 2 * Math.PI;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

const notes = [
  { at: 0.12, midi: 50, gain: 0.55, pan: -0.13 },
  { at: 0.53, midi: 69, gain: 0.63, pan: 0.28 },
  { at: 0.81, midi: 72, gain: 0.33, pan: -0.34 },
  { at: 1.39, midi: 77, gain: 0.23, pan: 0.45 },
  { at: 2.78, midi: 46, gain: 0.55, pan: 0.01 },
  { at: 3.04, midi: 65, gain: 0.66, pan: -0.32 },
  { at: 3.21, midi: 69, gain: 0.43, pan: 0.32 },
  { at: 3.65, midi: 72, gain: 0.25, pan: -0.38 },
  { at: 5.36, midi: 62, gain: 0.47, pan: -0.17 },
  { at: 5.43, midi: 69, gain: 0.40, pan: 0.08 },
  { at: 5.50, midi: 77, gain: 0.30, pan: 0.39 },
];

const swishes = [
  { at: 0.02, duration: 0.56, gain: 0.55, direction: 1 },
  { at: 2.39, duration: 0.69, gain: 0.86, direction: 1 },
  { at: 4.87, duration: 0.54, gain: 0.66, direction: -1 },
];

const chime = (time, pitch) => {
  if (time <= 0 || time > 2.5) return 0;
  const angle = tau * pitch * time;
  const strike = Math.min(1, time * 105);
  return strike * (Math.sin(angle) * Math.exp(-2.55 * time)
    + 0.29 * Math.sin(2.01 * angle) * Math.exp(-4.6 * time)
    + 0.13 * Math.sin(3.99 * angle) * Math.exp(-9 * time));
};

const wav = Buffer.alloc(44 + samples * 4);
wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(samples * 4, 40);

let seed = 43871;
let body = 0;
let bass = 0;

for (let index = 0; index < samples; index++) {
  const time = index / sampleRate;
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  const noise = seed / 2 ** 31 - 1;
  body += (noise - body) * 0.22;
  bass += (noise - bass) * 0.021;

  const swell = Math.sin(Math.PI * time / seconds) ** 0.65;
  const drift = tau * time;
  const ambient = swell * (0.038 * Math.sin(drift * hz(38))
    + 0.024 * Math.sin(drift * hz(45) + 0.04 * Math.sin(drift * 0.2))
    + 0.013 * Math.sin(drift * hz(53)));
  let left = ambient;
  let right = ambient;

  for (const { at, midi, gain, pan } of notes) {
    const dry = 0.17 * gain * chime(time - at, hz(midi));
    const echo = 0.035 * gain * chime(time - at - 0.125, hz(midi));
    left += dry * (1 - pan) + echo * (1 + pan);
    right += dry * (1 + pan) + echo * (1 - pan);
  }

  for (const { at, duration, gain, direction } of swishes) {
    const progress = (time - at) / duration;
    if (progress <= 0 || progress >= 1) continue;
    const envelope = Math.sin(Math.PI * progress) ** 2.5;
    const texture = (body - bass) * 0.58 + (noise - body) * (0.11 + progress * 0.06);
    const paper = texture * envelope * gain;
    const pan = direction * (progress - 0.5) * 1.1;
    left += paper * (1 - pan);
    right += paper * (1 + pan);
  }

  const end = Math.min(1, (seconds - time) / 0.42);
  const start = Math.min(1, time / 0.025);
  const level = start * end * 0.87;
  wav.writeInt16LE(Math.round(Math.tanh(left * level) * 32767), 44 + index * 4);
  wav.writeInt16LE(Math.round(Math.tanh(right * level) * 32767), 46 + index * 4);
}

writeFileSync(new URL("../public/after-hours.wav", import.meta.url), wav);
