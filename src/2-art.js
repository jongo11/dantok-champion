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
  skull: a => { a.ell(15, 13, 11.5, 11, '#e8dfca'); a.poly([[9, 18], [25, 18], [24, 27], [11, 27]], '#d8ccb2'); a.ell(16, 15.4, 3.4, 3.6, BLK, { t: 4 }).ell(24, 15.4, 2.6, 3.4, BLK, { t: 4 }); a.box(15.4, 14.6, 2, 2, '#ff4a4a', { t: 1 }).box(23.4, 14.6, 2, 2, '#ff4a4a', { t: 1 }); a.poly([[20, 19], [21.6, 19], [21, 21.4]], BLK); for (const x of [13, 16, 19, 22]) a.box(x, 23, 1, 4, BLK, { t: 4 }); a.ln(7, 8, 11, 12, .7, '#a59a80', { flat: 1, t: 3 }); },
};
// --- 몸통, 다리, 팔, 망토 ---
const mkBody = (n, c, t, k = 1) => { mkArt('b_' + n, 20, 17, 10, 16, a => { a.poly([[3, 2], [17, 2], [19, 8], [16, 16], [4, 16], [1, 8]], c); a.box(3, 11, 14, 2.4, '#3c2a26'); a.box(11, 10.6, 3.4, 3.2, t, { t: 1 }); a.poly([[8, 2], [16, 2], [12, 7]], t); a.ell(4.4, 4.6, 3.6, 3.4, t); }, k); mkArt('l_' + n, 9, 10, 4, 1, a => { a.box(1.6, 0, 5, 6, mixHex(c, '#241c30', .35)); a.poly([[1, 5], [7, 5], [8.6, 9.6], [1, 9.6]], mixHex(c, '#120e1c', .55)); }, k); mkArt('a_' + n, 7, 12, 3.5, 1.5, a => { a.ell(3.5, 3, 3.2, 3, t); a.ln(3.5, 4, 3.5, 8, 2, c); a.ell(3.5, 9.4, 2.4, 2.2, mixHex(t, '#3c2a26', .5)); }, k); };
const mixHex = (a, b, k) => '#' + mx(rgb(a), rgb(b), k).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
// --- 무기: 위로 세워 그린다. 기준점은 손잡이 ---
const WPN = {
  sword: [9, 34, 4.5, 28, a => { a.poly([[2.4, 22], [2.4, 4], [4.5, 0], [6.6, 4], [6.6, 22]], '#cdd6e4'); a.box(4, 4, 1, 17, '#8e9bb0', { flat: 1, t: 2 }); a.box(0, 22, 9, 2.6, '#d9a441'); a.box(3.4, 24, 2.4, 7, '#6b4030'); a.ell(4.5, 32, 1.8, 1.8, '#d9a441'); }],
};
const SHD = {
  steel: a => { a.poly([[0, 2], [8, 0], [16, 2], [15, 13], [8, 20], [1, 13]], '#8e9bb0'); a.poly([[3, 4], [8, 3], [13, 4], [12, 12], [8, 16.4], [4, 12]], '#3f6cb8'); a.box(7, 4, 2, 11, '#e8eef6', { t: 1 }).box(4.4, 7.4, 7.4, 2, '#e8eef6', { t: 1 }); },
};
// --- 적: 머리(목 기준 15,27)와 몸 ---
const FOE = {
  goblin: { n: '고블린', k: 1, c: ['#4f8f3a', '#7a4a2c'], w: 'club', hp: 46, head: a => { a.poly([[7, 14], [-3, 8], [2, 18], [8, 20]], '#5fa544').poly([[22, 13], [31, 6], [28, 17], [23, 19]], '#5fa544'); a.ell(15, 16, 10.5, 10, '#62ad46'); a.poly([[13, 12], [19, 15], [19, 17], [13, 15]], '#33612a').poly([[27, 12], [21, 15], [21, 17], [27, 15]], '#33612a'); a.box(14.6, 15, 3, 2.6, '#ffd84a', { t: 1 }).box(22, 15, 3, 2.6, '#ffd84a', { t: 1 }).box(16, 15.6, 1.4, 2, BLK).box(23, 15.6, 1.4, 2, BLK); a.poly([[18.6, 17], [23, 20.4], [19, 21]], '#4c8a36'); a.box(14, 22, 9, 2.4, '#5c1f22'); a.box(15, 21.4, 1.4, 1.8, '#f3e6d0', { t: 0 }).box(20.4, 21.4, 1.4, 1.8, '#f3e6d0', { t: 0 }); } },
  skel: { n: '해골 병사', k: 1, c: ['#cfc4a8', '#7a2a2a'], w: 'bone', hp: 52, head: a => { HELM.skull(a); a.poly([[3, 12], [4, 4], [13, -1], [24, 2], [27, 10], [15, 8]], '#6a5a48'); a.box(3, 9.6, 24, 2, '#a4783c'); } },
  orc: { n: '오크 전사', k: 1.22, c: ['#5a6b4a', '#4a3a34'], w: 'maul', hp: 88, head: a => { a.poly([[12, 6], [10, -3], [15, -5], [18, 5]], '#2a2230'); a.ell(15, 15, 10.6, 10.4, '#6f8a5c'); a.poly([[11, 18], [27, 18], [26, 26], [13, 27]], '#7d9a68'); a.poly([[12, 11], [26, 11], [26, 14], [12, 14]], '#4b603e'); a.box(15, 14, 2.6, 2, '#ff6a4a', { t: 1 }).box(22, 14, 2.6, 2, '#ff6a4a', { t: 1 }); a.poly([[14, 23], [16.4, 23], [14.6, 17]], '#f3e6d0').poly([[24, 23], [26.4, 23], [26, 17]], '#f3e6d0'); a.box(15, 22.4, 9, 1.2, '#2a1a20'); } },
  imp: { n: '그림자 암살자', k: .96, c: ['#3a3452', '#a8323c'], w: 'dagger', hp: 50, head: a => { a.poly([[4, 22], [-6, 16], [-3, 25], [-7, 28], [6, 27]], '#a8323c'); a.ell(15, 15, 11, 11, '#3f3860'); a.poly([[5, 9], [15, 0], [26, 9], [24, 12], [6, 12]], '#544a80'); a.box(12, 13, 15, 5.4, '#c99a78'); a.poly([[13, 13], [19, 15.4], [14, 17.6]], '#ffffff', { t: 0 }).poly([[27, 13], [21, 15.4], [26, 17.6]], '#ffffff', { t: 0 }); a.box(16.4, 14.6, 1.6, 1.8, '#e02a3a').box(22.4, 14.6, 1.6, 1.8, '#e02a3a'); } },
  dark: { n: '타락한 기사', k: 1.14, c: ['#3b4052', '#8d2430'], w: 'great', hp: 92, head: a => { a.poly([[6, 10], [0, -1], [10, 5]], '#8d2430').poly([[22, 5], [30, -2], [26, 11]], '#8d2430'); shell(a, '#4b5268', '#3a4054'); a.poly([[13, 14], [28, 16], [26, 24], [18, 27], [12, 24]], '#5d6680'); eyes(a, 18, '#ff3b3b', 17); a.box(14, 3.6, 2, 10, '#8d2430'); } },
  ogre: { n: '오우거 대왕', k: 1.72, c: ['#8a6a9a', '#5a3a2c'], w: 'maul', hp: 210, boss: 1, head: a => { a.poly([[6, 9], [-1, 2], [1, 13], [6, 16]], '#e6d6b4').poly([[22, 6], [28, -2], [29, 8], [26, 13]], '#e6d6b4'); a.ell(15, 15, 11, 11, '#9a78ac'); a.poly([[4, 7], [7, 0], [12, 4], [16, -2], [20, 4], [26, 1], [26, 8]], '#e2a92f'); a.poly([[12, 11], [27, 11], [26, 14.4], [12, 13]], '#5d4470'); a.box(15, 14, 3, 2.4, '#ffe14a', { t: 1 }).box(22, 14, 3, 2.4, '#ffe14a', { t: 1 }); a.poly([[12, 19], [27, 19], [25, 26], [14, 26]], '#4a1a26'); for (const x of [13, 17, 21, 24]) a.poly([[x, 19], [x + 2.6, 19], [x + 1.3, 22.4]], '#f3e6d0'); a.poly([[15, 26], [18, 26], [16.6, 21.6]], '#f3e6d0'); } },
  demon: { n: '마왕의 검', k: 1.6, c: ['#2a2030', '#c23a1f'], w: 'hell', hp: 230, boss: 1, head: a => { a.poly([[7, 10], [-4, 4], [-5, -6], [2, 1], [11, 5]], '#c23a1f').poly([[21, 5], [29, 0], [34, -7], [34, 4], [25, 11]], '#c23a1f'); shell(a, '#3a2c40', '#2c2232'); a.poly([[12, 13], [29, 15], [27, 24], [19, 28], [12, 25]], '#4c3850'); a.poly([[13, 15], [20, 18], [13, 19]], '#ffb03a', { t: 1 }).poly([[29, 15], [23, 18], [28, 19]], '#ffb03a', { t: 1 }); for (const x of [15, 18, 21, 24]) a.box(x, 22, 1.2, 3.6, '#ff6a2a', { t: 1 }); } }
};
const FW = { club: [11, 28, 5.5, 23, a => { a.poly([[1, 4], [4, 0], [8, 0], [10.4, 5], [7.6, 18], [3.6, 18]], '#8a5f38'); a.box(4, 17, 3, 10, '#6b4030'); for (const [x, y] of [[0, 6], [9, 7], [5, 3]]) a.box(x, y, 2, 2, '#cfc4a8', { t: 1 }); }], bone: [9, 31, 4.5, 26, a => { a.poly([[2, 20], [2.4, 4], [4.5, 0], [7, 4], [6, 9], [7, 20]], '#a89b86'); a.box(4, 4, 1, 15, '#6f6452', { flat: 1, t: 2 }); a.box(0, 20, 9, 2.4, '#6a4a34'); a.box(3.4, 22, 2.4, 8, '#4a3428'); }], maul: [17, 33, 8.5, 27, a => { a.box(7.4, 8, 2.6, 25, '#5d4030'); a.poly([[1, 1], [16, 1], [17, 11], [0, 11]], '#565c6c'); a.box(0, 3, 17, 1.6, '#8a91a4').box(0, 8, 17, 1.6, '#8a91a4'); }], dagger: [8, 23, 4, 18, a => { a.poly([[2, 13], [2, 4], [6, 0], [6, 13]], '#c4b8e0'); a.box(0, 13, 8, 2, '#a8323c'); a.box(2.8, 15, 2.4, 7, '#33304a'); }], great: [11, 42, 5.5, 34, a => { a.poly([[2, 28], [1.6, 4], [5.5, 0], [9.4, 4], [9, 28]], '#59617a'); a.box(5, 4, 1.4, 22, '#c23a3a', { t: 1 }); a.poly([[-1, 28], [12, 28], [10, 31], [1, 31]], '#8d2430'); a.box(4.2, 31, 2.8, 9, '#2a2230'); }], hell: [13, 38, 6.5, 31, a => { a.poly([[3, 25], [0, 16], [3, 13], [1, 7], [6.5, 0], [12, 7], [10, 13], [13, 16], [10, 25]], '#3a2c40'); a.poly([[5, 25], [4.6, 10], [6.5, 4], [8.4, 10], [8, 25]], '#ff7a2a', { t: 1 }); a.box(1, 25, 11, 2.6, '#c23a1f'); a.box(5, 28, 3, 8, '#1f1826'); }] };
for (const id in FOE) { const f = FOE[id], a = new Art(46, 42, f.k), sh = a.fill.bind(a); a.fill = (x0, y0, x1, y1, g, c, o) => sh(x0 + 8, y0 + 9, x1 + 8, y1 + 9, (x, y) => g(x - 8, y - 9), c, o); f.head(a); a.done('h_' + id, 23, 35); mkBody(id, f.c[0], f.c[1], f.k); const [w, h, px, py, g] = FW[f.w]; mkArt('w_' + id, w, h, px, py, g, f.k); }
// --- 작은 조각 ---
{ const im = (n, w, h, f) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x + .5 - w / 2, y + .5 - h / 2); if (v) d.set([255, 255, 255, v * 255], (y * w + x) * 4); } addImg(n, w, h, d); };
  im('glow', 64, 64, (x, y) => Math.max(0, Math.floor((1 - Math.hypot(x, y) / 32) ** 2 * 10) / 10)); im('ring', 64, 64, (x, y) => { const r = Math.hypot(x, y); return r < 31 && r > 27 ? 1 : 0; }); im('sh', 40, 12, (x, y) => (x / 20) ** 2 + (y / 6) ** 2 < 1 ? 1 : 0); im('spark', 13, 13, (x, y) => Math.abs(x * y) < 1.6 && Math.abs(x) + Math.abs(y) < 7 ? 1 : 0); im('puff', 10, 10, (x, y) => Math.hypot(x, y) < 4.8 ? 1 : 0);
  mkArt('heart', 11, 10, 5.5, 5, a => { a.ell(3.2, 3.2, 3.1, 3.1, '#e8384a').ell(7.8, 3.2, 3.1, 3.1, '#e8384a').poly([[.4, 4.4], [10.6, 4.4], [5.5, 10]], '#d42a40'); a.box(2, 1.8, 2, 1.6, '#ffffff', { t: 0 }); }); mkArt('ishield', 16, 20, 8, 10, SHD.steel); mkArt('isword', 9, 34, 4.5, 17, WPN.sword[4]); }

