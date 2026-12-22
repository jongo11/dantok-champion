// ===== 주인공 기사: 그림(art/knight.png)에서 나눈 조각을 포즈별로 겹쳐 그린다 =====
// 원래 장비는 그림 그대로 쓰고, 꾸미기로 바꾼 부위만 다른 조각으로 갈아 끼운다
const KN = '%KNIGHT_PNG%', KR = /*%KNIGHT_JSON%*/{};
const POSE = { // ax=발 중심, h=투구가 옮겨지는 거리, s=방패 [x, y, 크기, 각도], w=칼 손잡이 [x, y, 각도], z=겹치는 순서
  idle: { ax: 117, h: [0, 0], s: [74, 184, 1, 0], w: [171, 185, -48], z: 'cwbsh' },
  walk: { ax: 118, h: [7, -1], s: [177, 174, .95, 0], w: [92, 188, 0], z: 'csbwh' },
  atk: { ax: 108, h: [-1, 2], s: [45, 166, 1, -14], w: [150, 191, 24], z: 'csbwh' },
  blk: { ax: 118, h: [12, 3], s: [188, 160, 1.3, 0], w: [79, 184, 23], z: 'cbwhs' }
};
const TINT = { steel: ['#3c4a66', '#a9bddb', '#ffffff'], blue: ['#142a5c', '#3f74cf', '#bfe0ff'], crimson: ['#4a0e1c', '#c0303c', '#ffb09a'], shadow: ['#17122a', '#4d4472', '#b79cf0'], gold: ['#6b3a10', '#e6a52e', '#fff3b0'] };
const DYE = { red: '#e02f3a', navy: '#2f5cb8', green: '#3f9a4c', royal: '#8a45d0', night: '#3b3650', white: '#f2eee2' };
async function mkKnight() {
  const im = new Image(); im.src = KN; await im.decode(); const c = document.createElement('canvas'), W0 = c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, W0, c.height).data;
  const cut = (n, name, f) => { const [x, y, w, h] = KR[n], o = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const s = ((y + j) * W0 + x + i) * 4, d = (j * w + i) * 4; if (!D[s + 3]) continue; let p = [D[s], D[s + 1], D[s + 2]]; if (f) p = f(p, x + i, y + j); o.set([...p, 255], d); } addImg(name, w, h, o, 0, 0, .25); };
  for (const n in KR) if (!/_[bc]$/.test(n)) cut(n, 'k_' + n); const r = REG.k_idle_h; REG.h_iron = { ...r, px: 124 - KR.idle_h[4], py: 151 - KR.idle_h[5] }; REG.w_sword = { ...REG.k_idle_w }; REG.s_wood = { ...REG.k_idle_s };
  const three = (a, b, e, l) => l < .5 ? mx(a, b, l * 2) : mx(b, e, l * 2 - 1);
  for (const p in POSE) {
    cut(p + '_b', `k_${p}_b_leather`); for (const a in TINT) { const R = TINT[a].map(h => rgb(h).map(v => v * 255)); cut(p + '_b', `k_${p}_b_${a}`, q => { const M = Math.max(...q), m = Math.min(...q); return M < 40 || M - m > 46 ? q : three(...R, Math.min(1, (M - 25) / 215)); }); }
    cut(p + '_c', `k_${p}_c_none`); for (const a in DYE) { const R = rgb(DYE[a]).map(v => v * 255); cut(p + '_c', `k_${p}_c_${a}`, q => { const l = Math.min(1.25, Math.max(...q) / 185); return l > 1 ? mx(R, [255, 255, 255], (l - 1)) : mx([22, 14, 34], R, l); }); }
  }
  for (const a of ['leather', ...Object.keys(TINT)]) { const n = REG['k_blk_b_' + a]; REG['b_' + a] = { ...n, x: n.x + 34, w: 98, h: 60, y: n.y + 2 }; } for (const a of ['none', ...Object.keys(DYE)]) REG['c_' + a] = { ...REG['k_walk_c_' + a] };
}
// l=장비, pose=포즈, (x, y)=발 위치
function knight(l, pose, x, y, dir, o = {}) {
  const P = POSE[pose], q = .25, ln = (o.lean || 0) * RAD, cs = Math.cos(ln), sn = Math.sin(ln), sx = o.sx ?? 1, sy = o.sy ?? 1, c = { c: o.fc || '#ffffff', f: o.f || 0, a: o.a ?? 1 }, hop = o.hop || 0;
  const put = (n, X, Y, e = {}) => { const u = (X - P.ax) * q * sx, v = (Y - 229) * q * sy; spr(n, x + dir * (u * cs - v * sn), y - hop + u * sn + v * cs, { ...c, flip: dir < 0, sx, sy, ...e, rot: dir * (ln + (e.rot || 0)) }); }, raw = (n, r, dx = 0, dy = 0) => put(n, KR[r][4] + dx, KR[r][5] + dy);
  const by = o.by || 0, hy = o.hy || 0;
  for (const z of P.z) {
    if (z === 'c') raw(`k_${pose}_c_${l.cape}`, pose + '_c', 0, by); else if (z === 'b') raw(`k_${pose}_b_${l.armor}`, pose + '_b');
    else if (z === 'h') { if (l.helm === 'iron') raw('k_idle_h', 'idle_h', P.h[0], P.h[1] + hy); else put('h_' + l.helm, 122 + P.h[0], 153 + P.h[1] + hy, { k: 1.22, rot: (o.head || 0) * RAD }); }
    else if (z === 's') { if (l.shield === 'wood') raw(`k_${pose}_s`, pose + '_s', 0, by); else { const [a, b, k, r] = P.s; put('s_' + l.shield, a, b + by, { k, rot: r * RAD }); } }
    else if (l.weapon === 'sword') raw(`k_${pose}_w`, pose + '_w', 0, by); else { const [a, b, r] = P.w; put('w_' + l.weapon, a, b + by, { k: .86, rot: (r + 90) * RAD }); }
  }
}
