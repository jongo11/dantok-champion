// tools/23-make-sfx.mjs가 만든 파일이라 직접 고치지 않는다. 소리: plinkfx 0.3.0 (소리 CC0, 코드 MIT, Copyright (c) 2026 Maximilian Feix, tools/plinkfx/LICENSE)
const PLINK = {"tap":[{"varyF":1,"varyG":1,"layers":[{"wave":"noise","bp":2600,"q":3,"a":0.0015,"d":0.004,"shape":-6,"gain":0.6},{"wave":"triangle","freq":880,"to":560,"a":0.002,"d":0.05,"shape":-4,"lp":3200,"gain":0.7},{"wave":"pink","bp":2000,"q":4,"at":0.014,"a":0.0015,"d":0.006,"shape":-6,"gain":0.35}],"limit":1,"gain":2.04},0.9,0.144,0.1,2],"swing":[{"vary":1,"varyF":3,"varyG":1.5,"layers":[{"wave":"noise","bp":900,"bpTo":2600,"q":2.5,"a":0.06,"d":0.1,"shape":2},{"wave":"noise","bp":2600,"bpTo":900,"q":2,"at":0.08,"a":0.02,"d":0.22,"shape":-4,"gain":0.45}],"limit":1,"gain":2.76},0.95,0.071,0.26,4],"cue":[{"layers":[{"wave":"triangle","freq":660,"arp":[0,7],"arpRate":0.045,"a":0.002,"d":0.11,"shape":2.5},{"wave":"sine","freq":1320,"arp":[0,7],"arpRate":0.045,"a":0.002,"d":0.08,"shape":3,"gain":0.3}],"gain":0.78},1.2,0.165,0.2,1],"red":[{"vary":0.1,"layers":[{"wave":"saw","freq":440,"at":0,"a":0.003,"h":0.07,"d":0.03,"shape":1,"lp":2400},{"wave":"saw","freq":440,"at":0.14,"a":0.003,"h":0.07,"d":0.03,"shape":1,"lp":2400},{"wave":"saw","freq":440,"at":0.28,"a":0.003,"h":0.07,"d":0.03,"shape":1,"lp":2400}],"gain":0.306},1,0.259,0.5,1],"parry":[{"varyF":2,"varyG":1.5,"verb":[0.25,0.15],"layers":[{"wave":"noise","bp":1800,"q":0.8,"a":0.0015,"d":0.01,"shape":-5,"gain":0.7},{"wave":"pink","bp":900,"bpTo":300,"q":0.9,"at":0.002,"a":0.0015,"d":0.12,"shape":-6,"drive":2},{"wave":"sine","freq":150,"to":65,"at":0.003,"a":0.0015,"d":0.2,"shape":-5,"drive":1,"gain":0.6},{"wave":"triangle","duty":0.25,"freq":1320,"arp":[0,12],"arpRate":0.05,"at":0.02,"a":0.0015,"d":0.34,"shape":-4,"lp":6000,"kt":1,"gain":0.3}],"limit":1,"gain":0.918},1,0.669,0.6,3],"block":[{"verb":[0.2,0.12],"layers":[{"wave":"metal","freq":420,"bp":1500,"q":1.5,"a":0.0015,"d":0.25,"shape":3,"drive":1},{"wave":"noise","lp":2000,"a":0.0015,"d":0.05,"shape":3,"drive":1.5,"gain":0.6},{"wave":"sine","freq":180,"to":100,"a":0.0015,"d":0.14,"drive":1,"gain":0.7}],"limit":1,"gain":0.827},1,0.202,0.32,3],"hit":[{"varyF":2,"varyG":1.5,"verb":[0.15,0.08],"layers":[{"wave":"noise","bp":1400,"a":0.0015,"d":0.012,"shape":-5,"gain":0.6},{"wave":"pink","bp":1000,"bpTo":350,"q":0.9,"at":0.002,"a":0.0015,"d":0.16,"shape":-6,"drive":2},{"wave":"sine","freq":140,"to":60,"at":0.004,"a":0.0015,"d":0.25,"shape":-5,"drive":1.5,"gain":0.9},{"wave":"brown","lp":250,"at":0.01,"a":0.002,"d":0.3,"shape":-5,"gain":0.25},{"wave":"noise","bp":2200,"q":1,"a":0.0015,"d":0.008,"shape":-6,"drive":2,"gain":0.6},{"wave":"pink","bp":1500,"bpTo":600,"q":0.9,"at":0.001,"a":0.0015,"d":0.11,"shape":-3,"drive":3},{"wave":"triangle","freq":300,"to":150,"at":0.002,"a":0.0015,"d":0.08,"shape":-4,"drive":1,"gain":0.5}],"limit":1,"gain":0.764},1.1,0.359,0.28,4],"heavy":[{"varyF":2,"varyG":1.5,"verb":[0.35,0.15],"layers":[{"wave":"noise","bp":1600,"q":0.8,"a":0.0015,"d":0.012,"shape":-5,"gain":0.7},{"wave":"crunch","freq":2600,"to":300,"a":0.0015,"d":0.18,"shape":-4,"lp":4000,"drive":1,"gain":0.8},{"wave":"pink","bp":500,"bpTo":180,"q":0.9,"at":0.002,"a":0.0015,"d":0.25,"shape":-5,"drive":2.5},{"wave":"sine","freq":120,"to":55,"at":0.003,"a":0.0015,"d":0.3,"shape":-5,"drive":1.5,"gain":0.7},{"wave":"brown","lp":300,"at":0.01,"a":0.002,"d":0.45,"shape":-4,"gain":0.3}],"limit":1,"gain":0.658},1,0.339,0.6,3],"hurt":[{"layers":[{"wave":"square","duty":0.5,"freq":520,"to":180,"curve":1.5,"a":0.0015,"h":0.03,"d":0.17,"shape":2,"lp":3000,"drive":0.8},{"wave":"crunch","freq":1600,"to":500,"a":0.0015,"d":0.12,"gain":0.35,"lp":3000}],"gain":0.398},0.9,0.211,0.3,2],"kill":[{"rate":11025,"layers":[{"wave":"square","duty":0.5,"freq":680,"to":70,"curve":1.2,"a":0.0015,"h":0.03,"d":0.34,"shape":1.5,"lp":3000},{"wave":"crunch","freq":3000,"to":200,"a":0.0015,"d":0.3,"gain":0.4}],"gain":0.347},0.9,0.164,0.5,3],"coin":[{"verb":[0.25,0.15],"layers":[{"wave":"triangle","freq":1175,"arp":[0,5],"arpRate":0.065,"a":0.002,"h":0.04,"d":0.3,"shape":2.5},{"wave":"sine","freq":2350,"fm":[2,0.7,0.05],"arp":[0,5],"arpRate":0.065,"a":0.002,"d":0.25,"shape":3,"gain":0.35}],"gain":0.478},0.85,0.087,0.6,2],"buy":[{"verb":[0.2,0.15],"layers":[{"wave":"triangle","freq":784,"arp":[0,4,7],"arpRate":0.05,"a":0.002,"h":0.02,"d":0.22,"shape":2},{"wave":"sine","freq":1568,"arp":[0,4,7],"arpRate":0.05,"a":0.002,"d":0.2,"shape":2.5,"gain":0.35}],"gain":0.395},0.9,0.194,0.9,1],"no":[{"layers":[{"wave":"triangle","freq":120,"to":90,"a":0.002,"d":0.12,"lp":700,"drive":1},{"wave":"noise","lp":1500,"a":0.0015,"d":0.03,"gain":0.3}],"gain":0.367},1.9,1.628,0.2,1],"up":[{"verb":[0.45,0.25],"layers":[{"wave":"triangle","freq":523,"arp":[0,4,7,12],"arpRate":0.08,"a":0.003,"h":0.35,"d":0.45,"shape":2,"vib":[5.5,0.12]},{"wave":"square","duty":0.25,"freq":1046,"arp":[0,4,7,12],"arpRate":0.08,"a":0.003,"h":0.3,"d":0.4,"lp":4000,"gain":0.3},{"wave":"sine","freq":2093,"fm":[2,1,0.2],"at":0.32,"a":0.002,"d":0.6,"shape":3,"gain":0.35}],"gain":0.223},0.9,0.176,1.4,1],"best":[{"vary":0.05,"verb":[0.5,0.25],"layers":[{"wave":"noise","bp":2500,"q":1.5,"a":0.0015,"d":0.006,"shape":-6,"gain":0.3},{"wave":"pluck","freq":523,"at":0,"a":0.0015,"d":0.6,"shape":-3,"damp":0.998,"blend":0.48,"lp":5000,"gain":0.6},{"wave":"pluck","freq":784,"at":0.08,"a":0.0015,"d":0.6,"shape":-3,"damp":0.998,"blend":0.48,"lp":5000,"gain":0.6},{"wave":"pluck","freq":1047,"at":0.16,"a":0.0015,"d":0.6,"shape":-3,"damp":0.998,"blend":0.48,"lp":5000,"gain":0.6},{"wave":"modal","freq":523,"modes":[1,2,2.4,3,4],"at":0.24,"a":0.0015,"d":1,"shape":-3,"gain":0.8}],"gain":0.347},1,0.168,1.5,1],"over":[{"vary":0.05,"verb":[0.5,0.25],"layers":[{"wave":"triangle","freq":392,"arp":[0,-1,-2,-3],"arpRate":0.28,"a":0.01,"h":1,"d":0.5,"shape":2,"vib":[5,0.25]},{"wave":"square","duty":0.5,"freq":196,"arp":[0,-1,-2,-3],"arpRate":0.28,"a":0.01,"h":1,"d":0.5,"lp":1200,"gain":0.35}],"gain":0.2},0.9,0.417,2.4,1],"go":[{"vary":0.05,"layers":[{"wave":"square","duty":0.5,"freq":440,"arp":[0,0,12],"arpRate":0.12,"a":0.003,"h":0.3,"d":0.2,"shape":2,"lp":3500},{"wave":"sine","freq":110,"arp":[0,0,12],"arpRate":0.12,"a":0.003,"h":0.3,"d":0.2,"gain":0.6}],"gain":0.151},0.9,0.171,0.8,1],"boss":[{"vary":0.05,"verb":[0.7,0.3],"layers":[{"wave":"saw","freq":73.4,"lp":1200,"lpTo":400,"at":0,"a":0.01,"h":0.15,"d":0.3,"shape":-3,"drive":1.5},{"wave":"saw","freq":110,"lp":1500,"lpTo":500,"at":0,"a":0.01,"h":0.15,"d":0.3,"shape":-3,"gain":0.6},{"wave":"brown","lp":200,"at":0,"a":0.0015,"d":0.4,"shape":-4,"gain":0.6},{"wave":"saw","freq":69.3,"lp":1200,"lpTo":400,"at":0.35,"a":0.01,"h":0.15,"d":0.3,"shape":-3,"drive":1.5},{"wave":"saw","freq":103.8,"lp":1500,"lpTo":500,"at":0.35,"a":0.01,"h":0.15,"d":0.3,"shape":-3,"gain":0.6},{"wave":"brown","lp":200,"at":0.35,"a":0.0015,"d":0.4,"shape":-4,"gain":0.6},{"wave":"saw","freq":65.4,"lp":1200,"lpTo":400,"at":0.7,"a":0.01,"h":0.4,"d":0.3,"shape":-3,"drive":1.5},{"wave":"saw","freq":98,"lp":1500,"lpTo":500,"at":0.7,"a":0.01,"h":0.4,"d":0.3,"shape":-3,"gain":0.6},{"wave":"brown","lp":200,"at":0.7,"a":0.0015,"d":0.4,"shape":-4,"gain":0.6}],"gain":0.146},1,1.069,2,1]};
const plinkCore = () => {
var TAU = Math.PI * 2;
var METAL = [1, 1.483, 1.8, 2.546, 2.63, 3.897];
var rng = (seed) => () => {
  seed = seed + 1831565813 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
var blep = (t, dt) => t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0;
var svf = (sr, q, mode) => {
  let s1 = 0, s2 = 0;
  const k = 1 / q;
  return (x, fc) => {
    const g = Math.tan(Math.PI * Math.min(Math.max(fc, 10), sr * 0.45) / sr);
    const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + g * a2 * v3;
    s1 = 2 * v1 - s1;
    s2 = 2 * v2 - s2;
    return mode ? mode < 2 ? k * v1 : x - k * v1 - v2 : v2;
  };
};
var layer = (L, out, sr, pitch, stretch, noise, fv = 1, gv = 1) => {
  const wave = L.wave || "sine", f0 = (L.freq || 440) * pitch, a = Math.max(L.a ?? 2e-3, 1e-3), h = L.h || 0, d = (L.d ?? 0.2) * stretch, len = a + h + d, sweep = L.sweep || len, curve = L.curve || 1, shape = L.shape || 2, duty = L.duty || 0.5, arpRate = L.arpRate || 0.06, gain = (L.gain ?? 1) * gv, drive = L.drive || 0, fm = L.fm, start = Math.round((L.at || 0) * sr), n = Math.min(Math.round(len * sr), out.length - start), q = L.q || 0.707, filters = [];
  ["lp", "bp", "hp"].forEach((k, m) => L[k] && filters.push([svf(sr, q, m), L[k] * fv, (L[`${k}To`] || L[k]) * fv]));
  let phase = 0, mod = 0, held = 0, b0 = 0, b1 = 0, b2 = 0, br = 0;
  const ph = [...METAL, 0, 0].map(() => noise()), MR = (L.modes || [1, 2.756, 5.404, 8.933]).slice(0, 8), ks = wave == "pluck" ? new Float32Array(n + 1) : ph, fmt = (L.formant || []).map((F) => [svf(sr, 8, 1), F * fv]);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let f = f0;
    if (L.to) {
      let p2 = Math.min(t / sweep, 1);
      if (curve != 1) p2 = 1 - (1 - p2) ** curve;
      f *= (L.to / (L.freq || 440)) ** p2;
    }
    if (L.arp) {
      const k = Math.floor(t / arpRate);
      f *= 2 ** (L.arp[L.loop ? k % L.arp.length : Math.min(k, L.arp.length - 1)] / 12);
    }
    if (L.vib) f *= 2 ** (L.vib[1] * Math.sin(TAU * L.vib[0] * t) / 12);
    const dt = f / sr;
    let p = phase;
    if (fm) {
      p += fm[1] * Math.exp(-t / (fm[2] || 9)) * Math.sin(TAU * mod) / TAU;
      mod = (mod + dt * fm[0]) % 1;
      p -= Math.floor(p);
    }
    let s;
    const w = noise() * 2 - 1;
    switch (wave) {
      case "triangle":
        s = 1 - 4 * Math.abs((p + 0.25) % 1 - 0.5);
        break;
      case "saw":
        s = 2 * p - 1 - blep(p, dt);
        break;
      case "square":
        s = (p < duty ? 1 : -1) + blep(p, dt) - blep((p + 1 - duty) % 1, dt);
        break;
      case "pluck": {
        const k = i - sr / f, j = k | 0, fr = k - j;
        s = j < 1 ? w : (L.blend ?? 0.5) * ((1 - fr) * (ks[j] + ks[j - 1]) + fr * (ks[j + 1] + ks[j])) * (L.damp ?? 0.998);
        ks[i] = s;
        break;
      }
      case "noise":
        s = w;
        break;
      case "pink":
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.963 * b1 + w * 0.2965164;
        b2 = 0.57 * b2 + w * 1.0526913;
        s = (b0 + b1 + b2 + w * 0.1848) * 0.25;
        break;
      case "brown":
        br = (br + 0.02 * w) / 1.02;
        s = br * 3.5;
        break;
      case "crunch":
        if (phase + dt >= 1 || !i) held = w;
        s = held;
        break;
      case "modal":
        s = 0;
        for (let j = 0; j < MR.length; j++) {
          ph[j] = (ph[j] + dt * MR[j]) % 1;
          s += Math.sin(TAU * ph[j]) * Math.exp(-t * MR[j] * 4 / d) / (j + 1);
        }
        break;
      case "metal":
        s = 0;
        for (let j = 0; j < 6; j++) {
          ph[j] = (ph[j] + dt * METAL[j]) % 1;
          s += (ph[j] < 0.5 ? 1 : -1) + blep(ph[j], dt * METAL[j]) - blep((ph[j] + 0.5) % 1, dt * METAL[j]);
        }
        s /= 6;
        break;
      default:
        s = Math.sin(TAU * p);
    }
    phase = (phase + dt) % 1;
    const u = i / n;
    const kt = L.kt ? (f / f0) ** L.kt : 1;
    for (const [fn, from, to] of filters) s = fn(s, from * (to / from) ** u * kt);
    if (fmt.length) {
      let v = 0;
      for (const [fn, F] of fmt) v += fn(s, F * kt);
      s = v;
    }
    const e = t < a ? t / a : t < a + h ? 1 : shape < 0 ? (Math.exp(shape * (t - a - h) / d) - Math.exp(shape)) / (1 - Math.exp(shape)) : (1 - (t - a - h) / d) ** shape;
    s *= e;
    if (drive) s = Math.tanh(s * (1 + drive)) / Math.tanh(1 + drive);
    out[start + i] += s * gain;
  }
};
function render(sound, opts = {}) {
  const sr = opts.sampleRate || 44100, seed = opts.seed || 0, r = rng(seed * 7919 + 17), pitch = seed ? 2 ** ((r() * 2 - 1) * (sound.vary ?? 0.4) / 12) : 1, stretch = (L) => seed && L.d ? 1 + (r() * 2 - 1) * 0.07 : 1, vf = sound.varyF ?? 0;
  const layers = sound.layers.map((L) => [L, stretch(L), seed ? pitch * 2 ** ((r() * 2 - 1) * vf / 12) : 1, seed ? 10 ** ((r() * 2 - 1) * (sound.varyG ?? 0) / 20) : 1]);
  let end = 0;
  for (const [L, s] of layers) end = Math.max(end, (L.at || 0) + Math.max(L.a ?? 2e-3, 1e-3) + (L.h || 0) + (L.d ?? 0.2) * s);
  const echo = sound.echo, verb = sound.verb;
  const tail = (echo ? Math.min(echo[0] * Math.ceil(Math.log(1e-3) / Math.log(echo[1] || 0.01)), 1.5) : 0) + (verb ? 0.2 + verb[0] * 1.8 : 0);
  let x = new Float32Array(Math.ceil((end + tail) * sr) + 1);
  layers.forEach(([L, s, fv, gv], i) => layer(L, x, sr, pitch, s, rng(seed * 1009 + i * 31 + 7), fv, gv));
  if (sound.rate || sound.bits) {
    const hold = sound.rate ? sr / sound.rate : 1, q = sound.bits ? 2 ** (sound.bits - 1) : 0;
    let c = 0, v = 0;
    for (let i = 0; i < x.length; i++) {
      if (++c >= hold || !i) c -= hold > 1 ? hold : c, v = x[i];
      x[i] = q ? Math.round(v * q) / q : v;
    }
  }
  if (echo) {
    const D = Math.round(echo[0] * sr), w = new Float32Array(x.length);
    let lp = 0;
    for (let i = D; i < x.length; i++) {
      lp += 0.5 * (x[i - D] + echo[1] * w[i - D] - lp);
      w[i] = lp;
    }
    for (let i = 0; i < x.length; i++) x[i] += w[i] * echo[2];
  }
  if (verb) {
    const k = sr / 44100, fb = 0.7 + verb[0] * 0.28, wet = new Float32Array(x.length);
    for (const len of [1116, 1188, 1277, 1356]) {
      const L = Math.round(len * k), buf = new Float32Array(L);
      let j = 0, damp = 0;
      for (let i = 0; i < x.length; i++) {
        const y = buf[j];
        damp += 0.6 * (y - damp);
        buf[j] = x[i] + damp * fb;
        wet[i] += y / 4;
        j = (j + 1) % L;
      }
    }
    for (const len of [556, 441]) {
      const L = Math.round(len * k), buf = new Float32Array(L);
      let j = 0;
      for (let i = 0; i < x.length; i++) {
        const y = buf[j], v = wet[i];
        buf[j] = v + y * 0.5;
        wet[i] = y - v;
        j = (j + 1) % L;
      }
    }
    for (let i = 0; i < x.length; i++) x[i] += wet[i] * verb[1];
  }
  const R = 1 - TAU * 20 / sr, g = sound.gain ?? 1;
  let px = 0, py = 0, last = 0;
  for (let i = 0; i < x.length; i++) {
    py = x[i] - px + R * py;
    px = x[i];
    x[i] = py * g;
    if (Math.abs(x[i]) > 3e-4) last = i;
  }
  if (sound.limit) {
    const gl = new Float32Array(x.length), A = sr * 15e-4, Rl = sr * 0.05;
    for (let i = x.length; i--; ) gl[i] = Math.min(0.84 / Math.max(Math.abs(x[i]), 1e-9), 1, i + 1 < x.length ? gl[i + 1] + 1 / A : 1);
    for (let i = 0; i < x.length; i++) x[i] *= gl[i] = Math.min(gl[i], i ? gl[i - 1] + 1 / Rl : 1);
  }
  if (sound.loop) {
    const X = Math.round(sr / 4), L = Math.round(end * sr) - 2 * X;
    for (let i = 0; i < X; i++) x[i] = x[i] * (i / X) ** 0.75 + x[i + L] * (1 - i / X) ** 0.75;
    return x.slice(0, L);
  }
  x = x.slice(0, last + 1);
  const fade = Math.min(Math.round(sr * 5e-3), x.length);
  for (let i = 0; i < fade; i++) x[x.length - 1 - i] *= i / fade;
  return x;
}
return render;
};