// --- 관절 인형: 부품 이름과 자세를 받아 그린다. 각도는 도(0=앞, -90=위) ---
const RAD = Math.PI / 180;
function rig(p, x, y, dir, o) {
  const k = p.k || 1, c = { c: o.fc || '#ffffff', f: o.f || 0, a: o.a ?? 1 }, ln = (o.lean || 0) * RAD, sx = o.sx ?? 1, sy = o.sy ?? 1, cs = Math.cos(ln), sn = Math.sin(ln), hop = o.hop || 0;
  const at = (u, v) => { u *= k * sx; v *= k * sy; return [x + dir * (u * cs - v * sn), y - hop + u * sn + v * cs]; };
  const dr = (n, u, v, r = 0) => { const [X, Y] = at(u, v); spr(n, X, Y, { ...c, flip: dir < 0, rot: dir * (r * RAD + ln), sx, sy }); };
  const lg = o.leg || 0; dr('l_' + p.body, 3, -10, -lg); dr('l_' + p.body, -3.4, -10, lg);
  dr('b_' + p.body, 0, -8); dr('h_' + p.head, 1 + (o.hx || 0), -21.5 + (o.hy || 0), o.head || 0);
  const ar = o.arm * RAD, hx = -2 + Math.cos(ar) * 8, hy = -19 + Math.sin(ar) * 8, wx = hx + (o.wx || 0); dr('w_' + p.wpn, wx, hy, o.wa + 90); dr('a_' + p.body, -2, -20, o.arm - 90);
  return at(wx, hy);
}
