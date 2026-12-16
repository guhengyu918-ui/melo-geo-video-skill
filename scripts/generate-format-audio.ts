/**
 * 分形态专属音乐 BGM & 干净音效生成器（48kHz 16-bit PCM WAV）
 * 严格遵循零刺耳高频原则：
 *   1. tactical_bgm.wav — 暗黑战情混音台用（122 BPM 深潜电子节拍 + 暖模拟合成贝斯 + 柔和脉冲和弦，干净纯乐器不抢人声）
 *   2. arcade_bgm.wav   — 复古像素考古喜剧用（116 BPM 欢快 8-bit 柔和三角波/方波低通律动，俏皮灵动）
 *   3. 战情/复古干净反馈音效（sub_drop, hud_lock, fader_glide, pixel_blip, stamp_thud, ko_bell, coin_up）
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const SR = 48000;

function writeWav(path: string, samples: Float32Array) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(path, buf);
}

function lowpass(src: Float32Array, cutoffHz: number, passes = 2): Float32Array {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SR;
  const alpha = dt / (rc + dt);
  let cur = new Float32Array(src);
  for (let p = 0; p < passes; p++) {
    const nxt = new Float32Array(cur.length);
    let y = 0;
    for (let i = 0; i < cur.length; i++) {
      y += alpha * (cur[i] - y);
      nxt[i] = y;
    }
    cur = nxt;
  }
  return cur;
}

function normalize(src: Float32Array, peak = 0.82): Float32Array {
  let max = 0;
  for (let i = 0; i < src.length; i++) max = Math.max(max, Math.abs(src[i]));
  if (max < 1e-6) return src;
  const g = peak / max;
  const out = new Float32Array(src.length);
  for (let i = 0; i < src.length; i++) out[i] = Math.tanh(src[i] * g * 1.05);
  return out;
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * 1. Dark Tactical Studio Beat (122 BPM, 32-beat seamless loop ~ 15.738s)
 * Deep modern dark-electronic pulse inspired by tactical war-room documentary & Teenage Engineering synth.
 * Pure low/mid warm synths so voiceover cuts cleanly right through the center!
 */
