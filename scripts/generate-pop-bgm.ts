/**
 * 轻快现代波普杂志风纯器乐 BGM（114 BPM，温暖电钢 Rhodes + 柔和律动贝斯 + 轻响指，纯乐器零刺耳，专供真人口播分屏流）
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const SR = 48000;

function midiHz(m: number) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function lowpass(src: Float32Array, cutoffHz: number, passes = 2): Float32Array {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SR;
  const a = dt / (rc + dt);
  let cur = new Float32Array(src);
  for (let p = 0; p < passes; p++) {
    const nxt = new Float32Array(cur.length);
    let y = 0;
    for (let i = 0; i < cur.length; i++) {
      y += a * (cur[i] - y);
      nxt[i] = y;
    }
    cur = nxt;
  }
  return cur;
}

function writeWav(path: string, samples: Float32Array) {
  let max = 0;
  for (let i = 0; i < samples.length; i++) max = Math.max(max, Math.abs(samples[i]));
  const g = max > 1e-6 ? 0.78 / max : 1;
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
    const v = Math.max(-1, Math.min(1, Math.tanh(samples[i] * g)));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(path, buf);
}

function makePopEditorialBgm(): Float32Array {
  const bpm = 114;
  const beat = 60 / bpm;
  const totalBeats = 32; // 8 bars (~16.84s seamless loop)
  const n = Math.round(totalBeats * beat * SR);
  const raw = new Float32Array(n);

  // Uplifting Neo-Soul / City-Pop Major 7th chord progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
  const chords = [
    [53, 57, 60, 64, 67], // Fmaj9
    [52, 55, 59, 62, 67], // Em7
    [50, 53, 57, 60, 64], // Dm9
    [48, 52, 55, 59, 64], // Cmaj7
  ];
  const bassRoots = [41, 40, 38, 36]; // F2, E2, D2, C2

  // 1. Warm Rhodes electric piano bouncy chords (beats 0, 1.5, 2.5, 3.5)
  for (let bar = 0; bar < 8; bar++) {
    const chord = chords[Math.floor(bar / 2) % chords.length];
    const hits = [0, 1.5, 2.5, 3.5];
    for (const h of hits) {
      const start = Math.round((bar * 4 + h) * beat * SR);
      const len = Math.round(beat * (h === 0 ? 1.4 : 0.85) * SR);
      for (let i = 0; i < len && start + i < n; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.012) * Math.exp(-t * 3.8) * (h === 0 ? 0.16 : 0.11);
        let sig = 0;
        for (const m of chord) {
          const f = midiHz(m);
          sig += Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 8);
        }
        raw[start + i] += (sig / chord.length) * env;
      }
    }

    // 2. Bouncy funky bass
    const root = bassRoots[Math.floor(bar / 2) % bassRoots.length];
    const bassNotes = [
      { pos: 0, m: root, dur: 0.9 },
      { pos: 1.5, m: root + 12, dur: 0.45 },
      { pos: 2, m: root + 7, dur: 0.7 },
      { pos: 3, m: root, dur: 0.65 },
      { pos: 3.5, m: root + 5, dur: 0.4 },
    ];
    for (const bn of bassNotes) {
      const start = Math.round((bar * 4 + bn.pos) * beat * SR);
      const len = Math.round(bn.dur * beat * SR);
      const f = midiHz(bn.m);
      for (let i = 0; i < len && start + i < n; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.008) * Math.exp(-t * 5.2) * 0.28;
        raw[start + i] += (Math.sin(2 * Math.PI * f * t) * 0.78 + Math.sin(2 * Math.PI * f * 2 * t) * 0.22) * env;
      }
    }

    // 3. Soft warm kick (0, 2) + crisp warm finger-snap (1, 3)
    for (let b = 0; b < 4; b++) {
      const start = Math.round((bar * 4 + b) * beat * SR);
      if (b === 0 || b === 2) {
        const kLen = Math.round(0.18 * SR);
        for (let i = 0; i < kLen && start + i < n; i++) {
          const t = i / SR;
          const f = 52 + 88 * Math.exp(-t * 32);
          raw[start + i] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 16) * 0.34;
        }
      } else {
        // Warm wooden finger snap (zero harsh hiss)
        const sLen = Math.round(0.065 * SR);
        for (let i = 0; i < sLen && start + i < n; i++) {
          const t = i / SR;
          const env = Math.exp(-t * 58) * 0.19;
          raw[start + i] += (Math.sin(2 * Math.PI * 1180 * t) * 0.55 + Math.sin(2 * Math.PI * 640 * t) * 0.45) * env;
        }
      }
    }
  }

  return lowpass(raw, 2300, 2);
}

const dir = resolve(process.cwd(), "studio/public/sfx");
mkdirSync(dir, { recursive: true });
writeWav(join(dir, "pop_editorial_bgm.wav"), makePopEditorialBgm());
console.log("✅ 轻快波普杂志风纯器乐 BGM 已生成");
