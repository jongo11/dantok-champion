// ===== 5단계의 큰 이펙트: GIF에서 잘라낸 효과 장면(KX의 n07~n50)을 크게 키워 화면 끝까지 채운다 =====
// 효과는 원본 GIF처럼 어두운 바탕에서 가장 잘 보이므로, 이펙트가 나오는 동안 배경만 어둡게 한다
// DIM.hold: 피버 마무리 일격처럼 이펙트 없이도 배경을 어둡게 잡아 둘 때 쓴다
const BL = [], DIM = { v: 0, hold: 0 };
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => 'n' + String(a + i).padStart(2, '0'));
// L=장면, (x, y)=그림 속 (u, v)가 놓일 자리, z=배율, sy=-1이면 위아래로 뒤집기, back=인물 뒤에 그리기
const blast = o => { BL.push({ t: 0, l: .3, z: 2, sy: 1, a: 1, ...o }); if (BL.length > 10) BL.shift(); };
const stepBlasts = raw => { for (let i = BL.length; i--;) if ((BL[i].t += raw) >= BL[i].l) BL.splice(i, 1); const g = BL.reduce((m, b) => Math.max(m, b.dim ?? .66), DIM.hold); DIM.v += (g - DIM.v) * Math.min(1, raw * (g ? 30 : 9)); };
const drawBlasts = back => { for (const b of BL) { if (!b.back !== !back) continue; const n = b.L[Math.min(b.L.length - 1, Math.floor(b.t / b.l * b.L.length))], r = KX[n]; if (r) spr('x_' + n, b.x + (r[4] - b.u) * .2 * b.z, b.y + (r[5] - b.v) * .2 * b.z * b.sy, { k: b.z, sy: b.sy, a: b.a * cl((b.l - b.t) / .08, 0, 1) }); } };
const FINAL = [18, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 27, 27, 28, 29].map(v => 'n' + v); // 번쩍임은 짧게, 연기와 고리는 길게
// 5단계 공격이 닿을 때마다 부른다. n=몇 번째 공격, i=그 공격의 몇 번째 타격, last=마지막 타격, (hx, y)=기사 발
function fistBlast(n, i, last, hx, y) {
  const x = hx + 23, fy = y - 19, sy = i % 2 ? -1 : 1, at0 = { u: 432, v: 208, x, y: fy, back: 1 };
  if (n === 1) blast({ ...at0, L: span(8, 10), z: 1.8 + .09 * i, sy, l: last ? .3 : .15 });
  else if (n === 2) blast({ ...at0, L: [span(11, 13), span(12, 14), span(14, 16), span(15, 17)][Math.min(3, i * .67 | 0)], z: 1.9 + .07 * i, sy, l: last ? .32 : .15 });
  else { // 파이널: 큰 폭발은 한 번만 처음부터 끝까지 보여 주고(인물 뒤), 나머지 타격은 적 앞에 작은 칼날 빛을 하나씩 얹는다
    if (!i) blast({ ...at0, L: FINAL, x: x + 4, z: 1.8, l: .84, dim: .6 });
    else blast({ L: last ? span(11, 13) : span(8, 10), u: 480, v: 208, x: hx + 42, y: fy - (last ? 0 : [4, -5, 2][i % 3]), z: last ? 1.5 : 1, sy, l: last ? .2 : .11, dim: .6 });
  }
}
// 5단계에서 공격을 막은 순간: 칼날이 부딪혀 터지고, 바닥에 빛의 고리와 번개, 불티가 퍼진다
function guardBlast(hx, y) { blast({ L: span(40, 50), u: 432, v: 303, x: hx + 21, y, z: 2.1, l: .55, dim: .66 }); }
