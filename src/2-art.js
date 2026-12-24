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
// --- 적: 그림은 tools/5-cut-foes.py가 원본 그림(art/foes-sheet.png)에서 잘라낸 art/foes.webp에서 온다. top=머리 끝 높이 ---
const FOE = {
  gold: { n: '황금 고블린', k: 1.08, c: ['#ffd23f', '#b8701a'], hp: 60, top: 46, gold: 1 }, // 고블린을 금빛으로 칠한 것(tools/13-gold-goblin.py)
  goblin: { n: '고블린', k: 1, c: ['#4f8f3a', '#7a4a2c'], hp: 46, top: 46 },
  skel: { n: '해골 병사', k: 1, c: ['#cfc4a8', '#7a2a2a'], hp: 52, top: 51 },
  orc: { n: '오크 전사', k: 1.22, c: ['#5a6b4a', '#4a3a34'], hp: 88, top: 51 },
  imp: { n: '그림자 암살자', k: .96, c: ['#3a3452', '#a8323c'], hp: 50, top: 44 },
  dark: { n: '타락한 기사', k: 1.14, c: ['#3b4052', '#8d2430'], hp: 92, top: 52 },
  ogre: { n: '오우거 대왕', k: 1.72, c: ['#8a6a9a', '#5a3a2c'], hp: 210, boss: 1, top: 49 },
  demon: { n: '마왕의 검', k: 1.6, c: ['#2a2030', '#c23a1f'], hp: 230, boss: 1, top: 54 },
  zombie: { n: '되살아난 시체', k: 1.04, c: ['#8fae8a', '#5a5470'], hp: 54, top: 45 },
  shroom: { n: '독버섯', k: 1, c: ['#a83a8c', '#c8f07a'], hp: 50, top: 50 },
  lizard: { n: '늪 도마뱀', k: 1.06, c: ['#3f9a86', '#e8703a'], hp: 72, top: 49 },
  wolf: { n: '서리 늑대', k: 1.08, c: ['#8fa3bc', '#e4edf6'], hp: 66, top: 50 },
  frost: { n: '얼음 병사', k: 1.04, c: ['#86c8ec', '#c8f0ff'], hp: 76, top: 51 },
  bat: { n: '동굴 박쥐', k: 1.02, c: ['#6a4a8c', '#a04a86'], hp: 50, top: 52 },
  crys: { n: '수정 도깨비', k: 1.1, c: ['#b070e0', '#7fe4f4'], hp: 88, top: 56 },
  mummy: { n: '미라', k: 1, c: ['#e2d2a2', '#1f8a8a'], hp: 56, top: 44 },
  jackal: { n: '자칼 전사', k: 1.12, c: ['#3a3648', '#e8b03a'], hp: 86, top: 54 },
  hell: { n: '지옥 졸개', k: 1.02, c: ['#c8382e', '#4a3440'], hp: 54, top: 53 },
  garg: { n: '가고일', k: 1.1, c: ['#8b90a8', '#5a5f78'], hp: 88, top: 50 },
  valk: { n: '날개 기사', k: 1.08, c: ['#d8dcea', '#3458b0'], hp: 84, top: 52 },
  reaper: { n: '묘지의 사신', k: 1.62, c: ['#34304a', '#5af0c0'], hp: 215, boss: 1, top: 45 },
  toad: { n: '두꺼비 대왕', k: 1.66, c: ['#7d9a34', '#e8e0a0'], hp: 220, boss: 1, top: 51 },
  yeti: { n: '설원의 거인', k: 1.7, c: ['#dfe9f4', '#6f9cc8'], hp: 225, boss: 1, top: 47 },
  golem: { n: '수정 거인', k: 1.72, c: ['#4b4a72', '#ff7ad0'], hp: 235, boss: 1, top: 54 },
  pharaoh: { n: '잠에서 깬 파라오', k: 1.64, c: ['#e8b03a', '#2a4a9a'], hp: 225, boss: 1, top: 50 },
  seraph: { n: '타락한 천사', k: 1.62, c: ['#54407c', '#e8b03a'], hp: 235, boss: 1, top: 51 }
};
// --- 작은 조각 ---
{ const im = (n, w, h, f) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x + .5 - w / 2, y + .5 - h / 2); if (v) d.set([255, 255, 255, v * 255], (y * w + x) * 4); } addImg(n, w, h, d); };
  im('moon', 72, 72, (x, y) => { const r = Math.hypot(x, y), c = [[-12, -9, 8], [9, 4, 11], [-7, 15, 6], [16, -15, 5]].some(([u, v, q]) => Math.hypot(x - u, y - v) < q); return r > 35 ? 0 : c ? .84 : r > 32 ? .92 : 1; });
  im('glow', 64, 64, (x, y) => Math.max(0, Math.floor((1 - Math.hypot(x, y) / 32) ** 2 * 10) / 10)); im('ring', 64, 64, (x, y) => { const r = Math.hypot(x, y); return r < 31 && r > 27 ? 1 : 0; }); im('sh', 40, 12, (x, y) => (x / 20) ** 2 + (y / 6) ** 2 < 1 ? 1 : 0); im('spark', 13, 13, (x, y) => Math.abs(x * y) < 1.6 && Math.abs(x) + Math.abs(y) < 7 ? 1 : 0); im('puff', 10, 10, (x, y) => Math.hypot(x, y) < 4.8 ? 1 : 0);
  mkArt('heart', 11, 10, 5.5, 5, a => { a.ell(3.2, 3.2, 3.1, 3.1, '#e8384a').ell(7.8, 3.2, 3.1, 3.1, '#e8384a').poly([[.4, 4.4], [10.6, 4.4], [5.5, 10]], '#d42a40'); a.box(2, 1.8, 2, 1.6, '#ffffff', { t: 0 }); }); mkArt('coin', 12, 12, 6, 6, a => { a.ell(6, 6, 5.6, 5.6, '#c07a1c', { flat: 1 }).ell(5.6, 5.6, 4.7, 4.7, '#ffc233', { flat: 1 }).poly([[5.6, 2.4], [8, 5.6], [5.6, 8.8], [3.2, 5.6]], '#a8641a', { flat: 1 }).poly([[5.6, 4], [6.8, 5.6], [5.6, 7.2], [4.4, 5.6]], '#fff0a8', { flat: 1 }); });
  mkArt('chain', 9, 11, 4.5, 5.5, a => { a.ell(4.5, 4, 3.4, 3.8, '#aab6c8'); a.ell(4.5, 4.2, 1.6, 2, BLK, { t: 4 }); a.box(.6, 4.4, 8, 6, '#f2b63c'); }); }

