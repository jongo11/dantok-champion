// ===== 도트 그림: 부품을 코드로 찍고, 관절로 이어 움직인다 =====
const OUT = [27, 20, 34];
const mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const ramp = h => { const c = rgb(h).map(v => v * 255); return [mx(c, [255, 250, 225], .5), mx(c, [255, 240, 200], .16), c, mx(c, [38, 22, 70], .34), mx(c, [24, 14, 48], .58)]; };
class Art {
  constructor(w, h, k = 1) { k *= 2; this.k = k; // 한 칸을 두 배 촘촘하게 찍는다
    this.w = Math.ceil(w * k); this.h = Math.ceil(h * k); this.d = new Uint8ClampedArray(this.w * this.h * 4); }
  put(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d.set([c[0], c[1], c[2], 255], (y * this.w + x) * 4); }
  fill(x0, y0, x1, y1, f, hex, o = {}) { const k = this.k, R = ramp(hex); for (let y = Math.floor(y0 * k); y <= y1 * k; y++) for (let x = Math.floor(x0 * k); x <= x1 * k; x++) { const n = f((x + .5) / k, (y + .5) / k); if (!n) continue; const l = o.flat ? .5 : n[0] * -.55 + n[1] * -.75; this.put(x, y, R[o.t ?? (this.cel ? 2 : l > .62 ? 0 : l > .22 ? 1 : l > -.28 ? 2 : l > -.72 ? 3 : 4)]); } return this; }
  ell(cx, cy, rx, ry, c, o) { return this.fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry; return a * a + b * b <= 1 ? [a, b] : 0; }, c, o); }
  poly(p, c, o) { const X = p.map(v => v[0]), Y = p.map(v => v[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); return this.fill(x0, y0, x1, y1, (x, y) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [e, d] = p[j]; if ((b > y) !== (d > y) && x < (e - a) * (y - b) / (d - b) + a) q = !q; } return q ? [((x - x0) / (x1 - x0 || 1) - .5) * 1.5, ((y - y0) / (y1 - y0 || 1) - .5) * 1.5] : 0; }, c, o); }
  box(x, y, w, h, c, o) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o); }
  ln(x0, y0, x1, y1, r, c, o) { const L = Math.hypot(x1 - x0, y1 - y0) || 1; return this.fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => { const t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / L / L)), a = (x - x0 - (x1 - x0) * t) / r, b = (y - y0 - (y1 - y0) * t) / r; return a * a + b * b <= 1 ? [a, b] : 0; }, c, o); }
  done(name, px, py, line = OUT) { // 바깥 테두리를 한 칸 두른다
    const T = 2, w = this.w + T * 2, h = this.h + T * 2, o = new Uint8ClampedArray(w * h * 4), on = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, X = x - T, Y = y - T; if (on(X, Y)) o.set(this.d.subarray((Y * this.w + X) * 4, (Y * this.w + X) * 4 + 4), i); else if (line && (on(X - 1, Y) || on(X + 1, Y) || on(X, Y - 1) || on(X, Y + 1) || on(X - 2, Y) || on(X + 2, Y) || on(X, Y - 2) || on(X, Y + 2) || on(X - 1, Y - 1) || on(X + 1, Y - 1) || on(X - 1, Y + 1) || on(X + 1, Y + 1))) o.set([...line, 255], i); }
    // 윤곽 안쪽 그늘. cel이면 오른쪽 아래만 한 단계 어둡게 해서 평평한 만화 칠로 둔다
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (on(x, y)) { const m = this.cel ? (!on(x, y + 3) || !on(x + 2, y) ? .7 : 1) : !on(x, y + 2) || !on(x + 2, y) ? .68 : !on(x, y + 5) || !on(x + 4, y) ? .84 : !on(x, y - 2) || !on(x - 1, y - 1) ? 1.22 : 1, i = ((y + T) * w + x + T) * 4; if (m !== 1) for (let j = 0; j < 3; j++) o[i + j] = o[i + j] * m + (m > 1 ? 8 : 0); }
    addImg(name, w, h, o, px * this.k + T, py * this.k + T, .5);
  }
}
const mkArt = (name, w, h, px, py, f, k = 1) => { const a = new Art(w, h, k); a.cel = 1; f(a); a.done(name, px, py); };
const BLK = '#1a1626';
const mixHex = (a, b, k) => '#' + mx(rgb(a), rgb(b), k).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
// --- 적: 그림은 tools/5-draw-foes.py가 그린 art/foes.webp에서 온다. top=머리 끝 높이 ---
const FOE = {
  goblin: { n: '고블린', k: 1, c: ['#4f8f3a', '#7a4a2c'], hp: 46, top: 46 },
  skel: { n: '해골 병사', k: 1, c: ['#cfc4a8', '#7a2a2a'], hp: 52, top: 51 },
  orc: { n: '오크 전사', k: 1.22, c: ['#5a6b4a', '#4a3a34'], hp: 88, top: 50 },
  imp: { n: '그림자 암살자', k: .96, c: ['#3a3452', '#a8323c'], hp: 50, top: 45 },
  dark: { n: '타락한 기사', k: 1.14, c: ['#3b4052', '#8d2430'], hp: 92, top: 51 },
  ogre: { n: '오우거 대왕', k: 1.72, c: ['#8a6a9a', '#5a3a2c'], hp: 210, boss: 1, top: 52 },
  demon: { n: '마왕의 검', k: 1.6, c: ['#2a2030', '#c23a1f'], hp: 230, boss: 1, top: 52 },
  zombie: { n: '되살아난 시체', k: 1.04, c: ['#8fae8a', '#5a5470'], hp: 54, top: 46 },
  shroom: { n: '독버섯', k: 1, c: ['#a83a8c', '#c8f07a'], hp: 50, top: 50 },
  lizard: { n: '늪 도마뱀', k: 1.06, c: ['#3f9a86', '#e8703a'], hp: 72, top: 51 },
  wolf: { n: '서리 늑대', k: 1.08, c: ['#8fa3bc', '#e4edf6'], hp: 66, top: 52 },
  frost: { n: '얼음 병사', k: 1.04, c: ['#86c8ec', '#c8f0ff'], hp: 76, top: 54 },
  bat: { n: '동굴 박쥐', k: 1.02, c: ['#6a4a8c', '#a04a86'], hp: 50, top: 54 },
  crys: { n: '수정 도깨비', k: 1.1, c: ['#b070e0', '#7fe4f4'], hp: 88, top: 58 },
  mummy: { n: '미라', k: 1, c: ['#e2d2a2', '#1f8a8a'], hp: 56, top: 46 },
  jackal: { n: '자칼 전사', k: 1.12, c: ['#3a3648', '#e8b03a'], hp: 86, top: 57 },
  hell: { n: '지옥 졸개', k: 1.02, c: ['#c8382e', '#4a3440'], hp: 54, top: 53 },
  garg: { n: '가고일', k: 1.1, c: ['#8b90a8', '#5a5f78'], hp: 88, top: 51 },
  valk: { n: '날개 기사', k: 1.08, c: ['#d8dcea', '#3458b0'], hp: 84, top: 55 },
  reaper: { n: '묘지의 사신', k: 1.62, c: ['#34304a', '#5af0c0'], hp: 215, boss: 1, top: 54 },
  toad: { n: '두꺼비 대왕', k: 1.66, c: ['#7d9a34', '#e8e0a0'], hp: 220, boss: 1, top: 55 },
  yeti: { n: '설원의 거인', k: 1.7, c: ['#dfe9f4', '#6f9cc8'], hp: 225, boss: 1, top: 52 },
  golem: { n: '수정 거인', k: 1.72, c: ['#4b4a72', '#ff7ad0'], hp: 235, boss: 1, top: 57 },
  pharaoh: { n: '잠에서 깬 파라오', k: 1.64, c: ['#e8b03a', '#2a4a9a'], hp: 225, boss: 1, top: 54 },
  seraph: { n: '타락한 천사', k: 1.62, c: ['#54407c', '#e8b03a'], hp: 235, boss: 1, top: 54 }
};
// --- 작은 조각 ---
{ const im = (n, w, h, f) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x + .5 - w / 2, y + .5 - h / 2); if (v) d.set([255, 255, 255, v * 255], (y * w + x) * 4); } addImg(n, w, h, d); };
  im('glow', 64, 64, (x, y) => Math.max(0, Math.floor((1 - Math.hypot(x, y) / 32) ** 2 * 10) / 10)); im('ring', 64, 64, (x, y) => { const r = Math.hypot(x, y); return r < 31 && r > 27 ? 1 : 0; }); im('sh', 40, 12, (x, y) => (x / 20) ** 2 + (y / 6) ** 2 < 1 ? 1 : 0); im('spark', 13, 13, (x, y) => Math.abs(x * y) < 1.6 && Math.abs(x) + Math.abs(y) < 7 ? 1 : 0); im('puff', 10, 10, (x, y) => Math.hypot(x, y) < 4.8 ? 1 : 0);
  mkArt('heart', 11, 10, 5.5, 5, a => { a.ell(3.2, 3.2, 3.1, 3.1, '#e8384a').ell(7.8, 3.2, 3.1, 3.1, '#e8384a').poly([[.4, 4.4], [10.6, 4.4], [5.5, 10]], '#d42a40'); a.box(2, 1.8, 2, 1.6, '#ffffff', { t: 0 }); }); mkArt('coin', 12, 12, 6, 6, a => { a.ell(6, 6, 5.6, 5.6, '#c07a1c', { flat: 1 }).ell(5.6, 5.6, 4.7, 4.7, '#ffc233', { flat: 1 }).poly([[5.6, 2.4], [8, 5.6], [5.6, 8.8], [3.2, 5.6]], '#a8641a', { flat: 1 }).poly([[5.6, 4], [6.8, 5.6], [5.6, 7.2], [4.4, 5.6]], '#fff0a8', { flat: 1 }); });
  mkArt('chain', 9, 11, 4.5, 5.5, a => { a.ell(4.5, 4, 3.4, 3.8, '#aab6c8'); a.ell(4.5, 4.2, 1.6, 2, BLK, { t: 4 }); a.box(.6, 4.4, 8, 6, '#f2b63c'); }); }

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
