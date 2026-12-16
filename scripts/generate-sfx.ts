/**
 * 丝滑温润工作室级微音效库 v3（48kHz 16-bit PCM WAV）
 * 审美原则：彻底杜绝高频刺耳白噪、电流杂音与干涩断点！
 * 全部采用「连续低频绒面气流 + 温润毛毡钢琴(Felt Piano)/木琴泛音 + 顺滑余弦包络」，听感柔和高级、绝不刺耳。
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const SR = 48000;
const OUT_DIR = resolve(process.cwd(), "studio/public/sfx");

function writeWav(filePath: string, samples: Float32Array) {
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
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  }
  writeFileSync(filePath, buf);
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

/** 4-pole cascaded low-pass for ultra-silky velvet filtering (zero harsh >1kHz hiss!) */
function makeVelvetFilter(alpha: number) {
  let y1 = 0, y2 = 0, y3 = 0, y4 = 0;
  return (x: number) => {
    y1 += alpha * (x - y1);
    y2 += alpha * (y1 - y2);
    y3 += alpha * (y2 - y3);
    y4 += alpha * (y3 - y4);
    return y4;
  };
}

/** 1. marker（划重点/圈选）：丝滑连续暖音扫过（极柔和绒面气音 + 温暖上扬泛音滑音，零高频杂音！） */
function genMarker(): Float32Array {
  const dur = 0.34;
  const out = new Float32Array(Math.floor(SR * dur));
  const r = rng(107);
  const lp = makeVelvetFilter(0.065); // ultra-silky ~500Hz roll-off
  let ph1 = 0, ph2 = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const p = t / dur;
    // Continuous silky pitch glide (warm wooden flute / felt brush resonance)
    const f = 310 + 185 * Math.pow(p, 0.75);
    ph1 += (2 * Math.PI * f) / SR;
    ph2 += (2 * Math.PI * f * 1.5) / SR;
    const env = Math.pow(Math.sin(p * Math.PI), 1.35);
    const tone = (Math.sin(ph1) * 0.65 + Math.sin(ph2) * 0.16) * 0.42;
    const velvetAir = lp(r()) * 1.35;
    out[i] = (tone + velvetAir) * env * 0.58;
  }
  return out;
}

/** 2. sketch（连续柔和落笔/画框）：温暖棉纸轻拂 + 极轻木质共鸣，完全连续无断点无刺耳感 */
function genSketch(): Float32Array {
  const dur = 0.38;
  const out = new Float32Array(Math.floor(SR * dur));
  const r = rng(211);
  const lp = makeVelvetFilter(0.055); // deep velvet low-pass (~420Hz)
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const p = t / dur;
    const f = 240 + 95 * p;
    ph += (2 * Math.PI * f) / SR;
    const env = Math.pow(Math.sin(p * Math.PI), 1.5);
    const body = Math.sin(ph) * 0.24;
    const air = lp(r()) * 1.8;
    out[i] = (body + air) * env * 0.52;
  }
  return out;
}

/** 3. paper（物理纸卡滑入）：丝绒轻拂空气感 + 温润低中频落桌声 */
function genPaper(): Float32Array {
  const dur = 0.30;
  const out = new Float32Array(Math.floor(SR * dur));
  const r = rng(313);
  const lp = makeVelvetFilter(0.075);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const p = t / dur;
    const env = Math.sin(Math.min(1, t / 0.05) * Math.PI * 0.5) * Math.pow(1 - p, 1.8);
    const air = lp(r()) * 2.4;
    const softThump = Math.sin(2 * Math.PI * 130 * t) * Math.exp(-t * 28) * 0.18;
    out[i] = (air + softThump) * env * 0.72;
  }
  return out;
}

/** 4. pan（镜头丝滑平移）：几乎像轻呼吸一样的低频空气推拉感 */
function genPan(): Float32Array {
  const dur = 0.42;
  const out = new Float32Array(Math.floor(SR * dur));
  const r = rng(509);
  const lp = makeVelvetFilter(0.042); // ultra warm low breath
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const p = t / dur;
    const env = Math.pow(Math.sin(p * Math.PI), 1.8);
    out[i] = lp(r()) * 2.9 * env * 0.65;
  }
  return out;
}

/** 5. pop（卡片轻弹）：温暖圆润木琴冒泡，零尖锐感 */
function genPop(): Float32Array {
  const dur = 0.16;
  const out = new Float32Array(Math.floor(SR * dur));
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const f = 290 + 260 * Math.exp(-t * 28) + 120 * (t / dur);
    ph += (2 * Math.PI * f) / SR;
    const env = Math.sin(Math.min(1, t / 0.012) * Math.PI * 0.5) * Math.exp(-t * 24);
    out[i] = Math.sin(ph) * env * 0.54;
  }
  return out;
}

