// ===== 소리: 효과음은 plinkfx로 만들고, 배경음은 bgm 폴더의 음원을 튼다 =====
const SND = (() => {
  let ac, out, mus, cur = null; const MV = .48, SV = .5; let lb = .25, ls = 1, sfx; // MV, SV는 배경음과 게임음을 끝까지 올렸을 때의 크기. lb, ls는 메뉴에서 고른 배경음, 게임음 크기
  const init = () => { if (ac) { if (ac.state !== 'running') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); // 귀를 찌르는 높은 소리는 깎고, 여러 소리가 겹쳐도 커지지 않게 누른다
    out = ac.createGain(); const sh = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), cp = ac.createDynamicsCompressor(), g = ac.createGain(); sh.type = 'highshelf'; sh.frequency.value = 5000; sh.gain.value = -3; lp.type = 'lowpass'; lp.frequency.value = 11000; lp.Q.value = .5; cp.threshold.value = -20; cp.knee.value = 14; cp.ratio.value = 6; cp.attack.value = .003; cp.release.value = .16; out.connect(sh); sh.connect(lp); lp.connect(cp); cp.connect(g); g.connect(ac.destination); mus = ac.createGain(); mus.gain.value = MV * lb; mus.connect(ac.destination); sfx = g; g.gain.value = SV * ls; ac.resume(); bake(); };
  // 효과음은 plinkfx의 소리(src/2d-plink.js)를 게임이 뜬 뒤 따로 도는 일꾼(Worker)에서 미리 만들어 둔다. 일꾼을 못 쓰는 곳에서는 쉬는 틈에 하나씩 만든다
  const RATE = 44100, FXB = {}, made = (n, x) => { const b = ac.createBuffer(1, x.length, RATE); b.getChannelData(0).set(x); (FXB[n] = FXB[n] || []).push(b); };
  // 정한 길이를 넘는 꼬리는 서서히 줄여 끊는다
  const trim = (x, r, len) => { const n = Math.min(x.length, Math.round(len * r * 44100)), f = Math.min(n, Math.round(n * .4)); x = x.slice(0, n); for (let i = 0; i < f; i++) x[n - 1 - i] *= i / f; return x; };
  const bake = () => {
    const J = []; for (let v = 0; v < 4; v++) for (const n in PLINK) if (v < PLINK[n][4]) J.push([n, v]);
    const slow = () => { const render = plinkCore(), go = () => { const j = J.shift(); if (!j) return; const [n, v] = j, [d, r, , len] = PLINK[n]; made(n, trim(render(d, { sampleRate: RATE, seed: v }), r, len)); setTimeout(go, 30); }; go(); };
    try {
      const u = URL.createObjectURL(new Blob([`const render=(${plinkCore})(),trim=${trim},P=${JSON.stringify(PLINK)};for(const [n,v] of ${JSON.stringify(J)}){const x=trim(render(P[n][0],{sampleRate:${RATE},seed:v}),P[n][1],P[n][3]);postMessage([n,x],[x.buffer])}postMessage(0)`], { type: 'text/javascript' })), w = new Worker(u);
      w.onmessage = e => { if (e.data) { made(...e.data); J.splice(J.findIndex(j => j[0] === e.data[0]), 1); } else { w.terminate(); URL.revokeObjectURL(u); } }; w.onerror = e => { e.preventDefault(); w.terminate(); slow(); };
    } catch (e) { slow(); }
  };
  // 같은 소리가 바로 이어지면 점점 작게 내고 높낮이를 조금씩 바꾼다. 아주 바짝 붙은 것은 하나만 낸다
  const LAST = {}, TIRE = { raise: 1, hit: 1, fist: 1, foe: 1, heavy: 1, swing: 1, block: 1, parry: 1, coin: 1 };
  const play = (n, t) => {
    const B = FXB[n]; if (!B) return; const L = LAST[n] || (LAST[n] = { t: -9, n: 0, v: 0 }), gap = t - L.t; if (gap >= 0 && gap < .045) return; L.n = TIRE[n] && gap < .3 ? Math.min(4, L.n + 1) : 0; L.t = t; L.v = (L.v + 1 + (Math.random() * Math.max(1, B.length - 1) | 0)) % B.length;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B[L.v]; s.playbackRate.value = PLINK[n][1] * (TIRE[n] ? .97 + Math.random() * .06 : 1); g.gain.value = PLINK[n][2] * (1 - L.n * .12); s.connect(g); g.connect(out); s.start(t);
  };
  // 배경음: 종성님이 만든 다섯 곡을 장면별로 자른 것(tools/18-cut-bgm.py). LOOP=[되돌아갈 자리, 끝나는 자리](초)
  const LOOP = /*%BGM_JSON%*/{}, SRC = { menu: '%BGM_menu%', fight: '%BGM_fight%', fight2: '%BGM_fight2%', boss: '%BGM_boss%', fever: '%BGM_fever%' }, BUF = {}; let now = null, nf = 'fight', low = 1;
  // 파일은 모두 받아 두고(RAW), 풀어 놓은 소리(BUF)는 메모리를 많이 쓰므로 지금 스테이지의 일반전 곡은 하나만 둔다
  const RAW = {}, BAD = {}; let busy = 0;
  const fetchOne = async n => { const u = SRC[n]; if (u.startsWith('data:')) { const b = atob(u.slice(u.indexOf(',') + 1)), d = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) d[i] = b.charCodeAt(i); return d.buffer; } const r = await fetch(u); if (!r.ok) throw 0; return r.arrayBuffer(); };
  const ready = async () => {
    if (busy) return; const c = cur || 'menu', o = c === 'fight2' ? 'fight' : 'fight2'; if (/^fight/.test(c)) { nf = c; if (BUF[c] && BUF[o] && !(now && now.n === o)) delete BUF[o]; }
    const n = [c, 'menu', nf, 'boss', 'fever'].find(k => !BUF[k] && !BAD[k]), m = n || Object.keys(SRC).find(k => !RAW[k] && !BAD[k]); if (!m) return; busy = 1;
    try { RAW[m] = RAW[m] || await fetchOne(m); if (n) BUF[m] = await new Promise((ok, no) => ac.decodeAudioData(RAW[m].slice(0), ok, no)); } catch (e) { BAD[m] = 1; console.warn('배경음을 불러오지 못했어요', m); } busy = 0;
  };
  // 지금 듣는 곡을 끄고 새 곡을 켠다. 일반전과 보스전은 피버가 끝나면 멈춘 자리에서 이어진다
  const HELD = {}, drop = d => { if (!now) return; const { n, s, g, t0, at } = now, t = ac.currentTime, [a, b] = LOOP[n]; let p = at + t - t0; if (p > b) p = a + (p - a) % (b - a); HELD[n] = p; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + d); s.stop(t + d + .05); now = null; };
  const tick = () => { if (!ac || ac.state !== 'running') return; ready(); if (now && now.n === cur) return; if (!cur) { drop(.5); return; } if (!BUF[cur]) return;
    const n = cur, quick = n === 'fever', back = now && now.n === 'fever' && n !== 'menu', at = back && HELD[n] || 0, t = ac.currentTime + .02, s = ac.createBufferSource(), g = ac.createGain(); drop(quick ? .15 : .6); s.buffer = BUF[n]; s.loop = true; [s.loopStart, s.loopEnd] = LOOP[n]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (quick ? .03 : back ? .5 : .25)); s.connect(g); g.connect(mus); s.start(t, at); now = { n, s, g, t0: t, at }; };
  return { init, tick, play(n) { cur = n; }, duck(v) { v = v ? .4 : 1; if (mus && low !== v) { low = v; mus.gain.setTargetAtTime(MV * lb * v, ac.currentTime, .12); } }, hide(v) { if (ac) v ? ac.suspend() : ac.resume(); }, get state() { return { cur, fx: FXB, now: now && now.n, ready: Object.keys(BUF), held: HELD, low }; }, stop() { cur = null; }, fx(n, dl = 0) { if (ac && ls) play(n, ac.currentTime + dl); }, vol(b, s) { lb = (b / 10) ** 2; ls = (s / 10) ** 1.66; if (ac) { mus.gain.setTargetAtTime(MV * lb * low, ac.currentTime, .03); sfx.gain.setTargetAtTime(SV * ls, ac.currentTime, .03); } } };
})();
const buzz = p => { try { if (SAVE.vib && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
