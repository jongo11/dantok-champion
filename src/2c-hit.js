// ===== 데미지 그래픽: 카툰 도트 숫자와 터지는 별. 글꼴 없이 도트로 찍어 그림판에 올린다 =====
// 숫자 모양: 칼로 벤 듯 끝이 뾰족한 다각형. 가로 0~9, 세로 0~14 칸이고 둘째부터는 뚫린 구멍이다
const DG = [
  [[2, 0, 10.5, 0, 9, 3, 9, 12, 7, 14, -1.5, 14, 0, 11, 0, 2], [3, 3.2, 6, 2.6, 6, 10.8, 3, 11.4]],
  [[-.5, 4.6, 6, -1, 6, 11, 8.6, 11, 7, 14, -1.5, 14, .5, 11, 3, 11, 3, 4]],
  [[-.6, 4, 2, 0, 10.5, 0, 9, 2.6, 9, 6.2, 4, 11, 10.8, 11, 8.6, 14, -1.5, 14, 0, 10, 6, 5, 6, 3, 2.6, 3]],
  [[.6, 0, 10.5, 0, 9, 2.6, 9, 5.6, 7.4, 7, 9, 8.4, 9, 12, 7, 14, -1.8, 14, 1, 11, 6, 11, 6, 8.4, 1.6, 8.4, 3.4, 5.6, 6, 5.6, 6, 3, -1, 3]],
  [[3, -.6, 6.4, -.6, 3.4, 7, 5.4, 7, 5.4, 4.4, 8.4, 2, 8.4, 7, 11, 7, 9.6, 10, 8.4, 10, 8.4, 13.4, 5.4, 15.4, 5.4, 10, -1.4, 10, -.2, 7]],
  [[0, 0, 11, 0, 8.8, 3, 3, 3, 3, 5, 7.4, 5, 9, 6.6, 9, 12, 7, 14, -1.8, 14, .8, 11, 6, 11, 6, 8, -.6, 8]],
  [[2, 0, 10.8, 0, 8.4, 3, 3, 3, 3, 5.4, 7.6, 5.4, 9, 7, 9, 12, 7, 14, 1.6, 14, -1, 15, 0, 11.6, 0, 2], [3, 8.2, 6, 8.2, 6, 11.2, 3, 11.2]],
  [[-1.4, 0, 10.8, 0, 9, 4, 4.4, 15.4, 1.4, 14, 5.6, 3.2, -.4, 3.2]],
  [[2, 0, 10.5, 0, 9, 2.6, 9, 5.6, 7.8, 7, 9, 8.4, 9, 12, 7, 14, -1.5, 14, 0, 11.4, 0, 8.4, 1.2, 7, 0, 5.6, 0, 2], [3, 3, 6, 3, 6, 5.5, 3, 5.5], [3, 8.4, 6, 8.4, 6, 11, 3, 11]],
  [[7, 14, -1.8, 14, .6, 11, 6, 11, 6, 8.6, 1.4, 8.6, 0, 7, 0, 2, 2, 0, 7.4, 0, 10, -1, 9, 2.4, 9, 12], [6, 5.8, 3, 5.8, 3, 2.8, 6, 2.8]]];
