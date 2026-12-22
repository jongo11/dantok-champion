// ===== 도트 그림: 부품을 코드로 찍고, 관절로 이어 움직인다 =====
const OUT = [27, 20, 34];
const mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const ramp = h => { const c = rgb(h).map(v => v * 255); return [mx(c, [255, 250, 225], .5), mx(c, [255, 240, 200], .16), c, mx(c, [38, 22, 70], .34), mx(c, [24, 14, 48], .58)]; };
class Art {
  constructor(w, h, k = 1) { k *= 2; this.k = k; // 한 칸을 두 배 촘촘하게 찍는다
    this.w = Math.ceil(w * k); this.h = Math.ceil(h * k); this.d = new Uint8ClampedArray(this.w * this.h * 4); }
  put(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d.set([c[0], c[1], c[2], 255], (y * this.w + x) * 4); }
  fill(x0, y0, x1, y1, f, hex, o = {}) { const k = this.k, R = ramp(hex); for (let y = Math.floor(y0 * k); y <= y1 * k; y++) for (let x = Math.floor(x0 * k); x <= x1 * k; x++) { const n = f((x + .5) / k, (y + .5) / k); if (!n) continue; const l = o.flat ? .5 : n[0] * -.55 + n[1] * -.75; this.put(x, y, R[o.t ?? (l > .62 ? 0 : l > .22 ? 1 : l > -.28 ? 2 : l > -.72 ? 3 : 4)]); } return this; }
  ell(cx, cy, rx, ry, c, o) { return this.fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry; return a * a + b * b <= 1 ? [a, b] : 0; }, c, o); }
  poly(p, c, o) { const X = p.map(v => v[0]), Y = p.map(v => v[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); return this.fill(x0, y0, x1, y1, (x, y) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [e, d] = p[j]; if ((b > y) !== (d > y) && x < (e - a) * (y - b) / (d - b) + a) q = !q; } return q ? [((x - x0) / (x1 - x0 || 1) - .5) * 1.5, ((y - y0) / (y1 - y0 || 1) - .5) * 1.5] : 0; }, c, o); }
  box(x, y, w, h, c, o) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o); }
  ln(x0, y0, x1, y1, r, c, o) { const L = Math.hypot(x1 - x0, y1 - y0) || 1; return this.fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => { const t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / L / L)), a = (x - x0 - (x1 - x0) * t) / r, b = (y - y0 - (y1 - y0) * t) / r; return a * a + b * b <= 1 ? [a, b] : 0; }, c, o); }
  done(name, px, py, line = OUT) { // 바깥 테두리를 한 칸 두른다
    const T = 2, w = this.w + T * 2, h = this.h + T * 2, o = new Uint8ClampedArray(w * h * 4), on = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, X = x - T, Y = y - T; if (on(X, Y)) o.set(this.d.subarray((Y * this.w + X) * 4, (Y * this.w + X) * 4 + 4), i); else if (line && (on(X - 1, Y) || on(X + 1, Y) || on(X, Y - 1) || on(X, Y + 1) || on(X - 2, Y) || on(X + 2, Y) || on(X, Y - 2) || on(X, Y + 2) || on(X - 1, Y - 1) || on(X + 1, Y - 1) || on(X - 1, Y + 1) || on(X + 1, Y + 1))) o.set([...line, 255], i); }
    // 윤곽 안쪽에 빛과 그늘을 넣어 입체감을 준다
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (on(x, y)) { const m = !on(x, y + 2) || !on(x + 2, y) ? .68 : !on(x, y + 5) || !on(x + 4, y) ? .84 : !on(x, y - 2) || !on(x - 1, y - 1) ? 1.22 : 1, i = ((y + T) * w + x + T) * 4; if (m !== 1) for (let j = 0; j < 3; j++) o[i + j] = o[i + j] * m + (m > 1 ? 8 : 0); }
    addImg(name, w, h, o, px * this.k + T, py * this.k + T, .5);
  }
}
const mkArt = (name, w, h, px, py, f, k = 1) => { const a = new Art(w, h, k); f(a); a.done(name, px, py); };
const BLK = '#1a1626';
// --- 투구: 오른쪽을 본다. 기준점은 목(15, 27) ---
const eyes = (a, y, c = '#ffe9a0', x = 17) => { a.box(x - 3, y - 1.6, 12, 4, BLK, { flat: 1, t: 4 }); a.box(x + 1, y - .6, 2, 2, c, { t: 1 }); a.box(x + 5.4, y - .6, 2, 2, c, { t: 1 }); };
const shell = (a, c, c2 = c) => { a.ell(15, 15, 11, 11.5, c); a.poly([[5, 14], [26, 14], [25, 25], [20, 27], [8, 27], [4.6, 22]], c2); };
const HELM = {
  iron: a => { shell(a, '#8e9bb0'); a.box(4.5, 14, 22, 2.4, '#66728a'); eyes(a, 18.4); a.box(18.6, 21.4, 1.2, 4, BLK); a.box(21.4, 21.4, 1.2, 4, BLK); a.box(14, 3.6, 2.4, 11, '#b9c4d4'); },
  pot: a => { a.poly([[4, 8], [26, 8], [25, 22], [21, 25], [8, 25], [5, 22]], '#6d7480'); a.box(3, 6.4, 24, 3, '#9aa2ae'); a.box(-1, 11, 6, 2.6, '#3c3f4a'); a.box(12, 3, 6, 3, '#c0453a'); eyes(a, 17.6, '#ffffff'); a.box(8, 11, 2, 7, '#a9b1bd', { t: 0 }); },
  viking: a => { a.poly([[4, 16], [-1, 11], [-1, 2], [3, 8], [8, 11]], '#efe2c4').poly([[24, 11], [28, 8], [31.5, 1], [31, 11], [26, 16]], '#efe2c4'); shell(a, '#a47a45', '#7b5836'); a.box(4, 13, 23, 3, '#d9b45c'); a.box(13.6, 3.6, 3, 10, '#d9b45c'); eyes(a, 18.6); a.poly([[8, 22], [26, 22], [23, 29], [17, 30], [10, 28]], '#c8622c'); },
  plume: a => { a.poly([[16, 4], [8, -1], [0, 2], [-3, 11], [0, 19], [4, 12], [9, 8]], '#d8343c'); shell(a, '#b7c1d2'); a.poly([[13, 13], [28, 16], [26, 22], [20, 26], [12, 24]], '#d4dcea'); eyes(a, 17.4, '#ff8a70', 18); for (const y of [21, 23.4]) a.box(18, y, 5, 1, BLK); a.box(4, 12.4, 18, 1.6, '#d9b45c'); },
  samurai: a => { a.poly([[2, 14], [28, 14], [31, 19], [26, 19], [24, 26], [6, 27], [-1, 24]], '#7e2530'); a.ell(15, 13, 11, 9, '#33364a'); for (const x of [10, 15, 20]) a.box(x, 5, 1, 9, '#5d6280', { t: 1 }); a.poly([[12, 8], [4, -2], [8, -1], [15, 6], [23, -2], [27, -2], [19, 9]], '#f2c14e'); a.box(3, 13, 25, 2.2, '#d9a441'); eyes(a, 18.4, '#ff5c4a'); a.poly([[14, 21], [27, 21], [25, 27], [16, 27]], '#a8323c'); a.box(17, 23, 7, 1, '#f3e6d0', { t: 0 }); },
  skull: a => { a.ell(15, 13, 11.5, 11, '#e8dfca'); a.poly([[9, 18], [25, 18], [24, 27], [11, 27]], '#d8ccb2'); a.ell(16, 15.4, 3.4, 3.6, BLK, { t: 4 }).ell(24, 15.4, 2.6, 3.4, BLK, { t: 4 }); a.box(15.4, 14.6, 2, 2, '#ff4a4a', { t: 1 }).box(23.4, 14.6, 2, 2, '#ff4a4a', { t: 1 }); a.poly([[20, 19], [21.6, 19], [21, 21.4]], BLK); for (const x of [13, 16, 19, 22]) a.box(x, 23, 1, 4, BLK, { t: 4 }); a.ln(7, 8, 11, 12, .7, '#a59a80', { flat: 1, t: 3 }); },
  king: a => { shell(a, '#e2a92f'); a.poly([[4, 13], [3, 1], [9, 7], [15, -2], [21, 7], [27, 1], [26, 13]], '#f7cf55'); a.box(4, 11, 22.4, 3, '#c0392f'); for (const x of [8, 15, 22]) a.ell(x, 12.5, 1.4, 1.4, '#7fe3ff', { t: 0 }); eyes(a, 18.4, '#ffffff'); a.box(19, 21.4, 1.2, 4, BLK).box(22, 21.4, 1.2, 4, BLK); },
  dragon: a => { a.poly([[8, 10], [-4, 4], [2, 10], [-5, 13], [4, 17]], '#5b2a7a').poly([[14, 6], [8, -5], [20, 3], [24, 8]], '#7a3aa8'); shell(a, '#3a2f55', '#2f2646'); a.poly([[14, 13], [31, 17], [29, 21], [22, 24], [13, 23]], '#4d3d72'); eyes(a, 16.6, '#7dffb0', 17); for (const x of [19, 22.4, 25.8]) a.poly([[x, 22], [x + 2.4, 22], [x + 1.2, 25.4]], '#efe6d0'); a.box(4, 11.6, 10, 1.4, '#8a5cc8'); }
};
for (const k in HELM) { const a = new Art(40, 38); const sh = a.fill.bind(a); a.fill = (x0, y0, x1, y1, f, c, o) => sh(x0 + 6, y0 + 7, x1 + 6, y1 + 7, (x, y) => f(x - 6, y - 7), c, o); HELM[k](a); a.done('h_' + k, 21, 33); }
// --- 몸통, 다리, 팔, 망토 ---
const BODY = { leather: ['#8a5a35', '#d9b45c'], steel: ['#7f8ca3', '#c9d2e0'], blue: ['#2f5fae', '#f2d06b'], crimson: ['#a52a34', '#f2d06b'], shadow: ['#33304a', '#8a5cc8'], gold: ['#d99a2a', '#fff0b8'] };
const mkBody = (n, c, t, k = 1) => { mkArt('b_' + n, 20, 17, 10, 16, a => { a.poly([[3, 2], [17, 2], [19, 8], [16, 16], [4, 16], [1, 8]], c); a.box(3, 11, 14, 2.4, '#3c2a26'); a.box(11, 10.6, 3.4, 3.2, t, { t: 1 }); a.poly([[8, 2], [16, 2], [12, 7]], t); a.ell(4.4, 4.6, 3.6, 3.4, t); }, k); mkArt('l_' + n, 9, 10, 4, 1, a => { a.box(1.6, 0, 5, 6, mixHex(c, '#241c30', .35)); a.poly([[1, 5], [7, 5], [8.6, 9.6], [1, 9.6]], mixHex(c, '#120e1c', .55)); }, k); mkArt('a_' + n, 7, 12, 3.5, 1.5, a => { a.ell(3.5, 3, 3.2, 3, t); a.ln(3.5, 4, 3.5, 8, 2, c); a.ell(3.5, 9.4, 2.4, 2.2, mixHex(t, '#3c2a26', .5)); }, k); };
const mixHex = (a, b, k) => '#' + mx(rgb(a), rgb(b), k).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
for (const k in BODY) mkBody(k, ...BODY[k]);
const CAPE = { red: '#c22f3a', navy: '#2c4b8e', green: '#3f7d46', royal: '#6a3aa0', night: '#25222f', white: '#e6e2d6' };
for (const k in CAPE) mkArt('c_' + k, 18, 24, 15, 2, a => { a.poly([[10, 0], [17, 1], [15, 12], [12, 22], [8, 19], [5, 23], [1, 19], [4, 9]], CAPE[k]); a.ln(9, 5, 6, 18, .6, CAPE[k], { flat: 1, t: 3 }).ln(13, 5, 11, 18, .6, CAPE[k], { flat: 1, t: 3 }); });
// --- 무기: 위로 세워 그린다. 기준점은 손잡이 ---
const WPN = {
  sword: [9, 34, 4.5, 28, a => { a.poly([[2.4, 22], [2.4, 4], [4.5, 0], [6.6, 4], [6.6, 22]], '#cdd6e4'); a.box(4, 4, 1, 17, '#8e9bb0', { flat: 1, t: 2 }); a.box(0, 22, 9, 2.6, '#d9a441'); a.box(3.4, 24, 2.4, 7, '#6b4030'); a.ell(4.5, 32, 1.8, 1.8, '#d9a441'); }],
  hammer: [20, 36, 10, 29, a => { a.box(9, 9, 2.4, 26, '#8a5a35'); a.box(1, 1, 18, 11, '#6f7a8e'); a.box(0, 0, 4, 13, '#a4afc0').box(16, 0, 4, 13, '#a4afc0'); a.box(8, 3, 4, 7, '#d9a441'); }],
  axe: [18, 35, 6, 28, a => { a.box(5, 1, 2.4, 33, '#7b5233'); a.poly([[7, 3], [14, 0], [17, 8], [14, 17], [7, 13]], '#aab6c8'); a.poly([[14, 0], [17.6, 8], [14, 17], [13, 8]], '#e8eef6'); a.poly([[5, 5], [0, 3], [0, 12], [5, 11]], '#7e8aa0'); }],
  katana: [10, 38, 3.4, 32, a => { a.poly([[2, 26], [2.4, 10], [5, 1], [8, 0], [6, 10], [5, 26]], '#dfe6f0'); a.poly([[2, 26], [2.4, 10], [4, 4], [3.8, 26]], '#8f9cb4', { flat: 1, t: 2 }); a.box(0, 26, 7, 2, '#33304a'); a.box(2, 28, 2.8, 9, '#a8323c'); }],
  bat: [9, 34, 4.5, 28, a => { a.poly([[1, 4], [3, 0], [6, 0], [8, 4], [6.4, 20], [2.8, 20]], '#b07a45'); for (const [x, y] of [[0, 5], [8, 4], [0, 11], [8, 10]]) a.box(x, y, 1.6, 1.6, '#dfe6f0', { t: 0 }); a.box(3.2, 20, 2.8, 12, '#6b4030'); a.box(2.6, 31, 4, 2, '#4a2c22'); }],
  flame: [13, 38, 6.5, 32, a => { a.poly([[2, 26], [1, 14], [4, 8], [3, 3], [7, 0], [8, 6], [11, 10], [10, 18], [11, 26]], '#e2481f'); a.poly([[4.6, 26], [4, 16], [6.4, 6], [8, 14], [8, 26]], '#ffc247', { t: 1 }); a.box(1, 26, 11, 2.4, '#33304a'); a.box(5.2, 28, 2.6, 8, '#7a2a2a'); }],
  beam: [7, 36, 3.5, 31, a => { a.box(1.4, 1, 4.2, 25, '#4fe0ff', { flat: 1, t: 1 }); a.box(2.6, 2, 1.8, 24, '#ffffff', { t: 0 }); a.box(.6, 26, 5.8, 2, '#59607a'); a.box(1.8, 28, 3.4, 7, '#8e9bb0'); }]
};
for (const k in WPN) { const [w, h, px, py, f] = WPN[k]; mkArt('w_' + k, w, h, px, py, f); }
const SHD = {
  wood: a => { a.ell(8, 10, 8, 9.6, '#9a6a3c'); a.ell(8, 10, 6, 7.4, '#b9834c'); a.ell(8, 10, 2.4, 2.8, '#aab6c8'); a.box(7.6, 3, .8, 14, '#7b5233', { flat: 1, t: 3 }); },
  steel: a => { a.poly([[0, 2], [8, 0], [16, 2], [15, 13], [8, 20], [1, 13]], '#8e9bb0'); a.poly([[3, 4], [8, 3], [13, 4], [12, 12], [8, 16.4], [4, 12]], '#3f6cb8'); a.box(7, 4, 2, 11, '#e8eef6', { t: 1 }).box(4.4, 7.4, 7.4, 2, '#e8eef6', { t: 1 }); },
  spike: a => { a.ell(8, 10, 7, 8.6, '#4a4660'); a.ell(8, 10, 4, 5, '#7a3aa8'); for (let i = 0; i < 8; i++) { const z = i * .785; a.ln(8 + Math.cos(z) * 5, 10 + Math.sin(z) * 6.4, 8 + Math.cos(z) * 7.8, 10 + Math.sin(z) * 9.6, .8, '#dfe6f0'); } },
  lion: a => { a.poly([[0, 1], [16, 1], [16, 12], [8, 20], [0, 12]], '#c22f3a'); a.ell(8, 9, 5, 5.4, '#f2b63c'); a.ell(8, 9.6, 3, 3.4, '#ffdc84'); a.box(5.8, 8, 1.4, 1.4, BLK).box(9, 8, 1.4, 1.4, BLK); a.box(6.6, 11.4, 3, 1, BLK); },
  gold: a => { a.poly([[0, 3], [8, 0], [16, 3], [14, 14], [8, 20], [2, 14]], '#d99a2a'); a.poly([[3, 5], [8, 3], [13, 5], [11.4, 13], [8, 16.6], [4.6, 13]], '#ffe08a'); a.ell(8, 9, 2.4, 2.8, '#d8343c'); }
};
for (const k in SHD) mkArt('s_' + k, 16, 20, 8, 10, SHD[k]);
// --- 적: 그림은 tools/5-draw-foes.py가 그린 art/foes.webp에서 온다. top=머리 끝 높이 ---
const FOE = {
  goblin: { n: '고블린', k: 1, c: ['#4f8f3a', '#7a4a2c'], hp: 46, top: 46 },
  skel: { n: '해골 병사', k: 1, c: ['#cfc4a8', '#7a2a2a'], hp: 52, top: 51 },
  orc: { n: '오크 전사', k: 1.22, c: ['#5a6b4a', '#4a3a34'], hp: 88, top: 50 },
  imp: { n: '그림자 암살자', k: .96, c: ['#3a3452', '#a8323c'], hp: 50, top: 45 },
  dark: { n: '타락한 기사', k: 1.14, c: ['#3b4052', '#8d2430'], hp: 92, top: 51 },
  ogre: { n: '오우거 대왕', k: 1.72, c: ['#8a6a9a', '#5a3a2c'], hp: 210, boss: 1, top: 52 },
  demon: { n: '마왕의 검', k: 1.6, c: ['#2a2030', '#c23a1f'], hp: 230, boss: 1, top: 52 }
};
// --- 작은 조각 ---
{ const im = (n, w, h, f) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x + .5 - w / 2, y + .5 - h / 2); if (v) d.set([255, 255, 255, v * 255], (y * w + x) * 4); } addImg(n, w, h, d); };
  im('glow', 64, 64, (x, y) => Math.max(0, Math.floor((1 - Math.hypot(x, y) / 32) ** 2 * 10) / 10)); im('ring', 64, 64, (x, y) => { const r = Math.hypot(x, y); return r < 31 && r > 27 ? 1 : 0; }); im('sh', 40, 12, (x, y) => (x / 20) ** 2 + (y / 6) ** 2 < 1 ? 1 : 0); im('spark', 13, 13, (x, y) => Math.abs(x * y) < 1.6 && Math.abs(x) + Math.abs(y) < 7 ? 1 : 0); im('puff', 10, 10, (x, y) => Math.hypot(x, y) < 4.8 ? 1 : 0);
  mkArt('heart', 11, 10, 5.5, 5, a => { a.ell(3.2, 3.2, 3.1, 3.1, '#e8384a').ell(7.8, 3.2, 3.1, 3.1, '#e8384a').poly([[.4, 4.4], [10.6, 4.4], [5.5, 10]], '#d42a40'); a.box(2, 1.8, 2, 1.6, '#ffffff', { t: 0 }); }); mkArt('coin', 9, 9, 4.5, 4.5, a => { a.ell(4.5, 4.5, 4.4, 4.4, '#f2b63c'); a.box(3.8, 2.4, 1.6, 4.4, '#a86a18'); });
  mkArt('ishield', 16, 20, 8, 10, SHD.steel); mkArt('isword', 9, 34, 4.5, 17, WPN.sword[4]); mkArt('chain', 9, 11, 4.5, 5.5, a => { a.ell(4.5, 4, 3.4, 3.8, '#aab6c8'); a.ell(4.5, 4.2, 1.6, 2, BLK, { t: 4 }); a.box(.6, 4.4, 8, 6, '#f2b63c'); }); }

