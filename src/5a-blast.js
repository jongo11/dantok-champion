// ===== 5단계의 큰 이펙트: 팔의 기운(2b-knight.js의 curtain)과 같은 하얀 오로라 빛 =====
// 이펙트가 나오는 동안 배경만 어둡게 해 빛이 살아나게 한다. DIM.hold: 피버 어택처럼 이펙트 없이도 배경을 어둡게 잡아 둘 때 쓴다
const BL = [], DIM = { v: 0, hold: 0 };
// fn(k, a, b): k=지난 정도 0~1, a=밝기. back=인물 뒤에 그리기, l=길이(초), dim=배경을 어둡게 하는 정도
const blast = o => { BL.push({ t: 0, l: .3, a: 1, seed: Math.random() * 9, ...o }); if (BL.length > 10) BL.shift(); };
const stepBlasts = raw => { for (let i = BL.length; i--;) if ((BL[i].t += raw) >= BL[i].l) BL.splice(i, 1); const g = BL.reduce((m, b) => Math.max(m, b.dim ?? .66), DIM.hold); DIM.v += (g - DIM.v) * Math.min(1, raw * (g ? 30 : 9)); };
const drawBlasts = back => { for (const b of BL) if (!b.back === !back) b.fn(b.t / b.l, b.a * cl((b.l - b.t) / (b.l * .45), 0, 1), b); };
// 밝은 끝에서 시작해 푸르게 사라지는 빛줄기 하나
const beam = (x, y, X, Y, w, W, a) => { const L = Math.hypot(X - x, Y - y) || 1, u = -(Y - y) / L, v = (X - x) / L, mx = x + (X - x) * .4, my = y + (Y - y) * .4, m = mix(w, W, .4), q = (x0, y0, w0, c0, a0, x1, y1, w1, c1, a1) => quad([x1 - u * w1, y1 - v * w1, x1 + u * w1, y1 + v * w1, x0 + u * w0, y0 + v * w0, x0 - u * w0, y0 - v * w0], DOT, c1, a1, 1, 1, c0, a0); q(x, y, w, '#ffffff', a, mx, my, m, '#c4dcff', a * .6); q(mx, my, m, '#c4dcff', a * .6, X, Y, W, '#5a86ff', 0); };
// 초승달 빛: 바깥 날은 하얗게 또렷하고, 뒤로 오로라 빛줄기가 끌린다. rot=기울기, open=벌어진 정도, len=빛줄기 길이
function crescent(cx, cy, R, rot, open, len, a, seed, M = 70) {
  let ox, oy; for (let i = 0; i <= M; i++) {
    const s = i / M, g = Math.sin(s * 3.14) ** .6, q = rot + (s - .5) * open, c = Math.cos(q), n = Math.sin(q), v = wave3(s * 1.6 + seed, time * 1.6), x = cx + c * R, y = cy + n * R, l = len * g * (.35 + .9 * v), k = a * g * (.3 + .7 * v);
const X = x - (c * .3 + .85) * l, Y = y - (n * .3 + .16) * l; // 빛은 날아온 쪽으로 끌린다
    beam(x, y, X, Y, i % 5 ? .32 : .8, .15, k * .85); if (i % 2) beam(x, y, X, Y, 1.6, 2.2, k * .2);
    if (i) { line(ox, oy, x, y, 7 * g, '#7fa4ff', a * .22, 1); line(ox, oy, x, y, 3.2 * g, '#d6e6ff', a * .55, 1); line(ox, oy, x, y, 1.5 * g, '#ffffff', a, 1); } ox = x; oy = y;
  }
}
// 바닥에서 솟는 커튼: x0에서 x1까지 물결치며 펼쳐진다. k=펼쳐진 정도
function risingVeil(x0, x1, y, k, len, a, seed, M = 60) {
  let ox, oy; for (let i = 0; i <= M; i++) {
    const s = i / M; if (s > k) break; const e = cl((k - s) * 6, 0, 1), v = wave3(s * 2.2 + seed, time * 1.2), x = mix(x0, x1, s), Y = y + Math.sin(s * 8 + seed + time * 2.2) * 5 - s * 5, l = len * e * (.3 + .95 * v), w = a * (.22 + .78 * v * v);
    beam(x, Y, x + (s - .3) * l * .3, Y - l, i % 4 ? .6 : 1.3, .4, w); beam(x, Y, x + (s - .3) * l * .3, Y - l * 1.1, 3, 4, w * .15); if (i) { line(ox, oy, x, Y, 4, '#8fb4ff', a * .25, 1); line(ox, oy, x, Y, 1.2, '#ffffff', a * (.5 + .5 * v), 1); } ox = x; oy = Y;
  }
}
// 5단계 공격이 닿을 때마다 부른다. n=몇 번째 공격, i=그 공격의 몇 번째 타격, last=마지막 타격, (hx, y)=기사 발
function fistBlast(n, i, last, hx, y) {
  const x = hx + 20, fy = y - 20, sy = i % 2 ? -1 : 1, slash = (R, len, l, o) => blast({ l, back: 1, fn: (k, a, b) => { const e = eo(Math.min(1, k * 1.5)), r = R * (.55 + .45 * e), q = sy * (.35 - .5 * e); crescent(x + 26 * e, Math.min(fy + sy * 3, y + 5 - r * Math.sin(cl(q + 1.2, 0, 1.57))), r, q, 2.4, len, a, b.seed); /* 아래 끝이 땅속으로 들어가지 않는다 */ }, ...o });
  if (n < 3) slash(30 + 2 * i + (n - 1) * 4, 30 + n * 5, last ? .36 : .24);
  else { // 파이널: 주먹에서 빛이 부챗살로 뻗고 바닥에서 오로라 커튼이 솟는다. 나머지 타격은 작은 초승달을 하나씩 얹는다
    if (!i) { blast({ l: .5, back: 1, dim: .6, fn: (k, a, b) => { const e = eo(Math.min(1, k * 3)); for (let j = 0; j <= 44; j++) { const s = j / 44 - .5, v = wave3(j * .13 + b.seed, time * 3), q = s * 1.15, l = 150 * e * (.35 + .8 * v); beam(x, fy, x + Math.cos(q) * l, fy + Math.sin(q) * l, .5, j % 4 ? 1.4 : 3.2, a * (.12 + .5 * v)); } spr('glow', x + 4, fy, { mid: 1, k: .7, c: '#ffffff', a: a * .8, ad: 1 }); } });
      blast({ l: 1, back: 1, dim: .6, a: .95, fn: (k, a, b) => risingVeil(hx + 8, SW + 26, y + 2, eo(Math.min(1, k * 2.4)) * 1.05, 118, a, b.seed) }); }
    slash(last ? 44 : 26 + (i % 3) * 3, last ? 46 : 24, last ? .42 : .2, { dim: .6 });
  }
}
// 5단계에서 공격을 막은 순간: 앞에 빛의 방패가 펼쳐지고 발밑에서 짧은 커튼이 솟는다
function guardBlast(hx, y) {
  blast({ l: .5, dim: .66, fn: (k, a, b) => { const e = eo(Math.min(1, k * 2)), cx = hx + 6, cy = y - 20, R = 15 + 15 * e; for (let i = 0; i <= 40; i++) { const s = i / 40, q = (s - .5) * 2.7, v = wave3(s * 2 + b.seed, time * 2), l = 34 * e * (.3 + .9 * v), c = Math.cos(q), n = Math.sin(q); beam(cx + c * R, cy + n * R, cx + c * (R + l), cy + n * (R + l) - l * .25, i % 4 ? .5 : 1.1, .3, a * (.3 + .7 * v) * Math.sin(s * 3.14)); } crescent(cx, cy, R, 0, 2.7, 9, a, b.seed); } });
  blast({ l: .55, back: 1, dim: .66, a: .8, fn: (k, a, b) => risingVeil(hx - 26, hx + 62, y + 2, eo(Math.min(1, k * 3)) * 1.05, 62, a, b.seed, 40) });
}