const DGP = { // 숫자 색: [날의 빛, 위쪽, 위쪽 아래, 아래쪽, 아래쪽 끝, 안쪽 테두리, 바깥 테두리]
  c: ['#ffffff', '#f0fcff', '#8fecff', '#3a9cff', '#2a4be0', '#101a5c', '#04061a'], w: ['#ffffff', '#eef2fa', '#c9d2e4', '#8d99b3', '#66718c', '#2b3042', '#0d0c14'], y: ['#ffffff', '#fff6bf', '#ffdc45', '#ffa21c', '#e8690c', '#7a2606', '#150807'], r: ['#ffffff', '#ffee8a', '#ffb32a', '#f4401a', '#b8121a', '#5a0712', '#140306']
};
const DU = 2, DK = .22, DW = 38, DH = 40, DADV = 21; // 한 칸의 도트 수, 기운 정도, 그림 크기, 다음 숫자까지의 거리
const inPoly = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; };
DG.forEach((g, n) => { // 오른쪽으로 기울여 찍고 테두리를 두 겹 두른다. 가운데를 비스듬히 갈라 위는 밝고 아래는 어둡게 칠해 날이 선 쇠처럼 보이게 한다
  const M = new Uint8Array(DW * DH), T = (x, y) => x >= 0 && y >= 0 && x < DW && y < DH && M[y * DW + x], at = (x, y) => { const v = (y + .5 - 5) / DU; return [(x + .5 - 7) / DU - (14 - v) * DK, v]; };
  for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) { const [u, v] = at(x, y); M[y * DW + x] = inPoly(g[0], u, v) && !g.slice(1).some(h => inPoly(h, u, v)) ? 1 : 0; }
  const near = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r && T(x + i, y + j)) return true; return false; };
  for (const p in DGP) { const c = DGP[p].map(rgb), d = new Uint8ClampedArray(DW * DH * 4); for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) { let q; const [u, v] = at(x, y); if (T(x, y)) { const m = v + (u - 4.5) * .35; q = !T(x, y - 1) || !T(x - 1, y) && m < 7 ? 0 : m < 4 ? 1 : m < 7 ? 2 : m < 11 ? 3 : 4; } else if (near(x, y, 1)) q = 5; else if (near(x, y, 2) || near(x - 1, y - 1, 2)) q = 6; if (q !== undefined) d.set([...c[q].map(v => v * 255), 255], (y * DW + x) * 4); } addImg('d' + p + n, DW, DH, d); }
});
// 터지는 별: 0~4 장면으로 커졌다가 가운데부터 비어 흩어진다. a=보통, b=불꽃
const BN = 5, BZ = 72, BUR = []; for (const [p, C] of [['a', ['#ffffff', '#fff2a0', '#ffc832', '#f07a1a', '#2a1210']], ['b', ['#fffbd8', '#ffe04a', '#ff8a1c', '#e02a12', '#22080a']]]) for (let f = 0; f < BN; f++) {
  const c = C.map(rgb), d = new Uint8ClampedArray(BZ * BZ * 4), N = 11, sp = [1, .66, .9, .6, 1, .72, .84, .62, .96, .7, .8], out = [.55, .86, 1, 1, 1][f], hole = [0, 0, .3, .58, .8][f];
  for (let y = 0; y < BZ; y++) for (let x = 0; x < BZ; x++) { const u = (x + .5 - BZ / 2) / (BZ / 2 - 1), v = (y + .5 - BZ / 2) / (BZ / 2 - 1), r = Math.hypot(u, v), a = (Math.atan2(v, u) / 6.2832 + 1.02) % 1 * N, i = Math.floor(a), t = Math.abs(a - i - .5) * 2, R = out * (.4 + (sp[i] - .4) * (1 - t) ** 1.15); if (r > R || r < hole * R * (1 + .25 * Math.sin(a * 5))) continue; const e = (R - r) * BZ / 2, h = (r - hole * R) * BZ / 2; let q = e < 2 ? 4 : r / R > .8 ? 3 : r / R > .58 ? 2 : r / R > .34 ? 1 : 0; if (hole) q = e < 1 && f < 4 ? 4 : e < 2.4 || h < 1.2 ? 3 : Math.min(2, q + f - 3); d.set([...c[q].map(v => v * 255), 255], (y * BZ + x) * 4); }
  addImg('hit' + p + f, BZ, BZ, d, BZ / 2, BZ / 2, .5);
}
const burst = (x, y, k, p = 'a') => { BUR.push({ x, y, k, p, t: 0, rot: Math.floor(Math.random() * 11) / 11 * 6.2832 }); if (BUR.length > 8) BUR.shift(); };
const drawBursts = () => { for (const b of BUR) spr('hit' + b.p + Math.min(BN - 1, Math.floor(b.t / .04)), b.x, b.y, { k: b.k * (.8 + b.t * 2.2), rot: b.rot }); };
// 숫자: 크게 튀어나왔다가 제 크기로 줄어 날아간다. 도트가 고르게 보이도록 한 칸을 화면 픽셀에 맞춘다
function dmgNum(n, x, y, k, p, t, tilt = 0) {
  const s = String(n), z = t < .05 ? 1.9 - 14 * t : t < .1 ? 1.2 - 4 * (t - .05) : 1, u = z === 1 ? Math.max(1, Math.round(k * S * .58)) / S : k * z * .58, a = t > .72 ? Math.max(0, (.95 - t) / .23) : 1, st = DADV * u, L = -(s.length - 1) * st / 2, c = Math.cos(tilt), q = Math.sin(tilt);
  for (let i = 0; i < s.length; i++) { const d = L + i * st; spr('d' + p + s[i], x + d * c, y + d * q, { mid: 1, k: u, rot: tilt, a }); }
}
// 공격 예고: 조여 오는 고리(apr), 막을 자리(tgt), 무기 끝의 섬광(flare)
{ const im = (n, z, f) => { const d = new Uint8ClampedArray(z * z * 4); for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) { const u = x + .5 - z / 2, v = y + .5 - z / 2, q = f(u, v, Math.hypot(u, v), (Math.atan2(v, u) / 6.2832 + 1) % 1); if (q) d.set([q > 1 ? 24 : 255, q > 1 ? 12 : 255, q > 1 ? 16 : 255, 255], (y * z + x) * 4); } addImg(n, z, z, d, z / 2, z / 2, .5); };
  im('apr', 128, (u, v, r, a) => { const g = Math.abs((a * 4 + .5) % 1 - .5), t = r > 61 || r < 48 ? 0 : g < .05 ? 0 : g < .065 || r > 59 || r < 50 ? 2 : 1; return t || (g < .11 && r < 50 && r > 40 + g * 60 ? (r < 42 + g * 60 ? 2 : 1) : 0); });
  im('tgt', 128, (u, v, r, a) => { const g = Math.abs((a * 24) % 1 - .5); return r < 62 && r > 56 && g > .16 ? 1 : 0; });
  im('flare', 96, (u, v) => { const x = Math.abs(u), y = Math.abs(v), k = Math.min(x, y), m = Math.max(x, y), w = 4.4 * (1 - m / 47) ** 1.2; return k < w ? 1 : x + y < 12 ? 1 : 0; }); }
