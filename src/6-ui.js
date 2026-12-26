// ===== 첫 화면, 꾸미기, 랭킹, 결과 =====
let time = 0, scene = null, trn = null, hits = [], msg = null;
const KEYS = { on: matchMedia('(hover:hover) and (pointer:fine)').matches }; // PC면 마우스 조작을 안내한다
const INK = '#3a1a0c', CREAM = '#fff3d6', BROWN = '#4a2410', RUST = '#93400f', GT = { ol: INK, c2: '#eeb04a' }; // 글자색: 짙은 갈색 테두리, 크림, 갈색, 금빛
const OL = { ol: INK }, toast = s => { msg = { s, t: 0 }; };
const inside = (p, r) => p.x >= r.x && p.y >= r.y && p.x <= r.x + r.w && p.y <= r.y + r.h;
function hit(x, y, w, h, cb, now) { hits.push({ x, y, w, h, cb, now }); return [...ptrs.values()].some(p => p.d && !p.d.now && p.d.x === x && p.d.y === y && inside(p, p.d)); }
const ptrs = new Map(), pos = e => { const r = cv.getBoundingClientRect(), d = cv.width / r.width; return { x: ((e.clientX - r.left) * d - VX) / S, y: ((e.clientY - r.top) * d - VY) / S }; };
// 때리기를 누르고 있는지. 손가락이 단추 자리를 벗어나거나, 화면이 바뀌거나, 창이 가려지면 멈춘다
let mHold = null; // 마우스 왼쪽 버튼으로 때리기를 누르고 있는 싸움
const holding = f => mHold === f || [...ptrs.values()].some(p => p.d && p.d.atk === f && inside(p, p.d)), letGo = () => { mHold = null; ptrs.clear(); };
addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
// PC 마우스: 싸울 때 왼쪽 버튼은 때리기(누르고 있으면 계속), 오른쪽 버튼은 막기. 화면 어디를 눌러도 되고, 멈춤 단추처럼 다른 단추 위에서는 그 단추를 누른다
// 한 버튼을 누른 채 다른 버튼을 누르면 pointerdown이 오지 않으므로 buttons가 바뀐 것을 보고 안다
let mBtn = 0;
const mouseFight = e => {
  if (e.pointerType !== 'mouse') return false; const b = e.buttons, dn = b & ~mBtn, off = mBtn & ~b; mBtn = b; if (off & 1) mHold = null; if (!(dn & 3) || trn) return false; const p = pos(e), d = [...hits].reverse().find(r => inside(p, r));
  if (!scene.doGuard || scene.paused || scene.reward || d && !d.zone) return !!(dn & 2); KEYS.on = true; SND.init(); if (dn & 2) scene.doGuard(); if (dn & 1) { mHold = scene; scene.doAttack(); } return true;
};
cv.addEventListener('pointerdown', e => { e.preventDefault(); const m = mouseFight(e); if (m) { try { cv.setPointerCapture(e.pointerId); } catch { } return; } if (e.pointerType === 'mouse' && e.button) return; SND.init(); if (trn) return; try { cv.setPointerCapture(e.pointerId); } catch { } const p = pos(e); p.x0 = p.x; p.d = [...hits].reverse().find(r => inside(p, r)) || null; ptrs.set(e.pointerId, p); if (p.d && p.d.slide) p.d.slide(p); else if (p.d && p.d.now) p.d.cb(); });
cv.addEventListener('pointermove', e => { mouseFight(e); const p = ptrs.get(e.pointerId); if (p) { const q = pos(e); if (scene.drag) scene.drag(q.y - p.y); p.mv = (p.mv || 0) + Math.abs(q.y - p.y); p.x = q.x; p.y = q.y; if (p.d && p.d.slide) p.d.slide(q); } });
const up = ok => e => { mouseFight(e); const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); if (ok && p && scene.swipe && !trn && Math.abs(p.x - p.x0) > 44) { scene.swipe(p.x < p.x0 ? 1 : -1); return; } if (ok && p && p.d && !p.d.now && !trn && inside(p, p.d) && !(scene.drag && p.mv > 14)) { SND.init(); p.d.cb(); } }; cv.addEventListener('pointerup', up(true)); cv.addEventListener('pointercancel', up(false)); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat && !trn && scene.doGuard) scene.paused = !scene.paused; });
// 단추에 그리는 마우스 그림. 누를 쪽 버튼을 칠한다(r: 오른쪽)
const mouseIcon = (x, y, r) => { rect(x + 2, y, 14, 22, '#2a1a12'); rect(x, y + 2, 18, 18, '#2a1a12'); rect(x + 2, y + 2, 14, 18, '#fff3d6'); rect(x + 2, y + 16, 14, 4, '#d8bf94'); rect(x + (r ? 10 : 2), y + 2, 6, 7, '#ffb52e'); rect(x + 8, y + 2, 2, 9, '#2a1a12'); rect(x + 2, y + 9, 14, 2, '#2a1a12'); };
const goto = s => { if (trn) return; trn = { t: 0, s }; };
const wipeBars = k => { const n = 9; for (let i = 0; i < n; i++) { const h = H / n + 1, q = k < .5 ? eo(cl(k * 2.6 - i * .05, 0, 1)) : 1 - eo(cl((k - .5) * 2.6 - i * .05, 0, 1)), w = (W + 40) * q; if (w > 0) rect(k < .5 ? 0 : W + 40 - w - 40, i * H / n, w, h, i % 2 ? '#14100e' : '#221c18'); } }, drawTrn = () => { if (trn) wipeBars(trn.t / .5); };
// 낱말 단위로 줄을 바꾼다
const wrapText = (s, size, w) => { const L = ['']; for (const t of s.split(' ')) { const q = L[L.length - 1], n = q ? q + ' ' + t : t; if (q && tw(n, size) > w) L.push(t); else L[L.length - 1] = n; } return L; };
// 시안의 단추. c=틀 이름, icon=앞에 붙는 그림
function button(x, y, w, h, s, cb, o = {}) {
  const c = o.c || AMBER, d = hit(x, y, w, h, () => { if (o.off) { SND.fx('no'); return; } SND.fx('tap'); cb(); }) ? 2 : 0; if (!d) rect(x + 4, y + h - 1, w - 8, 3, '#0a0807', .5); n9(c, x, y + d, w, h, UK, d ? { c: '#d8d0c8' } : {}); let z = o.size || 20; const iw = o.icon ? h * .56 : 0; while (z > 10 && tw(s, z) + iw > w - h * .5) z -= .5; const tx = x + w / 2 + iw / 2, ty = y + h / 2 + z * .36 + d;
  if (c === KAKAO) text(s, tx, ty, z, '#191208', { al: 'c' }); else if (c === AMBER) text(s, tx, ty, z, '#fff6cf', { al: 'c', ol: '#6a2a08', olw: z * .1, c2: '#ffd36a' }); else text(s, tx, ty, z, '#ffffff', { al: 'c', ol: { blue: '#14304c', red: '#4a0c18', gray: '#1c1815', tab: '#2c160a', tabon: '#4a0c18' }[c], c2: '#ffe9bc' });
  if (o.icon) { const ix = tx - tw(s, z) / 2 - iw * .56, iy = y + h / 2 + d; typeof o.icon === 'string' ? icon(o.icon, ix, iy, h * .55 / UJ[o.icon][3]) : o.icon(ix, iy); } if (o.off) rect(x + 3, y + 3 + d, w - 6, h - 6, '#14100e', .5);
}
const AMBER = 'gold', BLUE = 'blue', REDB = 'red', GRAY = 'gray', KAKAO = 'kakao';
const bubble = (x, y) => { box(x - 11, y - 9, 22, 15, '#191600'); poly4([x - 6, y + 4, x + 1, y + 4, x - 6, y + 11, x - 6, y + 11], '#191600'); };
const kakaoBtn = (x, y, w, h) => button(x, y, w, h, '카카오 로그인', login, { c: KAKAO, dark: 1, size: 18, icon: bubble });
// 나무 테를 두른 양피지. t가 있으면 위에 나무 제목 칸이 붙는다
const sheet = (x, y, w, h, t) => { rect(x + 4, y + h - 1, w - 8, 4, '#0a0807', .5); n9(t ? 'panel' : 'paper', x, y, w, h); if (t) text(t, x + 19, y + 28, 18, '#ffedb0', GT); };
function pauseBtn(x, y) { hit(x - 28, y - 28, 56, 56, () => { scene.paused = !scene.paused; SND.fx('tap'); }, 1); icon('pause', x, y); }
// 소리 크기 막대: 누르거나 끌어서 0~100%로 맞춘다. k=저장 이름
function slider(k, s, y) {
  const x = 112, w = W - 218, n = SAVE[k], set = p => { const v = Math.round(cl((p.x - x) / w, 0, 1) * 10); if (v === SAVE[k]) return; SAVE[k] = v; SND.vol(SAVE.bv, SAVE.sv); keep(); if (k === 'sv') SND.fx('hit'); };
  hit(44, y - 17, W - 88, 34, () => { }, 1); hits[hits.length - 1].slide = set; text(s, 52, y + 5.5, 15, BROWN); rect(x - 3, y - 7, w + 6, 14, '#3a1a0c'); rect(x - 1, y - 5, w + 2, 10, '#7a5230');
  if (n) { rect(x - 1, y - 5, w * n / 10 + 1, 10, k === 'bv' ? '#3f8fd0' : '#e0902a'); rect(x - 1, y - 5, w * n / 10 + 1, 3, '#ffffff', .3); } const X = x + w * n / 10; rect(X - 8, y - 12, 16, 24, '#3a1a0c'); rect(X - 6, y - 10, 12, 20, '#ffd36a'); rect(X - 6, y - 10, 12, 4, '#fff3c0'); rect(X - 1, y - 4, 2, 9, '#9a5a1c'); text(n ? n * 10 + '%' : '끔', W - 50, y + 5.5, 14.5, RUST, { al: 'r' });
}
const volume = y => { slider('bv', '배경음', y + 12); slider('sv', '게임음', y + 50); }, vibBtn = y => button(52, y, W - 104, 42, SAVE.vib ? '진동 켬' : '진동 끔', () => { SAVE.vib = !SAVE.vib; keep(); }, { c: BLUE, size: 16 });
// 첫 화면의 소리 설정
function soundPanel(t) { hits = []; rect(0, 0, W, H, '#0a0807', .6); const y = H * .3; sheet(30, y, W - 60, 246, '소리 설정'); volume(y + 62); vibBtn(y + 138); button(52, y + 188, W - 104, 42, '닫기', () => { t.snd = 0; }, { size: 17 }); }
function pausePanel(f) { hits = []; rect(0, 0, W, H, '#0a0807', .6); const y = Math.max(20, H * .24); const pl = [...Object.keys(f.pk).filter(k => f.pk[k]).map(k => [k, f.pk[k]])]; sheet(30, y, W - 60, 318, '잠깐 멈춤'); if (pl.length) { const cw = Math.min(40, (W - 60) / pl.length); n9('paper', 30, y + 326, W - 60, 74); text('이번 판 능력', 50, y + 350, 13, BROWN); pl.forEach(([n, v], i) => { const x = 60 + i * cw * .92; perkIcon(n, x, y + 374, Math.min(34, cw * .95)); if (v > 1) text(v, x + 11, y + 387, 13, '#ffffff', { al: 'c', ol: INK }); }); } button(52, y + 62, W - 104, 52, '계속하기', () => f.paused = 0, { size: 22 }); volume(y + 126); vibBtn(y + 202); button(52, y + 252, W - 104, 46, '그만두기', () => { f.paused = 0; FXS.slow = FXS.stop = 0; if (f.score) finish(f); else goto(new Title()); }, { c: REDB, size: 17 }); }
const heroAt = (l, x, y, p = loopAt(ANI.idle, time * 6.5), o = {}) => { spr('sh', x, y + 1, { mid: 1, c: '#1b1430', a: .3 }); knight(l, p, x, y, 1, o); };
const coins = () => { const s = SAVE.me.coin.toLocaleString(), w = Math.max(57, tw(s, 17) + 37), x = W - 12 - w; n9('coinbar', x, 17, w, 29); icon('coin1', x, 31.5); text(s, W - 21, 38, 17, '#ffe27a', { al: 'r', ...GT }); };
// 첫 화면에서 기사가 적과 겨루는 짧은 장면. 한 바퀴 LOOP초마다 다음 적으로 바뀐다
const EYE = [[111, 81, 1], [137, 82, -1]]; // 마왕 그림에서 눈의 자리와 기울기
const LOOP = 5.6, DUEL = ['imp', 'skel', 'wolf', 'frost', 'jackal', 'dark'], DHIT = [3.12, 3.5, 4.02], DBLOCK = 2.5;
// 빛줄기가 지나가는 단추: 안쪽 네모 안에서만 비스듬히 움직인다
const shine = (x, y, w, h, t, a = .34) => { const k = t % 2.8 / .8; if (k > 1) return; const s = h * .5, u = x - s + (w + s) * k, q = v => cl(v, x, x + w); poly4([q(u + s), y, q(u + s + 20), y, q(u + 20), y + h, q(u), y + h], '#ffffff', a, 1); };
class Title {
  enter() { SND.play('menu'); loadRank(); P.length = F.length = BUR.length = 0; this.c = 0; this.d = 0; }
  step(dt) {
    stepFx(dt, dt); this.t = (this.t || 0) + dt; const a = (this.d || 0) % LOOP; this.d = (this.d || 0) + dt; const b = this.d % LOOP, y = this.gy, on = v => a < v && b >= v;
    if (on(DBLOCK)) { const x = SW * .32 + 14; wave(x, y - 19, .7); sparks(x, y - 19, 14, ['#ffffff', '#ffe27a', '#ff9a3a'], 150); FXS.shake = Math.max(FXS.shake, 2); }
    DHIT.forEach((v, i) => { if (on(v)) { burst(SW * .72 - 4 + i * 2, y - 20 - i * 3, i === 2 ? 1.15 : .7, i === 2 ? 'b' : 'a'); sparks(SW * .72, y - 20, i === 2 ? 16 : 8, ['#fff2a0', '#ff8a34'], 160); if (i === 2) FXS.shake = Math.max(FXS.shake, 4); } });
  }
  get gy() { return Math.round((H - 326) * S / PX); }
  // 무너진 성벽 뒤에서 내려다보는 마왕: 붉은 달을 등진 그림자와 번뜩이는 눈
  omen(y) {
    const cx = SW / 2, top = (78 + (H - 640) * .4) * S / PX, my = top - 2, fl = Math.max(0, Math.sin(time * .7) * 12 - 11.2) * (Math.sin(time * 40) > 0 ? 1 : .4), br = Math.sin(time * 1.1) * .8;
    spr('glow', cx, my, { mid: 1, k: 3.6, c: '#c8381e', a: .5, ad: 1 }); spr('moon', cx, my, { mid: 1, k: 1.25, c: '#d9512c' }); spr('moon', cx, my, { mid: 1, k: 1.12, c: '#f0793c' });
    if (fl > 0) rect(0, 0, SW, y, '#ffd0a0', fl * .35, 1);
    for (let i = 0; i < 4; i++) { const x = (i * 61 + time * (3 + i)) % (SW + 90) - 45; spr('glow', x, my + 12 + i * 7, { mid: 1, sx: 1.9, sy: .22, c: '#2a1626', a: .6 }); }
    const K = 1.15, r = REG.e_b_demon, fy = top - 8 + (r.h - 81) * r.s * K + br, X = Math.round(cx - 12 * r.s * K); for (const [u, v, c] of [[-1, -1, '#ff8a4a'], [1, -1, '#ff8a4a'], [0, 0, '#5c3440']]) spr('e_b_demon', X + u, fy + v, { k: K, f: u ? 1 : 0, c });
    this.eyes(X, fy, K); grad(0, top + 6, SW, 24, '#170a16', 0, '#170a16', .96); grad(0, top + 30, SW, y - 44 - top - 30, '#170a16', .96, '#7a2a1e', .96); rect(0, y - 44, SW, 44, '#7a2a1e'); // 마왕의 몸은 어둠에 잠기고
    ['skel', 'orc', 'lizard', 'hell', 'goblin'].forEach((n, i) => { const x = Math.round(cx - 34 + i * 17), v = y - 46 + (i % 2) * 5 + Math.sin(time * 2.2 + i * 1.9) * 1.2, r = REG['e_b_' + n], k = 30 / (r.h * r.s); spr('e_b_' + n, x - 1, v - 1, { k, f: 1, c: '#e0622e', flip: i > 2 }); spr('e_b_' + n, x, v, { k, c: '#5c2c36', flip: i > 2 }); }); // 그 아래로 적의 무리가 몰려온다
    for (let i = 0; i < 6; i++) { const k = time * (7 + i % 3 * 2) + i * 37, x = Math.round(k % (SW + 30) - 15), v = Math.round(my - 18 + i * 9 + Math.sin(time * 1.6 + i * 2) * 5), f = Math.sin(time * 13 + i) > 0 ? -2 : 1; rect(x, v, 1, 2, '#120a14'); poly4([x, v, x - 3, v + f, x - 4, v + f + 1, x, v + 1], '#120a14'); poly4([x + 1, v, x + 4, v + f, x + 5, v + f + 1, x + 1, v + 1], '#120a14'); }
  }
  eyes(X, y, K) { const r = REG.e_b_demon, bl = time % 4.7 < .12 ? 0 : 1, g = .75 + .25 * Math.sin(time * 3); for (const [u, v, d] of EYE) { const x = X + (u - r.px) * r.s * K, z = y + (v - r.py) * r.s * K; spr('glow', x, z, { mid: 1, k: .34, c: '#ff3a1a', a: .8 * g * bl, ad: 1 }); if (bl) { poly4([x - 3.6 * d, z - 1.8, x + 3.6 * d, z + .8, x + 2 * d, z + 1.9, x - 2.4 * d, z + 1], '#ffd23a'); } } }
  draw() {
    const y = this.gy, s = STG[4], oy = y - 192, d = this.d || 0, a = d % LOOP, kx = SW * .32, id = DUEL[Math.floor(d / LOOP) % DUEL.length], f = FOE[id];
    rect(0, 0, SW, SH, s.sky[0]); for (let k = -20; k < SW; k += BW) spr('f0', k + BW / 2, oy + 166); grad(0, 0, SW, y, '#1a0a1c', .55, '#6a2018', .25); this.omen(y); ground(4, 71, y, 1);
    spr('glow', SW / 2, y - 18, { mid: 1, sx: 3, sy: .9, c: '#ff8a3a', a: .16, ad: 1 });
    // 기사: 막고, 두 번 베고, 강하게 벤다
    let p, o = {}; const cut = (t0, L, sp) => { const k = (a - t0) / sp; if (k >= 0 && k < L.length) p = L[Math.floor(k)]; }; if (a > DBLOCK - .16 && a < DBLOCK + .3) { p = ANI.guard; o.lean = a > DBLOCK ? -5 * (1 - (a - DBLOCK) / .3) : 0; } cut(DHIT[0] - .14, ANI.atk, .05); cut(DHIT[1] - .14, ANI.atk, .05); cut(DHIT[2] - .2, ANI.heavy, .055); const push = a > DBLOCK && a < DBLOCK + .3 ? 3 * (1 - (a - DBLOCK) / .3) : 0;
    // 적: 걸어 들어와 겨누다가 때리고, 막히면 비틀거리다 쓰러진다
    const t = time, e = { arm: IDLE.arm + Math.sin(t * 3 + 2) * 3, wa: IDLE.wa + Math.sin(t * 3 + 2) * 4, sy: 1 + Math.sin(t * 3 + 2) * .02, hy: Math.sin(t * 3 + 1) * .4 }, B = { arm: -146, wa: -128, lean: -11 }, E = { arm: 25, wa: 32, lean: 17 }; let ex = SW * .72;
    if (a < .9) { ex += 60 * (1 - a / .9); e.leg = Math.sin(t * 12) * 28; e.hop = Math.abs(Math.sin(t * 12)) * 2; }
    const w0 = DBLOCK - .75; if (a > w0 && a < DBLOCK + .28) { const k = eo(cl((a - w0) / .3, 0, 1)), z = cl(1 - (DBLOCK - a) / .07, 0, 1); for (const q in B) e[q] = mix(mix(e[q] || 0, B[q], k), E[q], z * z); ex += mix(4 * k, -9, z); e.arc = a > DBLOCK - .03; } else if (a >= DBLOCK + .28 && a < DHIT[2]) { Object.assign(e, { arm: 95, wa: 120, lean: -14 + Math.sin(a * 12) * 4, hy: 1 }); }
    for (const v of DHIT) if (a > v && a < v + .07) { e.f = 1; e.fc = '#ffffff'; } if (a > DHIT[2]) { const k = cl((a - DHIT[2]) / .55, 0, 1); Object.assign(e, { arm: 95, wa: 120, lean: -95 * eo(k), hop: Math.sin(k * 3.14) * 20, a: 1 - cl((k - .6) / .4, 0, 1) }); ex += 34 * eo(k); } else if (a > DHIT[0]) ex += 2;
    e.wr = e.wa < IDLE.wa ? Math.max(-54, (e.wa - IDLE.wa) * .62) : Math.min(100, e.wa - IDLE.wa); ex = Math.round(ex); heroAt(SAVE.me.look, Math.round(kx - push), y, p, o); if ((e.a ?? 1) > .01) { spr('sh', ex, y + 1, { mid: 1, c: '#1b1430', a: .3 * (e.a ?? 1), k: f.k }); rig(id, ex, y, -1, e); if (e.arc) arc(ex - 2, y - 17 * f.k, 36 * f.k, 345, 148, 10 * f.k, '#ffffff', .9); } if (p) slash(p, kx, y); drawBursts(); drawParts();
    for (let k = 0; k < 22; k++) { const v = (k * 37 + time * (9 + k % 4 * 6)) % (y + 14), q = 1 - v / (y + 14); rect(Math.round((k * 53 + Math.sin(time * 1.4 + k) * 7) % SW), Math.round(y + 10 - v), k % 6 ? 1 : 2, 1, k % 2 ? '#ffb03a' : '#ff6a2a', q, 1); }
  }
  // 제목 아래 띠: 랭킹이 있으면 바로 위 친구까지 남은 점수를 알려 준다
  get goal() { const L = ranking(0), i = NET.uid ? L.findIndex(r => r.id === NET.uid) : -1; if (!L.length) return '적의 공격을 막고, 틈을 노려 때리세요'; if (!i) return '지금 1등이에요. 자리를 지켜 내세요!'; const r = L[i < 0 ? 0 : i - 1]; return i < 0 ? `이번 주 1등은 ${r.s.toLocaleString()}점이에요` : `${fit(r.nick, 13, 90)}님까지 ${(r.s - L[i].s + 1).toLocaleString()}점 남았어요`; }
  logo(e, t) {
    const k = cl(t / .3, 0, 1), cx = W / 2 + 1, cy = 115 + e; icon('logo', cx, cy, UK, { z: 2 - bk(k), a: k }); if (k < 1) return; const sw = (t % 3.4) / .9, r = uiR('logo', UK), n = 40, m = 6, lw = UJ.logo[2] * UK, lh = UJ.logo[3] * UK, l = snap(cx - lw / 2), tp = snap(cy - lh / 2);
    if (sw < 1) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const u = i / n + j / m * .1, f = 1 - Math.abs(u - (sw * 1.3 - .1)) / .06; if (f <= 0) continue; const x0 = Math.round(r.w * i / n), x1 = Math.round(r.w * (i + 1) / n), y0 = Math.round(r.h * j / m), y1 = Math.round(r.h * (j + 1) / m), X = l + lw * x0 / r.w, Z = l + lw * x1 / r.w, Y = tp + lh * y0 / r.h, V = tp + lh * y1 / r.h; quad([X, Y, Z, Y, Z, V, X, V], { x: r.x + x0, y: r.y + y0, w: x1 - x0, h: y1 - y0 }, '#fff6d0', f * .42, 1); }
  }
  ui() {
    grad(0, 0, W, 90, '#0c0a14', .5, '#0c0a14', 0); grad(0, H - 326, W, 90, '#0d0a12', 0, '#0d0a12', .72); grad(0, H - 236, W, 236, '#0d0a12', .72, '#0d0a12', .93); const t = this.t || 0, e = (H - 640) * .4; this.logo(e, t);
    if (t > .28) { n9('scroll', 55, 154 + e, 250, 31); const s = this.goal; let z = 13; while (z > 10 && tw(s, z) > 212) z -= .5; text(s, W / 2, 175 + e, z, '#ffffff', { al: 'c', ol: '#5a2c12' }); if (!this.c) { this.c = 1; FXS.shake = 5; } [[45, 58], [284, 70], [324, 94], [58, 146], [48, 90]].forEach(([x, y], i) => { const a = Math.sin(time * 2.4 + i * 2); if (a > 0) for (const [w, h] of [[1.4, 9], [9, 1.4], [3.6, 3.6]]) rect(x - w * a / 2, y + e - h * a / 2, w * a, h * a, '#ffeeb0', a); }); }
    const me = NET.uid || (!NET.ready && SAVE.uid), y = H - 300; coins(); if (NET.uid) { const n = fit(NET.nick, 15, 104), w = tw(n, 15) + 38; n9('name', 49, 15, w, 34); face(SAVE.me.look, 12, 13, 38, 'fr'); text(n, 58, 37, 15, CREAM, { ol: INK }); }
    questTag(); this.board(12, y, W - 24); const b = y + 156, mid = 163, g = .5 + .5 * Math.sin(time * 3.2); for (let i = 1; i < 4; i++) rect(12 - i * 2, b - i * 2, W - 24 + i * 4, 56 + i * 4, me ? '#ffb02a' : '#ffe23a', .05 + .06 * g, 1);
    if (me) { button(12, b, W - 24, 56, '게임 시작', () => goto(new Fight()), { size: 28 }); icon('sword', 62, b + 28, UK * .72); icon('shield', W - 62, b + 28, UK * .72); shine(19, b + 5, W - 38, 44, t, .2); button(12, b + 64, mid, 41, '캐릭터 꾸미기', () => goto(new Dress()), { c: BLUE, size: 16.5, icon: 'gear' }); button(W - 12 - mid, b + 64, mid, 41, '랭킹 보기', () => goto(new Rank()), { c: REDB, size: 16.5, icon: 'cup' }); }
    else { kakaoBtn(12, b, W - 24, 56); shine(19, b + 5, W - 38, 44, t, .5); const q = (W - 36) / 3; button(12, b + 64, q, 41, '꾸미기', () => goto(new Dress()), { c: BLUE, size: 15.5, icon: 'gear' }); button(18 + q, b + 64, q, 41, '랭킹', () => goto(new Rank()), { c: REDB, size: 15.5, icon: 'cup' }); button(24 + q * 2, b + 64, q, 41, '그냥 해보기', () => goto(new Fight()), { c: GRAY, size: 14.5 }); }
    rect(0, H - 30, W, 30, '#17121a'); rect(0, H - 30, W, 1, '#6a4a2a'); const z = H - 10, fs = 13, c = '#c9c0b4'; icon('snd', 20, H - 15, UK, { c, a: SAVE.bv || SAVE.sv ? 1 : .4 }); text('소리 설정', 32, z, fs, c); hit(4, H - 34, 90, 34, () => { this.snd = 1; SND.fx('tap'); }); if (me) { text('로그아웃', W - 13, z, fs, c, { al: 'r' }); icon('exit', W - 24 - tw('로그아웃', fs), H - 15, UK, { c }); hit(W - 100, H - 34, 96, 34, logout); } else text('로그인하면 기록이 랭킹에 올라가요', W - 13, z, 12, c, { al: 'r' }); if (this.snd) soundPanel(this);
  }
  // 이번 주 랭킹 세 줄. 비어 있는 자리도 메달과 함께 보여 줘 도전할 마음이 들게 한다
  board(x, y, w) {
    sheet(x, y, w, 148, '이번 주 랭킹'); hit(x, y, w, 148, () => { SND.fx('tap'); goto(new Rank()); }); text('전체 보기', W - 42, y + 26.5, 13, '#ffcf7a', { al: 'r', ol: INK }); poly4([W - 37, y + 17, W - 30, y + 22, W - 30, y + 22, W - 37, y + 27], '#ffcf7a'); const L = ranking(0).slice(0, 3), msg = NET.st === 'load' ? '불러오는 중이에요' : NET.st === 'ok' ? '' : '지금은 랭킹을 불러올 수 없어요';
    for (let i = 0; i < 3; i++) { const v = y + 41 + i * 31.4, r = L[i]; if (!i) { rect(x + 8, v + 1, w - 16, 30, '#d98f24', .38); rect(x + 8, v + 1, w - 16, 1.5, '#fff0b0', .7); } if (i) line2(31, v, W - 62); if (r) { row(r, i, 24, v, W - 48, 31); continue; } icon('medal' + (i + 1), 42, v + 15.5 + (i === 1 ? 1 : 0), UK, { a: msg ? .5 : .85 }); text(msg ? (i === 1 ? msg : '') : i || L.length ? '도전자를 기다리고 있어요' : '첫 1등에 도전해 보세요!', 91, v + 21, 14, BROWN, { a: msg ? 1 : .7 }); }
  }
}
const line2 = (x, y, w) => { rect(x, y - 1, w, 1, '#a87c50', .75); rect(x, y, w, 1, '#fff2d0', .6); };
const face = (l, x, y, z, f = 'fr2') => { n9(f, x, y, z, z, z / UJ[f][3]); const r = REG['h_' + l.helm]; spr('h_' + l.helm, x + z / 2, y + z / 2, { mid: 1, k: Math.min(1.02 * z / r.w, .9 * z / r.h) / r.s }); };
const row = (r, i, x, y, w, h) => { const me = r.id === NET.uid, m = y + h / 2; if (me) rect(x - 1, y + 1, w + 2, h - 2, '#e8a83a', .32); if (i < 3) icon('medal' + (i + 1), x + 18, m + (i === 1 ? 1 : 0)); else text(i + 1, x + 18, m + 5.5, 15, BROWN, { al: 'c' }); face(r.look, x + 36, m - 12.5, 25, 'fr' + Math.min(3, i + 1)); text(fit(r.nick, 16, w - 160), x + 67, m + 6, 16, BROWN); const s = r.s.toLocaleString(); if (i) text(s, x + w - 6, m + 6, 16.5, RUST, { al: 'r' }); else text(s, x + w - 6, m + 6, 16.5, '#ffd860', { al: 'r', ol: '#7a3a0c', c2: '#f0a030' }); };
const top = (s, back = () => goto(new Title())) => { n9('head', 0, 0, W, 64); const d = hit(4, 4, 68, 56, () => { SND.fx('tap'); back(); }) ? 2 : 0; icon('back', 38, 32 + d); text(s, 75, 40, 23, '#fff0b0', GT); };
// 고르는 탭. 고른 것은 붉은 판에 금빛이 번진다
const tabBtn = (x, y, w, h, s, on, cb, size = 16.5) => { if (on) for (let i = 1; i < 4; i++) rect(x - i * 1.6, y - i * 1.6, w + i * 3.2, h + i * 3.2, '#ffb02a', .16, 1); button(x, y, w, h, s, cb, { c: on ? 'tabon' : 'tab', size }); };
class Rank {
  constructor() { this.tab = 0; this.sc = 0; } enter() { loadRank(); SND.play('menu'); } drag(d) { this.sc = cl(this.sc - d, 0, this.max || 0); } step(dt) { stepFx(dt, dt); }
  draw() { ground(1, time * 5, Math.round(SH * .56)); weather(1); }
  ui() {
    rect(0, 0, W, H, '#14100e', .45); const L = ranking(this.tab), y0 = 122, me = L.findIndex(r => r.id === NET.uid), bot = NET.uid ? 62 : 88, vh = H - y0 - bot - 36; sheet(12, y0, W - 24, vh + 28); const rh = 42; this.max = Math.max(0, L.length * rh - vh); this.sc = cl(this.sc, 0, this.max);
    if (!L.length) text(NET.st === 'load' ? '불러오는 중이에요' : NET.st === 'ok' ? '아직 기록이 없어요' : '지금은 랭킹을 불러올 수 없어요', W / 2, y0 + vh / 2, 16, BROWN, { al: 'c' });
    L.forEach((r, i) => { const y = y0 + 14 + i * rh - this.sc; if (y < y0 + 8 || y > y0 + vh - rh + 18) return; row(r, i, 28, y, W - 56, rh - 2); if (i && y > y0 + 16) line2(30, y - 1, W - 60); }); if (this.max > 0) rect(W - 27, y0 + 16 + (vh - 40) * this.sc / this.max, 3, 34, '#7e2418', .7);
    top('랭킹'); tabBtn(12, 73, (W - 32) / 2, 42, '이번 주', !this.tab, () => { this.tab = 0; this.sc = 0; }, 18); tabBtn(20 + (W - 32) / 2, 73, (W - 32) / 2, 42, '역대 최고', this.tab, () => { this.tab = 1; this.sc = 0; }, 18);
    const y = H - bot; if (NET.uid) { n9('name2', 12, y, W - 24, 50); text(me < 0 ? '아직 이번 기록이 없어요' : `내 순위 ${me + 1}등`, 32, y + 31, 17, '#ffedb0', GT); if (me >= 0) text(L[me].s.toLocaleString() + '점', W - 32, y + 31, 17, CREAM, { al: 'r', ol: INK }); } else { text('로그인하면 내 기록이 랭킹에 올라가요', W / 2, y + 8, 13, '#ffffff', { al: 'c', ...OL }); kakaoBtn(12, y + 20, W - 24, 48); }
  }
}
const PICK = { helm: 'h_', weapon: 'w_', shield: 's_' };
class Dress {
  constructor() { this.try = { ...SAVE.me.look }; this.open('helm'); } enter() { SND.play('menu'); } step(dt) { stepFx(dt, dt); this.a = (this.a || 0) + dt; }
  // 부위를 바꾸면 지금 고른 장비가 있는 쪽을 편다
  open(s) { this.s = s; this.pg = Object.keys(ITEMS[s].i).indexOf(this.try[s]) >> 3; }
  get pages() { return Math.ceil(Object.keys(ITEMS[this.s].i).length / 8); }
  swipe(d) { const n = cl(this.pg + d, 0, this.pages - 1); if (n !== this.pg) { this.pg = n; SND.fx('tap'); } }
  get ch() { return Math.min(124, 108 + (H - 640) * .1); } get Y() { return H - 164 - this.ch * 2; }
  get sw() { return Math.round(cl(360 * 66 / (this.Y - 94), 112, 146)); } // 장비가 잘 보이게 크게 비추되, 높은 투구가 윗판에 가리지 않게 한다
  draw() { const y = Math.round((this.Y - 30) * S / PX), A = this.a % 6.4, a = A % 3.2, hv = A > 3.2; ground(0, 40, y); let p; if (a > 1.6 && a < 2.2) p = ANI.guard; if (a > (hv ? 2.2 : 2.5)) p = hv ? at(ANI.heavy, (a - 2.2) / .07) : at(ANI.atk, (a - 2.5) / .08); heroAt(this.try, SW / 2, y, p); if (p) slash(p, SW / 2, y); drawParts(); }
  ui() {
    const Y = this.Y, ch = this.ch, cw = 77, ks = Object.keys(ITEMS), it = Object.entries(ITEMS[this.s].i), y0 = Y + 68, n = this.pages; n9('body', 0, Y + 54, W, H - Y - 54); n9('band', 0, Y, W, 56); ks.forEach((k, i) => tabBtn(13 + i * 67.8, Y + 11, 62.5, 37, ITEMS[k].t, k === this.s, () => this.open(k))); top('캐릭터 꾸미기'); coins();
    for (let i = 0; i < 8; i++) {
      const x = 14 + (i % 4) * (cw + 8), y = y0 + (i >> 2) * (ch + 7), e = it[this.pg * 8 + i]; if (!e) { n9('slot', x, y, cw, ch); continue; } const [id, [, p]] = e, on = this.try[this.s] === id, own = has(this.s, id), eq = SAVE.me.look[this.s] === id;
      const d = hit(x, y, cw, ch, () => { this.try[this.s] = id; SND.fx('tap'); if (has(this.s, id)) { SAVE.me.look[this.s] = id; push(); } }) ? 1.5 : 0; if (on) for (let j = 1; j < 5; j++) rect(x - j * 1.3, y - j * 1.3, cw + j * 2.6, ch + j * 2.6, '#ffb02a', .14, 1); n9(on ? 'tileon' : 'tile', x, y + d, cw, ch); rect(x + 6, y + d + ch - 26, cw - 12, 19, on ? '#dcb552' : '#d2b083');
      const u = 'u_' + this.s + '_' + id, nm = REG[u] ? u : PICK[this.s] + id, r = REG[nm], k = Math.min((cw - 15) / r.w, (ch - 40) / r.h) / r.s; spr(nm, x + cw / 2, y + d + 8 + (ch - 36) / 2, { mid: 1, k });
      const v = y + d + ch - 11.5; if (own) text(eq ? '착용 중' : '보유', x + cw / 2, v, 13, eq ? '#7a1c10' : BROWN, { al: 'c' }); else { const s = p.toLocaleString(), z = tw(s, 14); icon('coin3', x + cw / 2 - z / 2 - 3, v - 5, .4); text(s, x + cw / 2 + 7, v, 14, SAVE.me.coin >= p ? '#4e2a08' : '#8a1c14', { al: 'c' }); }
    }
    const m = y0 + ch * 2 + 17; if (n > 1) { for (let i = 0; i < n; i++) { const x = W / 2 + (i - (n - 1) / 2) * 18, q = i === this.pg ? 4.5 : 3.5; poly4([x, m - q - 1, x + q + 1, m, x, m + q + 1, x - q - 1, m], '#1c0e07'); poly4([x, m - q, x + q, m, x, m + q, x - q, m], i === this.pg ? '#ffd45a' : '#8a5a34'); } for (const d of [-1, 1]) { const x = W / 2 + d * (n * 9 + 24), ok = this.pg + d >= 0 && this.pg + d < n; poly4([x - d * 4, m - 7, x + d * 5, m, x + d * 5, m, x - d * 4, m + 7], ok ? '#ffd45a' : '#6a4428'); hit(x - 24, m - 13, 48, 26, () => this.swipe(d)); } }
    const [nm, p] = ITEMS[this.s].i[this.try[this.s]], own = has(this.s, this.try[this.s]), b = H - 61; if (own) { n9('name2', 13, b, W - 26, 47); text(nm, W / 2, b + 31, 20, '#fff0b0', { al: 'c', ...GT }); } else button(13, b, W - 26, 47, SAVE.me.coin >= p ? `${nm} 사기 (${p.toLocaleString()}코인)` : `${nm} (${(p - SAVE.me.coin).toLocaleString()}코인 부족)`, () => { if (SAVE.me.coin < p) { SND.fx('no'); return; } SAVE.me.coin -= p; SAVE.me.own.push(this.s + ':' + this.try[this.s]); SAVE.me.look[this.s] = this.try[this.s]; SND.fx('buy'); flash('#ffffff', .5); wave(SW / 2, SH * .28, 1); for (let i = 0; i < 24; i++) sparks(SW / 2, SH * .28, 1, ['#ffd23f', '#ffffff'], 120); push(); }, { size: 17, off: SAVE.me.coin < p });
  }
}
// ===== 오늘의 임무: 날마다(한국 시간) 셋이 정해지고, 이룬 임무는 코인을 받는다. 모두 같은 임무를 받는다 =====
const QUEST = { // [설명, 목표, 코인, 한 판에서 더할 값, 1이면 더하지 않고 가장 좋은 한 판을 센다]
  kill: ['적 20명 쓰러뜨리기', 20, 60, f => f.kills], perf: ['완벽 방어·반격 15번', 15, 70, f => f.perf], boss: ['보스 2번 쓰러뜨리기', 2, 90, f => Math.floor(f.kills / 5)], play: ['게임 3판 하기', 3, 40, () => 1],
  combo: ['한 판에서 50콤보', 50, 70, f => f.maxc, 1], score: ['한 판에서 3,000점', 3000, 80, f => f.score, 1], wave: ['한 판에서 2스테이지 가기', 6, 70, f => f.w, 1], coin: ['싸움에서 코인 80개 얻기', 80, 50, f => f.coin]
}, QALL = 100; // 셋을 모두 이루면 더 받는 코인
const today = () => { const k = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); let d = SAVE.day; if (!d || d.k !== k || !Array.isArray(d.q) || d.q.length !== 3 || d.q.some(q => !QUEST[q.id])) { let s = [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1; const L = Object.keys(QUEST), q = []; for (let i = 0; i < 3; i++) { s = s * 16807 % 2147483647; q.push({ id: L.splice(s % L.length, 1)[0], v: 0, got: 0 }); } d = SAVE.day = { k, q, all: 0 }; keep(); } return d; };
const qDone = q => q.v >= QUEST[q.id][1];
function dayAdd(f) { const L = []; for (const q of today().q) { const [n, t, , g, best] = QUEST[q.id], was = qDone(q), v = Math.floor(g(f)) || 0; q.v = Math.min(t, best ? Math.max(q.v, v) : q.v + v); if (!was && qDone(q)) L.push(n); } keep(); return L; }
const qReady = d => d.q.filter(q => qDone(q) && !q.got).length + (d.q.every(q => q.got) && !d.all ? 1 : 0);
const pay = n => { SAVE.me.coin += n; SND.fx('buy'); flash('#ffd23f', .3); for (let i = 0; i < 14; i++) sparks(SW / 2, SH * .4, 1, ['#ffd23f', '#ffffff'], 130); keep(); push(); };
// 첫 화면 오른쪽 위의 임무 단추. 받을 코인이 있으면 빨간 점이 뛴다
function questTag() { const d = today(), n = d.q.filter(qDone).length, r = qReady(d), w = 104, x = W - 12 - w, y = 52; const k = hit(x - 4, y - 2, w + 8, 34, () => { SND.fx('tap'); goto(new Quest()); }) ? 1 : 0; n9('tag', x, y + k, w, 29); text(`오늘의 임무 ${n}/3`, x + w / 2, y + 19 + k, 13, r ? '#ffe27a' : CREAM, { al: 'c', ol: INK }); if (r) { const z = 7 + Math.sin(time * 7); rect(x + w - 4 - z, y + 2 - z, z * 2, z * 2, INK); rect(x + w - 3 - z, y + 3 - z, z * 2 - 2, z * 2 - 2, '#d8281e'); text('!', x + w - 4, y + 6.5, 12, '#ffffff', { al: 'c' }); } }
class Quest {
  enter() { SND.play('menu'); P.length = 0; } step(dt) { stepFx(dt, dt); }
  draw() { ground(0, 40 + time * 4, Math.round(SH * .6)); drawParts(); }
  ui() {
    rect(0, 0, W, H, '#14100e', .5); const d = today(), left = 864e5 - (Date.now() + 9 * 36e5) % 864e5, h = Math.floor(left / 36e5), y0 = 112; text(`매일 밤 12시에 바뀌어요. ${h ? h + '시간' : Math.ceil(left / 6e4) + '분'} 남았어요`, W / 2, 92, 14, CREAM, { al: 'c', ol: INK });
    d.q.forEach((q, i) => { const [n, t, c] = QUEST[q.id], y = y0 + i * 98, ok = qDone(q); sheet(12, y, W - 24, 90); text(n, 32, y + 33, 18, BROWN); const bw = 176, v = q.v / t; rect(32, y + 48, bw, 16, INK); rect(34, y + 50, bw - 4, 12, '#c9a878'); rect(34, y + 50, (bw - 4) * v, 12, ok ? '#5f9a34' : '#d98f24'); rect(34, y + 50, (bw - 4) * v, 4, '#ffffff', .3); text(`${q.v.toLocaleString()} / ${t.toLocaleString()}`, 32 + bw / 2, y + 61, 12, '#ffffff', { al: 'c', ol: INK }); const x = W - 126; if (q.got) { icon('coin3', x + 28, y + 45, UK, { a: .5 }); text('받았어요', x + 40, y + 50, 14, '#8a6a48'); } else { button(x, y + 23, 96, 44, `${c}코인`, () => { q.got = 1; pay(c); }, { c: ok ? AMBER : GRAY, size: 16, off: !ok }); } });
    const y = y0 + 3 * 98 + 4, all = d.q.every(q => q.got); n9('name2', 12, y, W - 24, 72); text('셋 모두 이루면', 32, y + 31, 15, CREAM, { ol: INK }); text(`${QALL}코인을 더 받아요`, 32, y + 53, 17, '#ffd566', { ol: INK }); if (d.all) text('받았어요', W - 34, y + 42, 16, '#c9a878', { al: 'r', ol: INK }); else button(W - 126, y + 14, 96, 44, '받기', () => { d.all = 1; pay(QALL); }, { c: all ? AMBER : GRAY, size: 18, off: !all }); button(12, H - 70, W - 24, 54, '싸우러 가기', () => goto(new Fight()), { size: 23 }); top('오늘의 임무'); coins();
  }
}
function finish(f) { const m = SAVE.me, wk = weekKey(); if (m.wk !== wk) { m.wk = wk; m.wkBest = 0; } const r = { score: f.score, wave: f.w, kills: f.kills, maxc: f.maxc, perf: f.perf, coin: f.coin, nb: f.score > m.best, nw: f.score > m.wkBest }; m.best = Math.max(m.best, r.score); m.wkBest = Math.max(m.wkBest, r.score); m.wave = Math.max(m.wave, f.w); m.coin += r.coin; r.day = dayAdd(f); r.up = NET.uid ? 'wait' : 'guest'; push().then(ok => { if (NET.uid) r.up = ok ? 'ok' : 'fail'; }); goto(new Result(r, f)); }
class Result {
  constructor(r, f) { this.r = r; this.f = f; this.t = 0; } enter() { SND.play('menu'); P.length = F.length = 0; FXS.slow = FXS.stop = 0; if (this.r.nb && this.r.score) SND.fx('best', .3); } step(dt) { this.t += dt; stepFx(dt, dt); }
  draw() { ground(this.f.st, this.f.cam, Math.round(SH * .4)); heroAt(SAVE.me.look, SW / 2, Math.round(SH * .29)); weather(this.f.st); }
  ui() {
    rect(0, 0, W, H, '#0c0908', .35); const r = this.r, y = H * .33; text(r.nb && r.score ? '최고 기록!' : r.nw && r.score ? '이번 주 새 기록!' : '수고했어요', W / 2, H * .1 + 14, 38, '#fff0a8', { al: 'c', ol: INK, olw: 4, c2: '#f0a030' }); sheet(16, y - 8, W - 32, 236); text('점수', W / 2, y + 30, 15, BROWN, { al: 'c' }); text(Math.round(r.score * eo(cl(this.t / .8, 0, 1))).toLocaleString(), W / 2, y + 78, 48, '#ffd860', { al: 'c', ol: '#6a2a08', olw: 3, c2: '#f0982a' }); [['쓰러뜨린 적', r.kills + '명'], ['완벽 방어·반격', r.perf + '번'], ['최대 콤보', r.maxc + '번'], ['얻은 코인', '+' + r.coin.toLocaleString()]].forEach(([a, b], i) => { const x = 46 + (i % 2) * (W / 2 - 30), z = y + 108 + (i / 2 | 0) * 44; text(a, x, z, 12.5, BROWN); text(b, x, z + 20, 18, BROWN); }); const rk = ranking(0).findIndex(q => q.id === NET.uid); text(r.up === 'guest' ? '로그인하면 이 기록이 랭킹에 올라가요' : r.up === 'wait' ? '랭킹에 올리는 중이에요' : r.up === 'ok' ? `이번 주 ${rk + 1}등이에요` : '저장하지 못했어요. 다음에 접속하면 다시 올려요', W / 2, y + 202, 13.5, RUST, { al: 'c' });
    if (r.day.length && this.t > .5) { const s = r.day.length > 1 ? `오늘의 임무 ${r.day.length}개 달성!` : `임무 달성: ${r.day[0]}`, w = tw(s, 14) + 40, k = bk(cl((this.t - .5) / .3, 0, 1)); n9('tag', W / 2 - w / 2, y - 44, w, 30); text(s, W / 2, y - 24, 14 * Math.max(.3, k), '#ffe27a', { al: 'c', ol: INK }); }
    const b = y + 238, m = (W - 50) / 2; if (r.up === 'guest') { kakaoBtn(20, b, W - 40, 50); button(20, b + 60, m, 46, '다시 하기', () => goto(new Fight())); button(30 + m, b + 60, m, 46, '처음으로', () => goto(new Title()), { c: REDB, size: 18 }); } else { button(20, b, W - 40, 52, '다시 하기', () => goto(new Fight()), { size: 24 }); button(20, b + 62, m, 46, '단톡방에 자랑', () => share(`[막고 때려!] ${NET.nick}님이 ${r.score.toLocaleString()}점을 기록했어요. 이길 수 있어요?`), { c: BLUE, size: 16 }); button(30 + m, b + 62, m, 46, '처음으로', () => goto(new Title()), { c: REDB, size: 17 }); }
  }
}
const drawToast = dt => { if (!msg) return; msg.t += dt; if (msg.t > 2.6) { msg = null; return; } const w = Math.min(W - 16, tw(msg.s, 14) + 44), k = eo(cl(msg.t / .2, 0, 1)); n9('tag', W / 2 - w / 2, H * .47 + 12 * (1 - k), w, 40, UK, { a: k }); text(fit(msg.s, 14, W - 56), W / 2, H * .47 + 25 + 12 * (1 - k), 14, CREAM, { al: 'c', a: k, ol: INK }); };
