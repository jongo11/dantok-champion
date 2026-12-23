// ===== 보스 보상: 보스를 잡으면 셋 중 하나를 고른다. 이번 판 능력은 판이 끝나면 사라지고, 영구 능력은 저장된다 =====
// [이름, 설명, 최대 단계, 뽑힐 비중, 등급(0 일반, 1 희귀)]
const PERK = {
  atk: ['날 세우기', '공격력이 20% 올라요', 9, 5, 0],
  multi: ['연속 베기', '1·2단계 공격이 한 대씩 더 맞아요', 2, 6, 1],
  multi3: ['검풍', '3단계부터 공격이 한 대씩 더 맞아요', 1, 4, 1],
  crit: ['급소 노리기', '12% 확률로 피해가 2배가 돼요', 4, 5, 0],
  fast: ['빠른 담금질', '무기 강화에 필요한 콤보가 5 줄어요', 2, 4, 1],
  heart: ['강철 심장', '최대 체력이 한 칸 늘어요', 2, 5, 0],
  thorn: ['가시 방패', '완벽하게 막으면 적도 피해를 입어요', 3, 4, 0],
  daze: ['울리는 방패', '막았을 때 적이 기절할 확률이 4% 올라요', 5, 5, 0],
  stun: ['묵직한 일격', '적이 기절해 있는 시간이 20% 길어져요', 3, 4, 0],
  keep: ['꺾이지 않는 기세', '맞아도 콤보가 절반 남아요', 1, 3, 1],
  vamp: ['피의 갈증', '40콤보마다 체력을 한 칸 회복해요', 1, 3, 1],
  exec: ['마무리 일격', '체력이 5% 아래인 적은 바로 쓰러져요', 1, 3, 1],
  life: ['불사조의 깃털', '쓰러져도 체력 두 칸으로 한 번 일어나요', 1, 3, 1],
  score: ['명예', '얻는 점수가 15% 늘어요', 3, 4, 0],
  coin: ['황금 손', '얻는 코인이 10% 늘어요', 3, 3, 0]
};
const HPMAX = 7; // 최대 체력은 이번 판 능력과 영구 능력을 더해 7칸까지
const PERM = { // 영구 능력: 다음 판에도 이어진다
  atk: ['타고난 힘', '공격력이 영구히 4% 올라요', 10],
  hp: ['단단한 몸', '시작 체력이 영구히 한 칸 늘어요', 2],
  crit: ['날카로운 감각', '피해 2배 확률이 영구히 2% 올라요', 5],
  daze: ['단단한 손목', '적이 기절할 확률이 영구히 1% 올라요', 5],
  coin: ['장사꾼의 피', '얻는 코인이 영구히 10% 늘어요', 5]
};
const cleanPm = p => { const o = {}; for (const k in PERM) { const v = Math.max(0, Math.min(PERM[k][2], Math.floor(+(p && p[k])) || 0)); if (v) o[k] = v; } return o; };
const maxPm = (a, b) => { const o = {}; for (const k in PERM) { const v = Math.max(a[k] | 0, b[k] | 0); if (v) o[k] = v; } return o; };
// 이번 판 능력 둘과 영구 능력 하나를 뽑는다. 다 찍은 능력은 빼고, 모자라면 다른 쪽에서 채운다
function rollPerks(pk) {
  const full = 5 + (SAVE.me.pm.hp | 0) + (pk.heart | 0) >= HPMAX;
  const run = Object.keys(PERK).filter(k => (pk[k] | 0) < PERK[k][2] && !(full && k === 'heart')), pm = Object.keys(PERM).filter(k => (SAVE.me.pm[k] | 0) < PERM[k][2] && !(full && k === 'hp')), out = [];
  const draw = () => { let n = Math.random() * run.reduce((a, k) => a + PERK[k][3], 0), i = 0; while (i < run.length - 1 && (n -= PERK[run[i]][3]) > 0) i++; out.push({ k: run.splice(i, 1)[0] }); }; const perm = () => out.push({ k: pm.splice(Math.random() * pm.length | 0, 1)[0], pm: 1 });
  for (let i = 0; i < 2; i++) if (run.length) draw(); if (pm.length) perm(); while (out.length < 3 && run.length) draw(); while (out.length < 3 && pm.length) perm(); while (out.length < 3) out.push({ k: 'bag' }); return out;
}
const perkInfo = (c, pk) => { if (c.k === 'bag') return { n: '금화 주머니', d: '코인 200개를 얻어요', g: 0, lv: 0, max: 0, ic: 'p_coin' }; const t = c.pm ? PERM[c.k] : PERK[c.k], lv = (c.pm ? SAVE.me.pm[c.k] : pk[c.k]) | 0; return { n: t[0], d: t[1], g: c.pm ? 2 : t[4], lv, max: t[2], ic: 'p_' + (c.k === 'hp' ? 'heart' : c.k) }; };
// --- 능력 그림 ---
{ const I = (n, f) => mkArt('p_' + n, 24, 24, 12, 12, f), ST = '#aeb8c8', GO = '#e8b03a', WD = '#7a4e2c';
  const blade = (a, x0, y0, x1, y1, w = 2.2, c = ST) => { const L = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / L, v = (y1 - y0) / L, q = 5; a.poly([[x0 - v * w, y0 + u * w], [x1 - u * q - v * w, y1 - v * q + u * w], [x1, y1], [x1 - u * q + v * w, y1 - v * q - u * w], [x0 + v * w, y0 - u * w]], c).ln(x0 - v * 4.4, y0 + u * 4.4, x0 + v * 4.4, y0 - u * 4.4, 1.3, GO).ln(x0, y0, x0 - u * 4.6, y0 - v * 4.6, 1.4, WD); };
  const heart = (a, c, x = 12, y = 12, k = 1) => a.ell(x - 4.4 * k, y - 3.4 * k, 5 * k, 5 * k, c).ell(x + 4.4 * k, y - 3.4 * k, 5 * k, 5 * k, c).poly([[x - 9.2 * k, y - 1.6 * k], [x + 9.2 * k, y - 1.6 * k], [x, y + 9.4 * k]], c);
  I('atk', a => { blade(a, 7, 17, 21, 3, 2.6); a.poly([[17, 13], [19, 17], [23, 18], [19, 19.4], [17, 23], [15.4, 19.4], [12, 18], [15.4, 17]], '#ffe27a', { flat: 1 }); });
  I('multi', a => { for (const [x, y, c] of [[0, 0, '#7f8aa0'], [4.4, 1, '#aeb8c8'], [9, 2, '#dfe8f4']]) a.poly([[2 + x, 20 + y - 2], [7 + x, 8 + y], [14 + x, 1 + y], [10 + x, 11 + y]], c); });
  I('multi3', a => { for (const [o, c] of [[0, '#4fc6e8'], [6, '#a8f0ff']]) a.poly([[3 + o, 3], [12 + o, 6], [16 + o, 12], [12 + o, 18], [3 + o, 21], [8 + o, 16], [10 + o, 12], [8 + o, 8]], c); });
  I('crit', a => a.ell(12, 12, 10, 10, '#c8301e').ell(12, 12, 7.2, 7.2, '#f4ead0', { flat: 1 }).ell(12, 12, 4.6, 4.6, '#c8301e').ell(12, 12, 1.8, 1.8, '#ffe27a', { flat: 1 }).box(11, 0, 2, 5, '#3a3440').box(11, 19, 2, 5, '#3a3440').box(0, 11, 5, 2, '#3a3440').box(19, 11, 5, 2, '#3a3440'));
  I('fast', a => a.poly([[13, 0], [20, 9], [16, 9.4], [21, 17], [12, 24], [3, 17], [6, 9], [9, 11]], '#e8501e').poly([[12.6, 8], [16.4, 16], [12, 22], [7, 16.4]], '#ffb03a', { flat: 1 }).poly([[12, 14], [14, 18], [12, 21], [9.6, 18]], '#fff0a8', { flat: 1 }));
  I('heart', a => { heart(a, '#d8303a'); a.ell(7, 7, 1.8, 1.4, '#ffc8c8', { flat: 1 }); });
  I('thorn', a => { for (const [x, y, u, v] of [[12, 0, 0, 1], [1, 4, 1, .6], [23, 4, -1, .6], [0, 13, 1, 0], [24, 13, -1, 0], [12, 24, 0, -1]]) a.poly([[x, y], [x + u * 8 - v * 2.6, y + v * 8 + u * 2.6], [x + u * 8 + v * 2.6, y + v * 8 - u * 2.6]], '#c9d2e0'); a.ell(12, 12, 7.6, 7.6, '#7a3a2c').ell(12, 12, 3.4, 3.4, GO); });
  I('stun', a => a.ln(6, 22, 14, 9, 1.8, WD).poly([[5, 5], [15, 0], [21, 10], [11, 15]], '#8c96a8').poly([[18, 15], [19.4, 18], [23, 18.6], [20, 20.4], [19, 24], [17, 20.4], [14, 19], [17, 18]], '#ffe27a', { flat: 1 }));
  I('daze', a => { a.poly([[4, 7], [12, 5], [20, 7], [19, 16], [12, 23], [5, 16]], '#6f7f9a').poly([[7, 9.4], [12, 8], [17, 9.4], [16.4, 15], [12, 19.6], [7.6, 15]], '#3f6fb4', { flat: 1 }); for (const [x, y, r] of [[4, 4, 4], [12, 3, 3.4], [20, 4, 4]]) a.poly([[x, y - r], [x + r * .3, y - r * .3], [x + r, y], [x + r * .3, y + r * .3], [x, y + r], [x - r * .3, y + r * .3], [x - r, y], [x - r * .3, y - r * .3]], '#ffe27a', { flat: 1 }); });
  I('keep', a => a.ln(5, 1, 5, 23, 1.3, WD).poly([[6, 2], [22, 4], [17, 8.6], [22, 14], [6, 14]], '#c03a2a').poly([[10, 5], [13.4, 8], [10, 11], [8, 8]], GO, { flat: 1 }));
  I('vamp', a => a.poly([[12, 1], [19, 13], [18, 19], [12, 23], [6, 19], [5, 13]], '#b0182a').ell(9.4, 15, 1.6, 3, '#ff9aa0', { flat: 1 }));
  I('exec', a => a.ell(12, 10, 9, 9, '#ded6c4').box(7, 16, 10, 6, '#cfc6b2').ell(8.4, 11, 2.6, 2.8, '#1c1216', { flat: 1 }).ell(15.6, 11, 2.6, 2.8, '#1c1216', { flat: 1 }).poly([[12, 13.6], [13.4, 16.4], [10.6, 16.4]], '#1c1216', { flat: 1 }).box(9.4, 18.6, 1, 3.4, '#5a4a44', { flat: 1 }).box(11.6, 18.6, 1, 3.4, '#5a4a44', { flat: 1 }).box(13.8, 18.6, 1, 3.4, '#5a4a44', { flat: 1 }));
  I('life', a => a.poly([[21, 1], [20, 12], [12, 19], [5, 20], [6, 12], [13, 4]], '#f07a1e').poly([[19, 4], [15, 12], [8, 18], [10, 11]], '#ffd23f', { flat: 1 }).ln(3, 23, 17, 7, .7, '#fff0c8'));
  I('score', a => { a.poly([[4, 22], [6, 13], [12, 16], [18, 13], [20, 22], [12, 18]], '#c03a2a').poly([[12, 0], [14.8, 5.6], [21, 6.6], [16.6, 11], [17.6, 17], [12, 14.2], [6.4, 17], [7.4, 11], [3, 6.6], [9.2, 5.6]], GO); });
  I('coin', a => { for (const [x, y] of [[8, 16], [16, 14.6], [11.4, 7.4]]) a.ell(x, y, 7.4, 7.4, '#2a1c18').ell(x, y, 6.4, 6.4, '#c07a1c').ell(x - .5, y - .5, 5.5, 5.5, '#ffc233').poly([[x - .5, y - 4], [x + 2, y - .5], [x - .5, y + 3], [x - 3, y - .5]], '#a8641a'); });
}
// 공격 동작에 타격을 더 넣는다. l=1·2단계에 더할 수, l3=3단계부터 더할 수
const XMV = new Map(), moreMv = (m, k) => { if (!k) return m; let c = XMV.get(m); if (!c) XMV.set(m, c = {}); if (!c[k]) { const L = m.more || []; c[k] = { ...m, more: L.length ? [...L, L[L.length - 1] + (m.next - L[L.length - 1]) * .55] : Array.from({ length: k }, (_, i) => m.hit + (m.next - m.hit) * (i + 1) / (k + .8)), pow: m.big && !L.length ? m.pow * .6 : m.pow, lastPow: m.lastPow || (m.big ? 1.67 : 1) }; } return c[k]; };
