// ===== 데미지 그래픽: 카툰 도트 숫자와 터지는 별. 글꼴 없이 도트로 찍어 그림판에 올린다 =====
const DG = ['.#####. ####### ###.### ###.### ###.### ###.### ###.### ####### .#####.', '..###.. .####.. #####.. ..###.. ..###.. ..###.. ..###.. ####### #######', '.#####. ####### ##..### ....### ...###. ..###.. .###... ####### #######', '######. ####### ....### ..####. ..##### ....### ##..### ####### .#####.', '...#### ..##### .###### ###.### ##..### ####### ####### ....### ....###', '####### ####### ###.... ######. ####### ....### ##..### ####### .#####.', '..####. .####.. ###.... ######. ####### ###.### ###.### ####### .#####.', '####### ####### ##..### ....### ...###. ...###. ..###.. ..###.. ..###..', '.#####. ####### ###.### .#####. ####### ###.### ###.### ####### .#####.', '.#####. ####### ###.### ###.### ####### .###### ....### ..####. .####..'];
const DGP = { // 숫자 색: [맨 위 빛, 위, 가운데, 아래, 안쪽 테두리, 바깥 테두리]
  w: ['#ffffff', '#e3e8f2', '#c3cbdc', '#98a3ba', '#4c5468', '#15121c'], y: ['#ffffff', '#fff3a8', '#ffd23a', '#ff9d1e', '#a63c08', '#1c0c0a'], r: ['#fffbd0', '#ffe04a', '#ff8a1c', '#f23a16', '#7c0f12', '#1a0608']
};
const DW = 7 * 2 + 6, DH = 9 * 2 + 7;
for (const p in DGP) DG.forEach((s, n) => { // 도트 한 칸을 2×2로 키우고 모서리를 깎은 뒤 테두리를 두 겹 두른다
  const R = s.split(' '), c = DGP[p].map(rgb), d = new Uint8ClampedArray(DW * DH * 4), B = (x, y) => (R[y] || '')[x] === '#', on = (x, y) => { x -= 3; y -= 3; if (x < 0 || y < 0) return false; const i = x >> 1, j = y >> 1; if (!B(i, j)) return false; const u = x & 1 ? 1 : -1, v = y & 1 ? 1 : -1; return B(i + u, j) || B(i, j + v); }, near = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r + (r > 1 ? 1 : 0) && on(x + i, y + j)) return true; return false; };
  for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) { let q; if (on(x, y)) { const v = y - 3; q = !on(x, y - 1) || !on(x - 1, y) && v < 9 ? 0 : v < 6 ? 1 : v < 12 ? 2 : 3; } else if (near(x, y, 1) || on(x, y - 2)) q = 4; else if (near(x, y, 2) || near(x, y - 1, 2)) q = 5; if (q !== undefined) d.set([...c[q].map(v => v * 255), 255], (y * DW + x) * 4); }
  addImg('d' + p + n, DW, DH, d);
});
// 터지는 별: 0~4 장면으로 커졌다가 가운데부터 비어 흩어진다. a=보통, b=불꽃
const BN = 5, BZ = 72, BUR = []; for (const [p, C] of [['a', ['#ffffff', '#fff2a0', '#ffc832', '#f07a1a', '#2a1210']], ['b', ['#fffbd8', '#ffe04a', '#ff8a1c', '#e02a12', '#22080a']]]) for (let f = 0; f < BN; f++) {
  const c = C.map(rgb), d = new Uint8ClampedArray(BZ * BZ * 4), N = 11, sp = [1, .66, .9, .6, 1, .72, .84, .62, .96, .7, .8], out = [.55, .86, 1, 1, 1][f], hole = [0, 0, .3, .58, .8][f];
  for (let y = 0; y < BZ; y++) for (let x = 0; x < BZ; x++) { const u = (x + .5 - BZ / 2) / (BZ / 2 - 1), v = (y + .5 - BZ / 2) / (BZ / 2 - 1), r = Math.hypot(u, v), a = (Math.atan2(v, u) / 6.2832 + 1.02) % 1 * N, i = Math.floor(a), t = Math.abs(a - i - .5) * 2, R = out * (.4 + (sp[i] - .4) * (1 - t) ** 1.15); if (r > R || r < hole * R * (1 + .25 * Math.sin(a * 5))) continue; const e = (R - r) * BZ / 2, h = (r - hole * R) * BZ / 2; let q = e < 2 ? 4 : r / R > .8 ? 3 : r / R > .58 ? 2 : r / R > .34 ? 1 : 0; if (hole) q = e < 1 && f < 4 ? 4 : e < 2.4 || h < 1.2 ? 3 : Math.min(2, q + f - 3); d.set([...c[q].map(v => v * 255), 255], (y * BZ + x) * 4); }
  addImg('hit' + p + f, BZ, BZ, d, BZ / 2, BZ / 2, .5);
}
const burst = (x, y, k, p = 'a') => { BUR.push({ x, y, k, p, t: 0, rot: Math.floor(Math.random() * 11) / 11 * 6.2832 }); if (BUR.length > 8) BUR.shift(); };
const drawBursts = () => { for (const b of BUR) spr('hit' + b.p + Math.min(BN - 1, Math.floor(b.t / .04)), b.x, b.y, { k: b.k * (.8 + b.t * 2.2), rot: b.rot }); };
// 숫자: 크게 튀어나와 제자리에 박힌 뒤 떠오르며 사라진다. 도트가 고르게 보이도록 한 칸을 화면 픽셀에 맞춘다
function dmgNum(n, x, y, k, p, t, tilt = 0) {
  const s = String(n), z = t < .05 ? 2.1 - 16 * t : t < .1 ? 1.3 - 10 * (t - .05) : t < .16 ? .8 + 3.3 * (t - .1) : 1, u = z === 1 ? Math.max(1, Math.round(k * S)) / S : k * z, a = t > .72 ? Math.max(0, (.95 - t) / .23) : 1, st = (DW - 4) * u, L = -(s.length - 1) * st / 2, c = Math.cos(tilt), q = Math.sin(tilt);
  for (let i = 0; i < s.length; i++) { const d = L + i * st; spr('d' + p + s[i], z === 1 ? snap(x + d * c) : x + d * c, z === 1 ? snap(y + d * q) : y + d * q, { mid: 1, k: u, rot: z === 1 ? 0 : tilt, a }); }
}
