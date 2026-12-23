// ===== 친구 기록 추격: 싸우는 동안 바로 위 기록의 주인과 남은 점수를 보여 주고, 넘는 순간 알린다 =====
// 이번 주 랭킹의 친구들과 내 기록을 낮은 점수부터 늘어놓는다
const rivals = () => { const me = SAVE.me, L = ranking(0).filter(r => r.id !== NET.uid).map(r => ({ nick: r.nick, look: r.look, s: r.s })); if (me.wk === weekKey() && me.wkBest > 0) L.push({ nick: '내 기록', look: me.look, s: me.wkBest, me: 1 }); return L.sort((a, b) => a.s - b.s); };
function chaseStep(f, dt) {
  const c = f.chase || (f.chase = { L: [], n: 0, last: 0, t: 0, in: 0, pass: null, hit: 9 }); c.t += dt; c.hit += dt; if (c.pass && (c.pass.t += dt) > 2) c.pass = null; if ((c.n -= dt) <= 0) { c.L = rivals(); c.n = 2; } // 랭킹은 45초마다 새로 오므로 2초에 한 번만 다시 센다
  if (c.L.length && !f.tut) c.in = Math.min(1, c.in + dt * 3); if (f.score === c.last) return;
  const got = c.L.filter(r => r.s >= c.last && r.s < f.score).pop(); c.last = f.score; if (!got) return;
  const next = c.L.find(r => r.s >= f.score), up = c.L.filter(r => !r.me && r.s >= f.score).length + 1, own = c.L.find(r => r.me), top = up === 1 && !got.me && c.L.filter(r => !r.me).pop() === got, quiet = c.pass && c.pass.t < 1; // 잇달아 넘으면 소리는 한 번만 낸다
  c.pass = { t: quiet ? .3 : 0, r: got, s: got.me ? '내 기록을 넘었어요!' : `${fit(got.nick, 20, 120)}님을 제쳤어요!`, d: !own || f.score > own.s ? `지금 이번 주 ${up}등이에요` : next ? `다음 목표는 ${next.me ? '내 기록' : fit(next.nick, 14, 100) + '님'}이에요` : '', k: up, top }; c.hit = 0;
  if (!quiet) { SND.fx(top ? 'best' : 'buy'); flash('#ffd23f', top ? .35 : .2); sparks(f.hx, f.gy - 24, top ? 30 : 16, ['#ffe27a', '#ffffff', '#ff9a3a'], 190); buzz(30); }
}
// 오른쪽 위의 추격 칸: 얼굴, 이름, 남은 점수, 앞 기록에서 다음 기록까지 온 만큼
function chaseUI(f) {
  const c = f.chase; if (!c || !c.in) return; const w = 146, h = 42, x = W - 11 - w * eo(c.in) - 20 * (eo(c.in) - 1), y = f.f.boss && !f.walk ? 122 : 86, i = c.L.findIndex(r => r.s >= f.score), r = c.L[i], lead = c.L[c.L.length - 1]; if (!lead) return;
  const from = i > 0 ? c.L[i - 1].s : 0, left = r ? r.s - f.score + 1 : 0, v = r ? cl((f.shown - from) / Math.max(1, r.s - from), 0, 1) : 1, hot = r && v > .75, p = .5 + .5 * Math.sin(time * 10), z = 1 - cl(c.hit / .4, 0, 1);
  if (hot || !r) for (let k = 1; k < 4; k++) rect(x - k * 2, y - k * 2, w + k * 4, h + k * 4, r ? '#ff5a2a' : '#ffc23a', .05 + .08 * p, 1); n9('wood', x, y, w, h); face((r || lead).look, x + 6, y + 6, 27, r ? 'fr' : 'fr1');
  text(r ? (r.me ? '내 이번 주 기록' : fit(r.nick, 13, 100)) : '1등 기록 달성!', x + 39, y + 16, 13, r ? CREAM : '#ffe27a', { ol: INK }); const s = r ? `${left.toLocaleString()}점 남음` : `+${(f.score - lead.s).toLocaleString()}점`; let q = 15; while (q > 11 && tw(s, q) > 98) q -= .5; text(s, x + 39, y + 31, q, hot ? (p > .5 ? '#ffffff' : '#ffb07a') : '#ffd566', { ol: INK });
  rect(x + 6, y + h - 8, w - 12, 4, INK); rect(x + 6, y + h - 7, (w - 12) * v, 2.5, hot ? '#ff6a3a' : '#ffc23a'); if (z > 0) rect(x + 3, y + 3, w - 6, h - 6, '#ffffff', z * .7);
}
// 친구를 넘은 순간의 띠
function passUI(f) {
  const c = f.chase, b = c && c.pass; if (!b) return; const k = eo(cl(b.t / .22, 0, 1)), a = cl((2 - b.t) / .3, 0, 1), y = H * .66 - 6, w = Math.min(W - 20, Math.max(tw(b.s, 20), tw(b.d, 14)) + 112), x = W / 2 - w * k / 2;
  for (let i = 1; i < 4; i++) rect(x - i * 2, y - i * 2, w * k + i * 4, 58 + i * 4, '#ffb02a', .1 * a, 1); n9('wood', x, y, w * k, 58, UK, { a }); if (k < .8) return; if (b.k < 4 && !b.r.me && b.d.startsWith('지금')) icon('medal' + b.k, x + 32, y + 29, UK, { z: 1.15 * (2 - bk(cl((b.t - .2) / .25, 0, 1))), a }); else if (a === 1) face(b.r.look, x + 15, y + 12, 34, 'fr'); const X = x + 56 + (w - 72) / 2;
  text(b.s, X, y + (b.d ? 27 : 36), 20, b.top ? '#ffe27a' : CREAM, { al: 'c', ol: INK, a }); if (b.d) text(b.d, X, y + 46, 14, '#ffd566', { al: 'c', ol: INK, a });
}
