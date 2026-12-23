// ===== 5단계 공격의 큰 이펙트: 화면 끝까지 닿는 빛살, 번개, 초승달, 빛줄기, 땅에서 솟는 불기둥. 그림 없이 평평한 다각형으로 그린다 =====
const BL = [], GOLD = ['#6b3a0c', '#ffb81a', '#ffe98a', '#ffffff']; // 바깥 테두리부터 속까지 네 색
const blast = (k, o) => { BL.push({ k, t: 0, l: .3, s: Math.random() * 99, ...o }); if (BL.length > 26) BL.shift(); };
const hsh = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }; // 같은 수에는 늘 같은 값이 나오는 난수
const beat = b => Math.floor(b.t * 22) + b.s; // 그림을 한 장씩 넘기듯 끊어서 바뀌게 한다
const DRAW = {
  // 맞은 자리에서 화면 밖까지 뻗는 뾰족한 빛살
  ray(b) { const q = b.t / b.l, n = b.n || 18, R = b.r || 190, in0 = R * .9 * q ** 1.6, f = beat(b); for (const [i0, w] of [[0, 1], [1, .72], [3, .34]]) for (let i = 0; i < n; i++) { const a = (i + hsh(i + f) * .7) / n * 6.2832, L = R * (.45 + .55 * hsh(i * 3 + f)), r = in0 * (.7 + .5 * hsh(i * 7 + f)); if (r >= L) continue; const m = r + (L - r) * .3, W2 = (2.2 + 5.5 * hsh(i * 5 + f)) * w * (1 - q * .6) * (b.w || 1), c = Math.cos(a), s = Math.sin(a), p = (d, e) => [b.x + c * d - s * e, b.y + s * d + c * e]; poly4([...p(r, 0), ...p(m, W2), ...p(L * (.8 + .2 * w), 0), ...p(m, -W2)], GOLD[i0]); } },
  // 꺾인 번개
  bolt(b) { const q = b.t / b.l, f = beat(b), n = 9, dx = b.x1 - b.x, dy = b.y1 - b.y, d = Math.hypot(dx, dy) || 1, P2 = []; for (let i = 0; i <= n; i++) { const e = i && i < n ? (hsh(i + f * 13) - .5) * d * .2 : 0; P2.push([b.x + dx * i / n - dy / d * e, b.y + dy * i / n + dx / d * e]); } for (const [c, w] of [[0, 6], [1, 4.4], [3, 2]]) for (let i = 0; i < n; i++) { const z = w * (b.w || 1) * (1 - q * .7) * (.7 + .6 * hsh(i + f)); line(...P2[i], ...P2[i + 1], z, GOLD[c]); if (i % 3 === 1) { const u = P2[i], a = Math.atan2(dy, dx) + (hsh(i * 9 + f) - .5) * 2.4, L = d * .16; line(...u, u[0] + Math.cos(a) * L, u[1] + Math.sin(a) * L, z * .6, GOLD[c]); } } },
  // 오른쪽으로 날아가며 커지는 초승달
  moon(b) { const q = b.t / b.l, r = b.r * (.5 + .8 * eo(q)), x = b.x + b.v * eo(q), th = b.r * .42 * (1 - q) ** .7, n = 16; for (const [c, w, g] of [[0, 1.2, 1.5], [1, 1, 0], [2, .68, -1], [3, .4, -2]]) for (let i = 0; i < n; i++) { const e = [i, i + 1].map(j => { const u = j / n * 2 - 1, a = u * 1.45 + b.rot, h = th * w * (1 - u * u); return [x + Math.cos(a) * (r + g), b.y + Math.sin(a) * (r + g), x + Math.cos(a) * (r - h), b.y + Math.sin(a) * (r - h)]; }); poly4([e[0][0], e[0][1], e[1][0], e[1][1], e[1][2], e[1][3], e[0][2], e[0][3]], GOLD[c]); } },
  // 주먹에서 화면 끝까지 뻗는 굵은 빛줄기
  beam(b) { const q = b.t / b.l, h = b.h * Math.min(1, q * 9) * (1 - Math.max(0, q - .45) / .55) ** .8, f = beat(b), n = 11, x1 = SW + 8; for (const [c, w] of [[0, 1.12], [1, 1], [2, .7], [3, .42]]) for (let i = 0; i < n; i++) { const e = [i, i + 1].map(j => { const u = j / n, y = h * w * Math.min(1, .25 + u * 1.7) * (.84 + .32 * hsh(j * 3 + f)); return [mix(b.x, x1, u), y]; }); poly4([e[0][0], b.y - e[0][1], e[1][0], b.y - e[1][1], e[1][0], b.y + e[1][1], e[0][0], b.y + e[0][1]], GOLD[c]); } },
  // 땅에서 차례로 솟는 불기둥
  pillar(b) { const n = b.n || 9; for (const [c, w] of [[0, 1], [1, .84], [2, .56], [3, .3]]) for (let i = 0; i < n; i++) { const q = cl((b.t - i * .018) / (b.l - n * .018), 0, 1); if (q <= 0 || q >= 1) continue; const x = mix(b.x, b.x1, (i + .5) / n), h = b.h * (.5 + .5 * hsh(i * 11 + b.s)) * Math.sin(Math.min(1, q * 1.6) * 1.57) * (1 - q) ** .35 * (.55 + .45 * w), z = (8 + 6 * hsh(i * 5 + b.s)) * w * (1 - q) ** .6, k = (hsh(i + beat(b)) - .5) * 6; const B2 = b.y + 4 + h * .1; poly4([x, B2, x - z, b.y - h * .12, x + k * .4, b.y - h, x + z, b.y - h * .12], GOLD[c]); poly4([x - z * .3, b.y, x + k - z * 1.25, b.y - h * .3, x + k * 1.4 - z * 1.1, b.y - h * .66, x + z * .2, b.y - h * .3], GOLD[c]); } },
  // 바닥을 따라 화면 끝까지 퍼지는 납작한 고리
  floor(b) { const q = b.t / b.l, R = 120 * eo(q), w = 13 * (1 - q); for (const [c, z] of [[0, 1.25], [1, 1], [3, .45]]) for (let i = 0; i < 28; i++) { const e = [i, i + 1].map(j => { const a = j / 28 * 6.2832; return [Math.cos(a), Math.sin(a) * .26]; }), o = R + w * z / 2, n = Math.max(0, R - w * z / 2); poly4([b.x + e[0][0] * o, b.y + e[0][1] * o, b.x + e[1][0] * o, b.y + e[1][1] * o, b.x + e[1][0] * n, b.y + e[1][1] * n, b.x + e[0][0] * n, b.y + e[0][1] * n], GOLD[c]); } }
};
const stepBlasts = raw => { for (let i = BL.length; i--;) if ((BL[i].t += raw) >= BL[i].l) BL.splice(i, 1); };
const drawBlasts = back => { for (const b of BL) if (!b.back === !back) DRAW[b.k](b); };
// 5단계 공격이 닿을 때마다 부른다. n=몇 번째 공격, i=그 공격의 몇 번째 타격, last=마지막 타격, (hx, y)=기사 발, x=적
function fistBlast(n, i, last, hx, y, x) {
  const fy = y - 20, top = -6, side = i % 2 ? 1 : -1;
  if (n < 3) {
    blast('ray', { x, y: fy, r: 78 + 14 * i, n: 13, w: .8, l: .17, back: 1 }); blast('moon', { x: hx + 6, y: fy - 2, r: 46 + 9 * i, v: 62, rot: side * (n === 1 ? .16 : .42), l: .26 });
    if (n === 2 || i % 2) { const u = rn(10, SW - 10); blast('bolt', { x: u, y: top, x1: x + rn(-8, 8), y1: y - 6, l: .2 }); } if (n === 2) blast('bolt', { x: hx + 20, y: fy, x1: SW + 6, y1: rn(y - 110, y + 30), l: .18, w: .8 });
    if (last) { blast('floor', { x, y, l: .34, back: 1 }); blast('pillar', { x: hx + 22, x1: SW + 4, y: y + 2, h: 66, n: 7, l: .36, back: 1 }); }
  } else {
    blast('ray', { x: x - 14, y: fy, r: 215, n: 20, w: last ? 1.9 : 1.25, l: last ? .3 : .19, back: 1 }); if (!i) blast('beam', { x: hx + 20, y: fy, h: 27, l: .5 }); if (last) blast('beam', { x: hx + 20, y: fy, h: 44, l: .36 });
    if (i % 2 === 0) blast('pillar', { x: i ? -4 : hx + 24, x1: SW + 4, y: y + 3, h: last ? 160 : 100, n: last ? 11 : 8, l: last ? .5 : .4, back: 1 }); blast('floor', { x: x - 10, y: y + 1, l: .4, back: 1 });
    for (let k = 0; k < (last ? 4 : 2); k++) blast('bolt', { x: rn(0, SW), y: top, x1: rn(hx + 25, SW), y1: y + rn(-10, 40), l: .22, w: 1.15 }); if (last) { blast('moon', { x: hx + 4, y: fy - 8, r: 104, v: 74, rot: 0, l: .34 }); debris(x, y - 4, 40, ['#ffb81a', '#ffe98a', '#ffffff', '#8f7f6a'], 260); }
  }
  sparks(x, fy, last ? 26 : 12, ['#ffffff', '#ffe98a', '#ffb81a'], last ? 330 : 240);
}