function makeTacticalBgm(): Float32Array {
  const bpm = 122;
  const beatSec = 60 / bpm;
  const totalBeats = 32;
  const dur = totalBeats * beatSec;
  const n = Math.round(dur * SR);
  const raw = new Float32Array(n);

  // Chord roots (D minor / Bb / C / A minor progression in bass register)
  const barRoots = [38, 38, 34, 34, 36, 36, 33, 33]; // D2, Bb1, C2, A1
  const padChords = [
    [50, 57, 62, 65], // Dm
    [46, 53, 58, 62], // Bbmaj7
    [48, 55, 60, 64], // C
    [45, 52, 57, 60], // Am
  ];
  const arpPattern = [0, 2, 1, 3, 2, 1, 3, 2];

  // Warm analog kick on beats 0, 2 and syncopated 1.5/3.5
  for (let beat = 0; beat < totalBeats; beat++) {
    const start = Math.round(beat * beatSec * SR);
    const isDown = beat % 2 === 0;
    const kickLen = Math.round(0.24 * SR);
    for (let i = 0; i < kickLen && start + i < n; i++) {
      const t = i / SR;
      const f = 46 + (isDown ? 105 : 75) * Math.exp(-t * 28);
      const env = Math.exp(-t * (isDown ? 11 : 16)) * (isDown ? 0.56 : 0.34);
      raw[start + i] += Math.sin(2 * Math.PI * f * t) * env;
    }

    // Soft filtered rim/clap on beats 1 and 3 (warm mid-low, zero harsh hiss)
    if (beat % 2 === 1) {
      const cLen = Math.round(0.11 * SR);
      for (let i = 0; i < cLen && start + i < n; i++) {
        const t = i / SR;
        const env = Math.exp(-t * 36) * 0.22;
        const body = Math.sin(2 * Math.PI * 220 * t) * 0.6 + Math.sin(2 * Math.PI * 520 * t) * 0.4;
        raw[start + i] += body * env;
      }
    }
  }

  // Rolling 16th-note dark synth bassline (sidechained gently to kick)
  const sixteenth = beatSec / 4;
  const total16 = totalBeats * 4;
  for (let step = 0; step < total16; step++) {
    const bar = Math.floor(step / 16);
    const inBar = step % 16;
    const rootMidi = barRoots[bar % barRoots.length];
    const noteMidi = inBar % 4 === 3 ? rootMidi + 12 : inBar === 14 ? rootMidi + 7 : rootMidi;
    const freq = midiToHz(noteMidi);
    const start = Math.round(step * sixteenth * SR);
    const stepLen = Math.round(sixteenth * 0.85 * SR);
    const sidechain = inBar % 4 === 0 ? 0.48 : 1.0;
    for (let i = 0; i < stepLen && start + i < n; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.008) * Math.exp(-t * 10) * 0.26 * sidechain;
      // Warm analog saw approximation (first 4 harmonics)
      const sig =
        Math.sin(2 * Math.PI * freq * t) * 0.65 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.24 +
        Math.sin(2 * Math.PI * freq * 3 * t) * 0.09 +
        Math.sin(2 * Math.PI * freq * 4 * t) * 0.04;
      raw[start + i] += sig * env;
    }

    // Subtle glass-pluck arpeggio on 8th notes
    if (step % 2 === 0) {
      const chord = padChords[Math.floor(bar / 2) % padChords.length];
      const arpMidi = chord[arpPattern[(step / 2) % arpPattern.length]] + 12;
      const aFreq = midiToHz(arpMidi);
      const aLen = Math.round(sixteenth * 1.9 * SR);
      for (let i = 0; i < aLen && start + i < n; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.006) * Math.exp(-t * 9.5) * 0.11;
        raw[start + i] += (Math.sin(2 * Math.PI * aFreq * t) + 0.22 * Math.sin(2 * Math.PI * aFreq * 2 * t)) * env;
      }
    }
  }

  // Deep cinema synth pad bed
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const bar = Math.floor(t / (beatSec * 4));
    const chord = padChords[Math.floor(bar / 2) % padChords.length];
    let pad = 0;
    for (const m of chord) {
      const f = midiToHz(m);
      pad += Math.sin(2 * Math.PI * f * t) * 0.22;
    }
    const swell = 0.72 + 0.28 * Math.sin((2 * Math.PI * t) / (beatSec * 8));
    raw[i] += pad * 0.12 * swell;
  }

  // Warm low-pass so high end stays velvety and leaves 1.5k–4k wide open for speech clarity
  return normalize(lowpass(raw, 2200, 2), 0.78);
}

/**
 * 2. Retro Arcade Chiptune Comedy Groove (116 BPM, 32-beat loop ~ 16.55s)
 * Playful, cheerful, deadpan-friendly 8-bit groove inspired by classic pixel mockumentaries.
 */
function makeArcadeBgm(): Float32Array {
  const bpm = 116;
  const beatSec = 60 / bpm;
  const totalBeats = 32;
  const dur = totalBeats * beatSec;
  const n = Math.round(dur * SR);
  const raw = new Float32Array(n);

  // Cheerful C-major / Am / F / G bouncy melody (8th notes, 64 steps)
  const melody = [
    72, 0, 76, 79, 76, 0, 74, 72,  76, 0, 79, 81, 79, 0, 76, 0,
    69, 0, 72, 76, 74, 0, 72, 69,  72, 0, 74, 76, 74, 0, 0, 0,
    65, 0, 69, 72, 74, 0, 72, 69,  67, 0, 71, 74, 79, 0, 76, 74,
    72, 0, 76, 79, 84, 0, 79, 76,  74, 0, 76, 74, 72, 0, 0, 0,
  ];
  const bass = [
    48, 55, 48, 55, 48, 55, 48, 55,  45, 52, 45, 52, 45, 52, 45, 52,
    41, 48, 41, 48, 43, 50, 43, 50,  48, 55, 43, 50, 48, 55, 48, 0,
  ];

  const eighth = beatSec / 2;
  // Triangle-wave playful bass (classic NES warmth)
  for (let b = 0; b < totalBeats; b++) {
    const m = bass[b % bass.length];
    if (!m) continue;
    const f = midiToHz(m);
    const start = Math.round(b * beatSec * SR);
    const len = Math.round(beatSec * 0.72 * SR);
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / SR;
      const phase = (f * t) % 1;
      const tri = 4 * Math.abs(phase - 0.5) - 1;
      const env = Math.min(1, t / 0.005) * Math.exp(-t * 4.5) * 0.36;
      raw[start + i] += tri * env;
    }
  }

  // Soft-edged pulse lead melody (bouncy staccato)
  for (let s = 0; s < melody.length; s++) {
    const m = melody[s];
    if (!m) continue;
    const f = midiToHz(m);
    const start = Math.round(s * eighth * SR);
    const len = Math.round(eighth * 0.72 * SR);
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / SR;
      const phase = (f * t) % 1;
      // 25% pulse softened via harmonics (gentle NES sound)
      const sq = phase < 0.25 ? 0.7 : -0.35;
      const env = Math.min(1, t / 0.004) * Math.exp(-t * 7.5) * 0.24;
      raw[start + i] += sq * env;
    }
  }

  // Light bouncy woodblock percussion on off-beats
  for (let b = 0; b < totalBeats; b++) {
    const start = Math.round((b + 0.5) * beatSec * SR);
    const len = Math.round(0.055 * SR);
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 65) * 0.14;
      raw[start + i] += Math.sin(2 * Math.PI * (b % 2 === 0 ? 740 : 980) * t) * env;
    }
  }

  return normalize(lowpass(raw, 2400, 2), 0.76);
}

