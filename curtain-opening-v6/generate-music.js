// Original instrumental score. Run with Node.js to recreate launch-music.wav.
const fs = require('node:fs');
const path = require('node:path');
const rate = 24000, seconds = 25, beat = .75;
const samples = new Float32Array(rate * seconds);
const hz = note => 440 * Math.pow(2, (note - 69) / 12);
function voice(note, start, length, level, kind) {
  const frequency = hz(note), begin = Math.floor(start * rate);
  for (let i = 0; i < length * rate && begin + i < samples.length; i++) {
    const t = i / rate, phase = 2 * Math.PI * frequency * t;
    const attack = Math.min(1, t / (kind === 'pad' ? .24 : .012));
    const release = Math.min(1, Math.max(0, (length - t) / (kind === 'pad' ? .4 : .18)));
    let wave;
    if (kind === 'pad') {
      wave = .48 * Math.sin(phase) + .2 * Math.sin(phase * 1.003) +
        .16 * Math.sin(phase * 2) + .07 * Math.sin(phase * 3);
    } else {
      wave = (Math.sin(phase) + .35 * Math.sin(phase * 2.01) +
        .16 * Math.sin(phase * 3.02)) * Math.exp(-2.6 * t);
    }
    samples[begin + i] += wave * attack * release * level;
  }
}
const chords = [
  [45, 57, 60, 64], [41, 53, 57, 60], [48, 60, 64, 67], [43, 55, 59, 62],
  [38, 50, 53, 57], [45, 57, 60, 64], [40, 52, 56, 59], [45, 57, 60, 64]
];
const melody = [
  [64, 67, 69, 71], [69, 67, 64, 60], [64, 67, 72, 71], [67, 64, 62, 59],
  [62, 65, 69, 72], [71, 69, 67, 64], [68, 71, 76, 74], [72, 71, 69, 64]
];
chords.forEach((chord, bar) => {
  const start = bar * 4 * beat;
  chord.forEach((n, j) => voice(n, start, 3.2, j ? .055 : .09, 'pad'));
  melody[bar].forEach((n, j) => voice(n, start + j * beat, .72, .13, 'bell'));
  for (let j = 0; j < 8; j++)
    voice(chord[1 + j % 3] + 12, start + j * beat / 2, .36, .045, 'bell');
});
const wav = Buffer.alloc(44 + samples.length * 2);
wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36);
wav.writeUInt32LE(samples.length * 2, 40);
for (let i = 0; i < samples.length; i++) {
  const t = i / rate, fade = Math.min(1, t / .5, (seconds - t) / 1.2);
  wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i] * fade)) * 32767), 44 + i * 2);
}
fs.writeFileSync(path.join(__dirname, 'launch-music.wav'), wav);