// --- 관절 인형: 부품 이름과 자세를 받아 그린다. 각도는 도(0=앞, -90=위) ---
const RAD = Math.PI / 180;
function rig(id, k, x, y, dir, o) {
  const c = { c: o.fc || '#ffffff', f: o.f || 0, a: o.a ?? 1 }, ln = (o.lean || 0) * RAD, sx = o.sx ?? 1, sy = o.sy ?? 1, cs = Math.cos(ln), sn = Math.sin(ln), hop = o.hop || 0;
  const at = (u, v) => { u *= k * sx; v *= k * sy; return [x + dir * (u * cs - v * sn), y - hop + u * sn + v * cs]; };
  const dr = (n, u, v, r = 0) => { const [X, Y] = at(u, v); spr('e_' + n + id, X, Y, { ...c, flip: dir < 0, rot: dir * (r * RAD + ln), sx, sy }); };
  const lg = o.leg || 0, ar = o.arm * RAD, hx = Math.cos(ar) * 8, hy = -19 + Math.sin(ar) * 8, tu = id === 'imp' ? 1 : -2, tv = id === 'imp' ? -21.5 + (o.hy || 0) : -20;
  dr('t_', tu, tv, (o.cape || 0) + (id === 'imp' ? o.head || 0 : 0)); dr('l_', 2, -10, -lg); dr('a_', 6, -18.5, Math.atan2(hy + 18.5, hx - 5) / RAD - 90); dr('m_', -2.4, -10, lg); dr('b_', 0, -8); dr('h_', 1 + (o.hx || 0), -21.5 + (o.hy || 0), o.head || 0);
  dr('w_', hx, hy, o.wa + 90); dr('a_', -1, -20, o.arm - 90); return at(hx, hy);
}
