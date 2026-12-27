// plinkfx(https://github.com/maximilianfeix/plinkfx, 소리 CC0, 코드 MIT)의 소리를 골라 귀가 아프지 않게 다듬어 src/2d-plink.js로 만든다
// 쓰는 법: 빈 폴더에서 npm i plinkfx@0.3.0 --ignore-scripts 한 뒤  node tools/23-make-sfx.mjs <그 폴더>/node_modules/plinkfx
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const lib = path.resolve(process.argv[2]), here = path.join(import.meta.dirname, '..'), S = await import(pathToFileURL(lib + '/dist/sounds.js'));
// 부드럽게: 네모파와 톱니파는 세모파로, 날카로운 잡음은 낮은 대역으로, 아주 높은 층은 뺀다
const soft = (d, o = {}) => ({ ...d, layers: d.layers.filter((l, i) => !(l.hp > 4000) && !(o.drop || []).includes(i)).map(l => {
  l = { ...l, a: Math.max(l.a ?? .002, o.a || .003) }; if (!o.raw && /square|saw/.test(l.wave)) l.wave = 'triangle';
  for (const k of ['bp', 'bpTo']) if (l[k]) l[k] = Math.min(l[k], o.bp || 1500); for (const k of ['lp', 'lpTo']) if (l[k]) l[k] = Math.min(l[k], o.lp || 2600); return l; }), verb: o.verb === undefined ? d.verb : o.verb });
const ring = (d, i, freq, gain, len) => { const c = structuredClone(d); Object.assign(c.layers[i], { freq, gain, d: len }); return c; };
// 이름: [plinkfx 소리, 높낮이 배수, 크기, 가장 긴 길이(초), 서로 다른 버전 수]
const T = {
  tap: [soft(S.tap), .85, 1, .1, 2], swing: [soft(S.swing, { bp: 1300, a: .03 }), .8, 1, .26, 4], cue: [soft(S.toggleOn), 1.15, 1, .2, 1], red: [soft(S.warning), .9, 1, .5, 1],
  parry: [ring(soft(S.crit, { drop: [0], bp: 800, lp: 2000 }), 2, 880, .3, .34), 1, 1, .6, 3], block: [soft(S.block, { bp: 900, verb: null }), .9, 1, .26, 3],
  hit: [soft(S.punch, { verb: null }), 1.1, 1, .24, 4], heavy: [soft(S.hitHeavy, { lp: 1800 }), .9, 1, .6, 3], hurt: [soft(S.hurt), .75, 1, .3, 2],
  kill: [soft(S.enemyDie, { lp: 1800 }), .7, 1, .55, 3], coin: [soft(S.coinSoft), .7, 1, .5, 2], buy: [soft(S.confirm), .7, 1, .9, 1], no: [soft(S.deny), 1.9, 1, .2, 1],
  up: [soft(S.levelUp), .75, 1, 1.3, 1], best: [soft(S.achievement), .85, 1, 1.5, 1], over: [soft(S.gameOver), .8, 1, 2.6, 1], go: [soft(S.roundStart), .8, 1, .8, 1], boss: [soft(S.bossIntro, { raw: 1, lp: 700 }), 1, 1, 2, 1]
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