// --- 적 그리기: 몸, 무기, 손 세 겹이다. 몸은 발을 붙인 채 위로 갈수록 더 휘고, 무기는 쥔 손을 축으로 돈다. 무기 끝 자리를 돌려준다 ---
const RAD = Math.PI / 180, FOEM = {}; // FOEM: 적마다 [쥔 손 x, y, 손에서 무기 끝까지 x, y, 키, 긴 자루인지]
function rig(id, x, y, dir, o) {
  const M = FOEM[id], c = o.fc || '#ffffff', f = o.f || 0, a = o.a ?? 1, sx = o.sx ?? 1, sy = o.sy ?? 1, hop = o.hop || 0, L = (o.lean || 0) * RAD, st = cl((Math.abs(o.lean || 0) - 30) / 40, 0, 1);
  const th = v => L * mix(1.5 * cl(-v / M[4], 0, 1.1), 1, st), at = (u, v) => { const t = th(v), C = Math.cos(t), S = Math.sin(t); u *= sx; v *= sy; return [x + dir * (u * C - v * S), y - hop + u * S + v * C]; };
  const mesh = (r, ox, oy) => { const n = Math.max(1, Math.round(r.h / 26)); for (let i = 0; i < n; i++) { const a0 = Math.round(r.h * i / n), a1 = Math.round(r.h * (i + 1) / n), l = ox - r.px * r.s, w = r.w * r.s, t = oy + (a0 - r.py) * r.s, b = oy + (a1 - r.py) * r.s; quad([...at(l, t), ...at(l + w, t), ...at(l + w, b), ...at(l, b)], { x: r.x, y: r.y + a0, w: r.w, h: a1 - a0, fx: r.fx }, c, a, f); } };
  const [hx, hy] = at(M[0], M[1]), q = th(M[1]) + (o.wr || 0) * RAD, wp = () => spr('e_w_' + id, hx, hy, { c, f, a, flip: dir < 0, rot: dir * q, sx, sy }), back = M[5] && o.wr > 25; // 긴 자루는 내리칠 때 뒤끝이 얼굴을 가리므로 몸 뒤로 보낸다
  if (back) wp(); mesh(REG['e_b_' + id], 0, 0); if (!back) wp(); mesh(REG['e_g_' + id], M[0], M[1]);
  return [hx + dir * (M[2] * Math.cos(q) - M[3] * Math.sin(q)), hy + M[2] * Math.sin(q) + M[3] * Math.cos(q)];
}
