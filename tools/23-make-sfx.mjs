// plinkfx(https://github.com/maximilianfeix/plinkfx, 소리 CC0, 코드 MIT)의 소리를 골라 귀가 아프지 않게 다듬어 src/2d-plink.js로 만든다
// 쓰는 법: 빈 폴더에서 npm i plinkfx@0.3.0 --ignore-scripts 한 뒤  node tools/23-make-sfx.mjs <그 폴더>/node_modules/plinkfx
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const lib = path.resolve(process.argv[2]), here = path.join(import.meta.dirname, '..'), S = await import(pathToFileURL(lib + '/dist/sounds.js'));
// 다듬기: 날카로운 잡음은 조금 낮은 대역으로, 아주 높은 층은 뺀다. raw가 아니면 네모파와 톱니파를 세모파로 바꾼다. 너무 깎으면 먹먹해진다(12-27)
const soft = (d, o = {}) => ({ ...d, layers: d.layers.filter((l, i) => !(l.hp > 4000) && !(o.drop || []).includes(i)).map(l => {
  l = { ...l, a: Math.max(l.a ?? .002, o.a || .0015) }; if (!o.raw && /square|saw/.test(l.wave)) l.wave = 'triangle';
  for (const k of ['bp', 'bpTo']) if (l[k]) l[k] = Math.min(l[k], o.bp || 2600); for (const k of ['lp', 'lpTo']) if (l[k]) l[k] = Math.min(l[k], o.lp || 6000); return l; }), verb: o.verb === undefined ? d.verb : o.verb });
// 두 소리를 한 소리로 겹친다. [소리, 크기]를 여러 개 받는다
const mix = (...L) => ({ vary: .5, varyF: 1.5, varyG: 1, limit: 1, gain: 1, verb: L[0][0].verb, layers: L.flatMap(([d, k]) => d.layers.map(l => ({ ...l, gain: +((l.gain ?? 1) * (d.gain ?? 1) * k).toFixed(3) }))) });
const part = (d, a, b, at = 0) => ({ ...d, layers: d.layers.slice(a, b).map(l => ({ ...l, at: Math.max(0, +((l.at || 0) - at).toFixed(3)) })) });
const hurry = (d, k) => ({ ...d, layers: d.layers.map(l => ({ ...l, at: +((l.at || 0) * k).toFixed(3) })) });
// 한 세계의 소리로 들리도록 쇠, 가죽, 나무, 불, 두드리는 종과 현의 소리만 쓰고 8비트 오락실 소리는 쓰지 않는다
// 이름: [plinkfx 소리, 높낮이 배수, 크기, 가장 긴 길이(초), 서로 다른 버전 수]
const blade = soft(S.swordHit, { bp: 2400 }), T = {
  tap: [soft(S.button), 1, 1, .14, 2], no: [soft(S.locked, { bp: 1500 }), .85, 1, .3, 1], // 쇠 단추, 잠긴 자물쇠
  swing: [soft(S.swing, { bp: 2600, a: .02 }), .95, 1, .26, 4], foe: [soft(S.toss), .75, 1, .34, 3], // 기사의 칼바람, 적의 무거운 무기
  cue: [part(S.swordClash, 1, 2), .95, 1, .16, 2], red: [soft(S.horrorSting, { raw: 1, lp: 1900, drop: [4] }), .85, 1, .75, 1], // 칼날이 반짝, 빨간 공격
  parry: [mix([soft(S.swordClash, { drop: [0, 2] }), 1], [S.block, .35], [part(S.punch, 1, 3), .7]), .8, 1, .6, 3], block: [mix([soft(S.block, { bp: 1500 }), .7], [soft(S.axeChop), .8]), 1, 1, .32, 3], // 쇠와 쇠, 나무 방패
  raise: [mix([hurry(soft(S.equip, { bp: 1300, lp: 3600 }), .6), 1], [part(S.toss, 0, 1), .5], [part(S.axeChop, 1, 2, -.05), .8]), 1, 1, .24, 4], // 방패 들기: 가죽 끈이 당겨지고 쇠고리가 찰칵, 나무판이 툭
  hit: [mix([soft(S.punch), 1], [blade, .3]), 1.1, 1, .28, 4], fist: [mix([soft(S.punch), 1], [soft(S.fireball), .45]), 1.05, 1, .36, 4], heavy: [mix([soft(S.hitHeavy, { lp: 4000 }), 1], [blade, .3]), .95, 1, .6, 3],
  hurt: [mix([part(S.kick, 1, 5, .04), 1], [soft(S.metalClang, { bp: 1800 }), .4]), .85, 1, .36, 2], kill: [mix([S.bodyFall, 1], [soft(S.explosionSmall, { lp: 2500 }), .6]), 1, 1, .6, 3], fin: [soft(S.explosion), 1, 1, 1.3, 1],
  coin: [part(S.coinBag, 0, 2), .62, 1, .3, 3], buy: [mix([part(S.coinBag, 0, 5), .6], [soft(S.equip), .7]), .8, 1, .6, 1], // 짤랑, 짤랑하고 가죽 끈
  perk: [mix([soft(S.unlock), 1], [soft(S.ignite), .5]), .8, 1, 1.2, 1], up: [mix([soft(S.ignite), 1], [soft(S.levelUp), .7]), .85, 1, 1.3, 1], fever: [mix([soft(S.fireball), 1], [soft(S.shockwave), 1]), .9, 1, 1.2, 1],
  clear: [soft(S.harp), .75, 1, 1.5, 1], best: [soft(S.achievement), .85, 1, 1.6, 1], heal: [soft(S.heal), .8, 1, 1.6, 1], over: [soft(S.gameOver), .75, 1, 2.6, 1],
  go: [part(soft(S.doorHeavy), 1, 8, .52), 1, 1, 1.1, 1], boss: [soft(S.bossIntro, { raw: 1, lp: 1500 }), 1, 1, 2, 1] // 성문이 닫히는 소리, 낮은 나팔
};
const G = JSON.parse(fs.readFileSync(here + '/tools/plinkfx/gain.json')); for (const n in T) T[n][2] = G[n] ?? 1;
const src = fs.readFileSync(lib + '/dist/core.js', 'utf8'), core = src.slice(src.indexOf('var TAU'), src.indexOf('// src/core/play.ts')).trim();
if (!core.includes('function render(')) throw Error('plinkfx 코드 모양이 달라졌어요');
fs.writeFileSync(here + '/src/2d-plink.js', `// tools/23-make-sfx.mjs가 만든 파일이라 직접 고치지 않는다. 소리: plinkfx 0.3.0 (소리 CC0, 코드 MIT, Copyright (c) 2026 Maximilian Feix, tools/plinkfx/LICENSE)
const PLINK = ${JSON.stringify(T)};
const plinkCore = () => {
${core}
return render;
};
`);