// Tactile Studio & Arcade SFX (all musical, soft, zero harsh noise)
function makeSubDrop(): Float32Array {
  const n = Math.round(0.55 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 145 * Math.exp(-t * 5.2) + 38;
    const env = Math.min(1, t / 0.01) * Math.exp(-t * 4.5);
    out[i] = Math.sin(2 * Math.PI * f * t) * env;
  }
  return normalize(out, 0.85);
}

function makeHudLock(): Float32Array {
  const n = Math.round(0.22 * SR);
  const out = new Float32Array(n);
  const notes = [660, 990];
  notes.forEach((f, idx) => {
    const st = Math.round(idx * 0.055 * SR);
    for (let i = 0; i < Math.round(0.14 * SR) && st + i < n; i++) {
      const t = i / SR;
      out[st + i] += Math.sin(2 * Math.PI * f * t) * Math.min(1, t / 0.003) * Math.exp(-t * 24) * 0.6;
    }
  });
  return normalize(out, 0.7);
}

function makePixelBlip(): Float32Array {
  const n = Math.round(0.12 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = t < 0.045 ? 587 : 880;
    const phase = (f * t) % 1;
    const tri = 4 * Math.abs(phase - 0.5) - 1;
    out[i] = tri * Math.min(1, t / 0.003) * Math.exp(-t * 26);
  }
  return normalize(lowpass(out, 2600, 1), 0.7);
}

function makeStampThud(): Float32Array {
  const n = Math.round(0.26 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 130 * Math.exp(-t * 24) + 55;
    out[i] = (Math.sin(2 * Math.PI * f * t) * 0.8 + Math.sin(2 * Math.PI * 310 * t) * 0.25 * Math.exp(-t * 35)) * Math.exp(-t * 14);
  }
  return normalize(out, 0.85);
}

function makeCoinUp(): Float32Array {
  const n = Math.round(0.32 * SR);
  const out = new Float32Array(n);
  const freqs = [987.77, 1318.51]; // B5 -> E6
  freqs.forEach((f, idx) => {
    const st = Math.round(idx * 0.07 * SR);
    for (let i = 0; i < Math.round(0.22 * SR) && st + i < n; i++) {
      const t = i / SR;
      const phase = (f * t) % 1;
      const tri = 4 * Math.abs(phase - 0.5) - 1;
      out[st + i] += tri * Math.min(1, t / 0.003) * Math.exp(-t * 14);
    }
  });
  return normalize(lowpass(out, 3000, 1), 0.72);
}

function main() {
  const dir = resolve(process.cwd(), "studio/public/sfx");
  mkdirSync(dir, { recursive: true });
  writeWav(join(dir, "tactical_bgm.wav"), makeTacticalBgm());
  writeWav(join(dir, "arcade_bgm.wav"), makeArcadeBgm());
  writeWav(join(dir, "sub_drop.wav"), makeSubDrop());
  writeWav(join(dir, "hud_lock.wav"), makeHudLock());
  writeWav(join(dir, "pixel_blip.wav"), makePixelBlip());
  writeWav(join(dir, "stamp_thud.wav"), makeStampThud());
  writeWav(join(dir, "coin_up.wav"), makeCoinUp());
  console.log("✅ 专属 BGM 与干净反馈音效生成完毕：", dir);
}

main();
