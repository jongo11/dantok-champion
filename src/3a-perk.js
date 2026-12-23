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
const perkInfo = (c, pk) => { if (c.k === 'bag') return { n: '금화 주머니', d: '코인 200개를 얻어요', g: 0, lv: 0, max: 0, ic: 'bag' }; const t = c.pm ? PERM[c.k] : PERK[c.k], lv = (c.pm ? SAVE.me.pm[c.k] : pk[c.k]) | 0; return { n: t[0], d: t[1], g: c.pm ? 2 : t[4], lv, max: t[2], ic: c.k + (c.pm ? 2 : '') }; };
// --- 능력 그림(art/perk.webp, tools/11-draw-perks.py가 그림): 화면 크기에 맞춰 한 번 줄여 두고 쓴다 ---
const PKJ = /*%PERK_JSON%*/{}, PKM = new Image();
function perkIcon(n, x, y, size, z = 1, a = 1) { // 가운데가 (x, y)
  const px = Math.max(8, Math.round(size * S)), key = 'pk ' + n + px; let g = GLY.get(key);
  if (!g) { const N = PKJ.z, [sx, sy] = PKJ.p[n]; g = place(px, px); if (!g) { flush(); resetGlyphs(); g = place(px, px); } gc.width = gc.height = px; g2.imageSmoothingQuality = 'high'; g2.drawImage(PKM, sx, sy, N, N, 0, 0, px, px); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texSubImage2D(gl.TEXTURE_2D, 0, g.x, g.y, gl.RGBA, gl.UNSIGNED_BYTE, gc); GLY.set(key, g); }
  const w = px / S * z, l = snap(x - w / 2), t = snap(y - w / 2); quad([l, t, l + w, t, l + w, t + w, l, t + w], g, '#ffffff', a);
}
// 공격 동작에 타격을 더 넣는다. l=1·2단계에 더할 수, l3=3단계부터 더할 수
const XMV = new Map(), moreMv = (m, k) => { if (!k) return m; let c = XMV.get(m); if (!c) XMV.set(m, c = {}); if (!c[k]) { const L = m.more || []; c[k] = { ...m, more: L.length ? [...L, L[L.length - 1] + (m.next - L[L.length - 1]) * .55] : Array.from({ length: k }, (_, i) => m.hit + (m.next - m.hit) * (i + 1) / (k + .8)), pow: m.big && !L.length ? m.pow * .6 : m.pow, lastPow: m.lastPow || (m.big ? 1.67 : 1) }; } return c[k]; };