/** 6. check（温润绿勾）：毛毡钢琴/卡林巴柔美五度双音（C5 -> G5），起音柔和不刺耳 */
function genCheck(): Float32Array {
  const dur = 0.42;
  const out = new Float32Array(Math.floor(SR * dur));
  const tone = (t: number, freq: number) => {
    if (t < 0) return 0;
    const atk = Math.min(1, t / 0.014);
    return (Math.sin(2 * Math.PI * freq * t) * 0.78 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.14) * atk * Math.exp(-t * 10);
  };
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    out[i] = (tone(t, 523.25) * 0.55 + tone(t - 0.065, 783.99) * 0.65) * 0.56;
  }
  return out;
}

/** 7. cross（柔和否定）：温润低音木琴双落（E3 -> C3），克制有质感绝不难听 */
function genCross(): Float32Array {
  const dur = 0.28;
  const out = new Float32Array(Math.floor(SR * dur));
  const note = (t: number, freq: number) => {
    if (t < 0) return 0;
    const atk = Math.min(1, t / 0.01);
    return (Math.sin(2 * Math.PI * freq * t) * 0.85 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.1) * atk * Math.exp(-t * 18);
  };
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    out[i] = (note(t, 246.94) * 0.6 + note(t - 0.055, 196.0) * 0.75) * 0.58;
  }
  return out;
}

/** 8. click（温润触控/选定）：柔和木质按键声，无尖锐金属频段 */
function genClick(): Float32Array {
  const dur = 0.08;
  const out = new Float32Array(Math.floor(SR * dur));
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const atk = Math.min(1, t / 0.005);
    const body = Math.sin(2 * Math.PI * 620 * t) * Math.exp(-t * 68) * 0.7 + Math.sin(2 * Math.PI * 1120 * t) * Math.exp(-t * 95) * 0.25;
    out[i] = body * atk * 0.62;
  }
  return out;
}

/** 9. sparkle（高光达成）：柔美电钢大九和弦轻拂（C5-E5-G5-B5-D6） */
function genSparkle(): Float32Array {
  const dur = 0.78;
  const out = new Float32Array(Math.floor(SR * dur));
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    let s = 0;
    notes.forEach((f, idx) => {
      const dt = t - idx * 0.052;
      if (dt >= 0) {
        const atk = Math.min(1, dt / 0.018);
        s += (Math.sin(2 * Math.PI * f * dt) * 0.85 + Math.sin(2 * Math.PI * f * 2 * dt) * 0.1) * atk * Math.exp(-dt * 6.5) * 0.22;
      }
    });
    out[i] = s * 0.88;
  }
  return out;
}

/** 10. warm_bed（极克制毛毡钢琴暖和声垫底，16秒无缝循环，零鼓点零抢戏） */
function genWarmBed(): Float32Array {
  const dur = 16.0;
  const out = new Float32Array(Math.floor(SR * dur));
  // 4-bar dreamy warm progression: Fmaj7 -> G6 -> Em7 -> Am9 (each 4s, soft slow cosine bloom)
  const chords = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 329.63], // G6
    [164.81, 246.94, 293.66, 392.0], // Em7
    [220.0, 261.63, 329.63, 493.88], // Am9
  ];
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const barIdx = Math.min(3, Math.floor(t / 4.0));
    const localT = t - barIdx * 4.0;
    const env = Math.sin((localT / 4.0) * Math.PI); // seamless fade in/out each bar -> zero click loop!
    const freqs = chords[barIdx];
    let s = 0;
    for (let k = 0; k < freqs.length; k++) {
      const f = freqs[k];
      // Subtle slow vibrato for warm Rhodes/felt piano depth
      const vib = 1 + 0.0012 * Math.sin(2 * Math.PI * 0.4 * t + k);
      s += Math.sin(2 * Math.PI * f * vib * t) * (k === 0 ? 0.34 : 0.22);
    }
    out[i] = s * Math.pow(env, 0.85) * 0.32;
  }
  return out;
}

mkdirSync(OUT_DIR, { recursive: true });
const bank: Record<string, () => Float32Array> = {
  marker: genMarker,
  sketch: genSketch,
  paper: genPaper,
  pan: genPan,
  pop: genPop,
  check: genCheck,
  cross: genCross,
  click: genClick,
  sparkle: genSparkle,
  warm_bed: genWarmBed,
};

for (const [k, fn] of Object.entries(bank)) {
  writeWav(join(OUT_DIR, `${k}.wav`), fn());
}
console.log(`✅ Generated ${Object.keys(bank).length} silky warm studio Foley SFX + ambient bed WAVs`);
