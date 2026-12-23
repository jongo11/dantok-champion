// ===== 주인공 기사: GIF 일곱 개에서 뽑은 프레임(art/knight.webp)을 이어서 움직인다 =====
// 원래 장비는 그림 그대로 쓰고, 꾸미기로 바꾼 부위만 다른 조각으로 갈아 끼운다
// 조각 이름: 프레임 + b 몸, c 망토, w 칼, h 투구, s 방패 / KF: 프레임별 투구 [회전, x, y], 칼 [날밑, 끝], 방패 [x, y, 반지름, 회전, 뒷면]
const KN = '%KNIGHT_PNG%', SL = '%SLASH_PNG%', KD = /*%KNIGHT_JSON%*/{}, KR = KD.r, KF = KD.f, KX = KD.x, CD = /*%COMBO_JSON%*/{}, LD = /*%FLAME_JSON%*/{};
const ANI = { idle: Array.from({ length: 15 }, (_, i) => 'c' + String(i).padStart(2, '0')), walk: Array.from({ length: 15 }, (_, i) => 'd' + (10 + i)), atk: ['a16', 'a17', 'a18', 'a19', 'a20', 'a21', 'a22'], heavy: ['e08', 'e10', 'e12', 'e13', 'e14', 'e15', 'e16', 'e18', 'e20', 'e21', 'e22', 'e23', 'e25'], guard: 'a27', parry: ['a23', 'a24', 'a25', 'a26', 'a27'], hurt: ['b06', 'b08', 'b09', 'b11', 'b12', 'b13', 'b14', 'b15', 'b16', 'b18'] };
const TINT = { steel: '#a9c4ea', blue: '#3f78dc', crimson: '#cc2f3e', shadow: '#5a4a90', gold: '#eba72c' };
const DYE = { red: '#ff3a3a', navy: '#3568d8', green: '#3fa850', royal: '#9a4ae8', night: '#4a4468', white: '#f4f0e4' };
const at = (L, k) => L[Math.max(0, Math.min(L.length - 1, Math.floor(k)))], loopAt = (L, k) => L[Math.floor(k) % L.length];
// 강화 2단계부터 쓰는 평타: [자세, 칼자국]
ANI.atkUp = [['f07', 'f07'], ['f09', 'f09'], ['f21', 'f10'], ['f21', 'f12'], ['f21', 'f14'], ['f21', 'f16'], ['f21', 'f18']];
ANI.heavyUp = [['g05'], ['g06', 'g06'], ['g20', 'g08'], ['g20', 'g10'], ['g20', 'g12'], ['g20', 'g14'], ['g20', 'g17'], ['g20', 'g19'], ['g21', 'g21']];
// 강화 3단계부터 쓰는 1타, 2타, 파이널 어택
ANI.one = [['h07', 'h07'], ['h08', 'h08'], ['h09', 'h09'], ['h18', 'h10'], ['h18', 'h12'], ['h18', 'h15'], ['h18', 'h18']];
ANI.two = [['i09', 'i09'], ['i11', 'i11'], ['i12', 'i12'], ['i21', 'i13'], ['i21', 'i14'], ['i21', 'i16'], ['i21', 'i18'], ['i21', 'i20'], ['i21', 'i21']];
ANI.final = [['j05', 'j05'], ['j07', 'j07'], ['j09', 'j09'], ['j11', 'j11'], ['j13', 'j13'], ['j15', 'j15'], ...[16, 17, 18, 19, 20, 21, 22].map(i => ['j21', 'j' + i])];
// 강화 4단계에서 쓰는 불꽃 쌍검 1타, 2타, 파이널. 불꽃 검은 칼자국 그림에 들어 있다. 이 장면들의 KF 투구 값은 [회전, 목 x, 목 y, 왼쪽을 봄]
ANI.flame1 = [['k05', 'k05'], ['k06', 'k06'], ['k08', 'k08'], ['k09', 'k09'], ['k11', 'k11'], ['k12', 'k12'], ...[14, 15, 16, 18, 20, 22].map(i => ['k23', 'k' + i])];
ANI.flame2 = [['l06', 'l06'], ['l07', 'l07'], ['l09', 'l09'], ['l12', 'l10'], ['l12', 'l12'], ['l14', 'l14'], ...[15, 16, 18, 20].map(i => ['k23', 'l' + i]), ['l22', 'l22']];
ANI.flame3 = [['m04', 'm04'], ['m05', 'm05'], ['m09', 'm09'], ['m16', 'm10'], ['m20', 'm11'], ['m20', 'm12'], ['m16', 'm14'], ['m16', 'm15'], ['m16', 'm16'], ['m20', 'm18'], ['m20', 'm20']];
// 강화 5단계 1타, 2타, 파이널. 5단계 동안 기사가 불꽃에 싸인 그림자 전사로 바뀐다
ANI.dark1 = [['n03', 'n03'], ['n06', 'n04'], ['n06', 'n05'], ['n06', 'n06'], ['n07', 'n07']];
ANI.dark2 = [12, 13, 14, 15, 16, 17, 18].map(i => ['n12', 'n' + i]);
ANI.dark3 = [['n22', 'n22'], ['n23', 'n23'], ...[24, 25, 26, 27, 28, 29].map(i => ['n24', 'n' + i])];
async function mkKnight() {
  const load = async (src, R, pre) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); for (const n of Object.keys(R).sort((a, b) => R[b][3] - R[a][3])) { const [x, y, w, h, , , z = 1] = R[n], d = g.getImageData(x, y, w, h).data; pre === 'x_' || n > 'h' ? addFx(pre + n, w, h, d, .2 * z) : addImg(pre + n, w, h, d, 0, 0, .2); } };
  UIM.src = '%UI_PNG%'; await UIM.decode(); { const [x, y, w, h] = UJ.ninja, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(UIM, x, y, w, h, 0, 0, w, h); addImg('ninja', w, h, g.getImageData(0, 0, w, h).data, w / 2 + 2, h - 10, .193); }
  // 그림 한 장을 통째로 한 그림판(TEXS의 n번째 칸)에 올린다
  const sheet = async (src, n) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); TEXS[n] = [tex(w, h), w, h]; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(g.getImageData(0, 0, w, h).data.buffer)); };
  { const E = /*%FOES_JSON%*/{}; await sheet('%FOES_PNG%', 2); Object.assign(FOEM, E.M); delete E.M; for (const n in E) { const [x, y, w, h, px, py, s] = E[n]; REG['e_' + n] = { x, y, w, h, px, py, s, fx: 2 }; } }
  await load(SL, KX, 'x_'); await load(KN, KR, 'k_'); await load('%COMBO_PNG%', CD.r, 'k_'); await load('%COMBO_SLASH%', CD.x, 'x_'); await load('%FLAME_PNG%', LD.r, 'k_'); await load('%FLAME_FX%', LD.x, 'x_'); for (const D of [CD, LD]) { Object.assign(KR, D.r); Object.assign(KF, D.f); Object.assign(KX, D.x); }
  { const E = /*%SHADOW_JSON%*/{}; await sheet('%SHADOW_PNG%', 3); for (const [t, D, T] of [['k_', E.r, KR], ['x_', E.x, KX]]) for (const n in D) { const [x, y, w, h] = T[n] = D[n]; REG[t + n] = { x, y, w, h, px: 0, py: 0, s: .2, fx: 3 }; if (t === 'k_') KF[n.slice(0, 3)] = []; } } // 5단계 그림자 전사
  { const E = /*%GEAR_JSON%*/{}, im = new Image(); im.src = '%GEAR_PNG%'; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); for (const n in E) { const [x, y, w, h, px, py, z] = E[n]; addFx(n, w, h, g.getImageData(x, y, w, h).data, z, px, py); } } // 꾸미기 장비
  REG.h_iron = { ...REG.k_c00h, px: 320 - KR.c00h[4], py: 205 - KR.c00h[5] }; REG.s_wood = { ...REG.k_a27s };
}
// l=장비, n=프레임, (x, y)=발 위치
function knight(l, n, x, y, dir, o = {}) {
  const q = .2, ln = (o.lean || 0) * RAD, cs = Math.cos(ln), sn = Math.sin(ln), sx = o.sx ?? 1, sy = o.sy ?? 1, c = { c: o.fc || '#ffffff', f: o.f || 0, a: o.a ?? 1 }, hop = o.hop || 0, [H, W2, S2] = KF[n];
  const put = (s, X, Y, e = {}) => { const u = (X - 318) * q * sx, v = (Y - 303) * q * sy; spr(s, x + dir * (u * cs - v * sn), y - hop + u * sn + v * cs, { ...c, flip: dir < 0, sx, sy, ...e, rot: dir * (ln + (e.rot || 0)) }); }, raw = (k, d) => { const r = KR[n + k]; if (r) put('k_' + n + k, r[4], r[5], d ? { d } : {}); };
  const shield = () => { if (l.shield === 'wood') { raw('s'); return; } if (S2 && n !== 'b06') put('s_' + l.shield, S2[0], S2[1], { k: S2[3] / 52, rot: S2[4] * RAD, sx: sx * Math.max(.45, S2[2] / 31) }); };
  const blade = (dx, dy, e) => { if (l.weapon === 'sword') { const r = KR[n + 'w']; if (r) put('k_' + n + 'w', r[4] + dx, r[5] + dy, e); return; } if (!W2) return; const [a, b, e2, f] = W2, L = Math.hypot(e2 - a, f - b); put('w_' + l.weapon, a - (e2 - a) / L * 14 + dx, b - (f - b) / L * 14 + dy, { k: .86, rot: Math.atan2(f - b, e2 - a) + Math.PI / 2, ...e }); };
  // o.glow=[색, 강화 단계]: 단계가 오를수록 무기 둘레의 빛이 두껍고 밝아진다
  const weapon = () => { const G = o.glow; if (G) { const p = .8 + .2 * Math.sin(time * 9); for (let m = G[1] - 1; m > 0; m--) for (let i = 0; i < 8; i++) blade(Math.cos(i * .785) * m * 2.4, Math.sin(i * .785) * m * 2.4, { c: G[0], f: 1, a: p * (m === 1 ? .8 : .16) }); } blade(0, 0, {}); if (G) blade(0, 0, { c: G[0], f: 1, ad: 1, a: .07 * G[1] }); };
  const helm = () => { if (l.helm === 'iron') { raw('h'); return; } const r = H[0] * RAD; if (H.length > 3) { put('h_' + l.helm, H[1], H[2], { rot: r, sx: H[3] ? -sx : sx }); return; } const u = 6, v = 76; put('h_' + l.helm, 310 + H[1] + u * Math.cos(r) - v * Math.sin(r), 120 + H[2] + u * Math.sin(r) + v * Math.cos(r), { rot: r }); };
  if (n[0] === 'n') { // 그림자 전사는 장비 없이 통째로 그린다. o.fx=[불꽃 장면, 진하기], o.step=걷는 박자
    if (o.step === undefined) raw('b'); else { // 두 다리를 엉덩이를 축으로 엇갈려 흔들고, 낮은 발이 땅에 닿도록 몸을 올린다
      const w = Math.sin(o.step), A = [-34 + 34 * w, 26 - 30 * w].map(v => v * RAD), foot = (fx, a) => fx * Math.sin(a) + 62 * Math.cos(a), up = Math.max(foot(-56, A[0]), foot(-34, A[0]), foot(15, A[1]), foot(46, A[1])) - 62, H1 = [307, 241 - up], H2 = [337, 241 - up];
      const leg = (k, [X, Y], a) => { const R = REG['k_n00' + k], r = KR['n00' + k]; R.px = (k === 'l' ? 307 : 337) - r[4]; R.py = 241 - r[5]; put('k_n00' + k, X, Y, { rot: a }); }; leg('r', H2, A[1]); leg('l', H1, A[0]); const r = KR.n00t; put('k_n00t', r[4], r[5] - up);
      if (o.fx) o.fx[2] = -up;
    }
    if (o.fx) { const r = KX[o.fx[0]]; put('x_' + o.fx[0], r[4], r[5] + (o.fx[2] || 0), { f: 0, c: '#ffffff', a: o.fx[1] * c.a }); } return;
  }
  const back = S2 && S2[5]; if (back && l.shield !== 'wood') shield(); raw('c', DYE[l.cape] && [3, DYE[l.cape]]); raw('b', TINT[l.armor] && [l.armor === 'gold' ? 2.4 : 2.2, TINT[l.armor]]); if (back && l.shield === 'wood') shield(); weapon(); helm(); if (!back) shield();
}
// 강한 공격의 칼자국과 흙먼지. 적보다 앞에 그린다
const slash = (n, x, y, tint, a = 1) => { const r = KX[n]; if (r) spr('x_' + n, x + (r[4] - 318) * .2, y + (r[5] - 303) * .2, tint ? { d: [n > 'k' ? 4 : 3, tint] } : { a }); };
