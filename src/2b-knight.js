// ===== 주인공 기사: 픽셀바나나로 그린 동작 24가지(art/hero.webp, tools/16-cut-hero.py)를 이어서 움직인다 =====
// ANI의 장면 이름은 칼자국 그림(KX)의 이름이기도 하고, POSE가 장면마다 어느 동작을 얼마나 옮겨 그릴지 알려준다
// 원래 장비는 그림 그대로 쓰고, 꾸미기로 바꾼 부위만 다른 조각으로 갈아 끼운다
// 조각 이름: 동작 + b 몸, w 칼, h 투구, s 방패 / KF: 동작별 투구 [회전, 목 x, y, 좌우], 칼 [날밑, 끝], 방패 [x, y, 반지름, 회전, 뒷면]
const KR = {}, KF = {}, KX = {};
const ANI = { idle: Array.from({ length: 15 }, (_, i) => 'c' + String(i).padStart(2, '0')), walk: Array.from({ length: 15 }, (_, i) => 'd' + (10 + i)), atk: ['a16', 'a17', 'a18', 'a19', 'a20', 'a21', 'a22'], heavy: ['e08', 'e10', 'e12', 'e13', 'e14', 'e15', 'e16', 'e18', 'e20', 'e21', 'e22', 'e23', 'e25'], guard: 'a27', parry: ['a23', 'a24', 'a25', 'a26', 'a27'], hurt: ['b06', 'b08', 'b09', 'b11', 'b12', 'b13', 'b14', 'b15', 'b16', 'b18'] };
// 갑옷이나 망토, 투구, 무기, 방패를 하나라도 바꾸면 몸과 망토를 부위 지도(art/hero.webp에 함께 있음) 위에 새로 칠해 쓴다. 처음 그려질 때 한 장면씩 칠해 그림판(TEXS의 넷째 칸)에 올린다
const hexs = s => s.split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
const TINT = { // m 쇠판, l 가죽, t 쇠판 아래 테, 모두 어두운 색부터
  leather: { m: hexs('0e0c14 3a3c4a 6c7484 9aa6b6 d4dee8'), l: hexs('140a08 4a2a1c 7e5032 a8744a d8ac78'), t: hexs('3a3c4a 9aa6b6 d4dee8') },
  steel: { m: hexs('0c0e16 34425a 7488a4 b4c4da eef4fc'), l: hexs('140c08 4a2c1a 80502c b07c48 e0b880'), t: hexs('5a3410 c88a24 ffd45a') },
  blue: { m: hexs('080c20 16306e 2c5cc0 5490ec b4dcff'), l: hexs('140c08 4a2c1a 80502c b07c48 e0b880'), t: hexs('5a3410 d09428 ffdc68') },
  crimson: { m: hexs('16060a 5a0e18 a81e28 e04a3c ffa07a'), l: hexs('10060a 38101a 641c26 943038 c86058'), t: hexs('4e280c b87a24 f8c456') },
  shadow: { m: hexs('08060e 1e1a2e 3a3452 5e5680 a49cd0'), l: hexs('0a0614 28184a 4a2a86 7848c4 b894ff'), t: hexs('2c1458 7434c8 c884ff') },
  gold: { m: hexs('1a0c06 744010 cc8a1e f6c444 fff4b8'), l: hexs('1a0808 5e1418 9c2824 cc4c34 f09468'), t: hexs('7a4210 ffd860 fffbe0') },
  ranger: { m: hexs('100a06 40281a 74482a a4703e d8aa70'), l: hexs('08100a 1e3a1e 366a2e 5c9a40 a0d070'), t: hexs('241408 503018 8a6038') },
  holy: { m: hexs('101c38 4a78b0 9cc8ec dcf2ff ffffff'), l: hexs('0a1c3c 20508c 3c88c8 78c8f0 d0f8ff'), t: hexs('6a4414 dca43c ffec9c') }
};
const DYE = { // c 천, p 무늬, t 끝단
  none: { c: hexs('18080c 541418 962c28 c8483a e8785a') },
  red: { c: hexs('18060a 6a0c18 c02028 f0503c ffa078') }, navy: { c: hexs('080c1e 14306a 2854ac 4c84e0 a0c8ff') }, green: { c: hexs('08140c 16441e 2c7438 58ac4c acdc80') }, royal: { c: hexs('10061e 401a70 7034b4 a464e8 dcacff') }, night: { c: hexs('08060e 201e36 3e3862 645c90 a8a4cc') }, white: { c: hexs('1c1824 787078 bcb4a8 ece4d0 ffffff') },
  fur: { c: hexs('14100e 46382e 7a6656 ac9884 e4d6c4'), p: 'fur' }, azure: { c: hexs('080c24 142e78 2450bc 4882ec a8d0ff'), t: hexs('6a4010 dca038 ffe48a') }, hood: { c: hexs('08140a 1c4a1c 3a8030 6cb44c b8e488'), t: hexs('0c2410 1e4c20 306c2c') }, ghost: { c: hexs('08080e 1c1c28 34323e 4c4856 787486'), p: 'ghost' },
  star: { c: hexs('08061c 1a1650 2e2888 4c3cbc 8878ec'), p: 'star', t: hexs('585878 b0b4d4 f0f4ff') }, scale: { c: hexs('180608 6a1210 b42a1c e85c2c ffb05c'), p: 'scale' }, wing: { c: hexs('24344c 6c98c4 a8d4f0 e0f6ff ffffff'), t: hexs('7a5018 e4b048 fff0ac') }
};
const BM = {}, rampAt = (R, v) => { const k = cl(v, 0, .999) * (R.length - 1), i = k | 0, f = k - i; return R[i].map((c, j) => c + (R[i + 1][j] - c) * f); }; let HMG = null, wx = 1, wy = 1, wh = 0;
const WEAR = 2048, worn = new Set(), FURV = [.1, .02, -.1, -.02, .06];
// 장면 n의 몸을 갑옷 A와 망토 C의 색으로 칠한 그림의 이름을 돌려준다
function wear(n, A, C) {
  const nm = 'b_' + n + ':' + A + ':' + C; if (REG[nm]) return nm; const [sx, sy, w, h, ox, oy, dz = 1] = BM[n], d = HMG.getImageData(sx, sy, w, h).data, o = new Uint8Array(d.length), T = TINT[A], D = DYE[C];
  const step = v => (Math.floor(v * 7) + .5) / 7, L = []; for (let i = 0; i < 16; i++) { const v = i / 15, q = step(v); L.push([rampAt(T.m, q), rampAt(T.l, q * .95), rampAt(T.t, .3 + q * .7), D.t ? rampAt(D.t, .3 + q * .75) : null]); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (!d[i + 3]) continue; const k = Math.round(d[i] / 24), g = Math.round(d[i + 1] / 17); let c;
    if (k === 1) c = [20, 15, 24]; else if (k === 2) c = L[g][0]; else if (k === 3) c = L[g][1]; else if (k === 6) c = L[g][2]; else if (k === 7 && D.t) c = L[g][3];
    else { let v = g / 15; const X = Math.round(x * dz + ox), Y = Math.round(y * dz + oy), e = d[i + 2] / 4; // 천
      if (D.p === 'fur') { const q = Math.floor((Y + X * .5) / 7), u = ((X - Y * .4 + q * 5) % 9 + 9) % 9; v += u < 2 ? -.2 : FURV[(q % 5 + 5) % 5]; } else if (D.p === 'scale') { const q = Math.floor(Y / 9), u = ((X + (q & 1) * 6) % 12 + 12) % 12 - 5.5, z = Y - q * 9; const a = z + u * u / 9; v = v * .85 + (a > 7.4 && a < 9 ? -.24 : a > 4 && a <= 7.4 ? .12 : 0); } else v = v * .35 + step(v) * .65;
      c = rampAt(D.c, v); if (D.p === 'ghost') { const f = e + 5 * Math.sin(X * .33) + 4 * Math.sin(X * .13 + 1); if (f < 17) c = f < 6 ? [200, 255, 255] : f < 11 ? [84, 222, 248] : [36, 128, 208]; } if (D.p === 'star') { const q = Math.floor(X / 13), r = Math.floor(Y / 13), s = Math.abs(q * 73 ^ r * 151) % 5, dx = Math.abs(X - q * 13 - 3 - s), dy = Math.abs(Y - r * 13 - 9 + s); if (s < 3 && e > 3 && (dx + dy < 1 || s < 1 && dx * dy < 1 && dx + dy < 3)) c = [255, 255, 255]; } }
    o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255;
  }
  if (!TEXS[4]) TEXS[4] = [tex(WEAR, WEAR), WEAR, WEAR]; if (wx + w + 1 > WEAR) { wx = 1; wy += wh + 1; wh = 0; } if (wy + h + 1 > WEAR) { flush(); for (const k of worn) delete REG[k]; worn.clear(); wx = wy = 1; wh = 0; }
  gl.bindTexture(gl.TEXTURE_2D, TEXS[4][0]); gl.texSubImage2D(gl.TEXTURE_2D, 0, wx, wy, w, h, gl.RGBA, gl.UNSIGNED_BYTE, o); REG[nm] = { x: wx, y: wy, w, h, px: 0, py: 0, s: .2 * dz, fx: 4 }; worn.add(nm); wx += w + 1; wh = Math.max(wh, h); return nm;
}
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
// 강화 5단계 1타, 2타, 파이널. 5단계 동안 기사가 칼을 놓고 흰 불꽃을 두른 주먹으로 싸운다
ANI.fist1 = [['n05'], ['n06'], ...['n07', 'n08', 'n09', 'n10'].map(n => [n, n])];
ANI.fist2 = [11, 12, 13, 14, 15, 16, 17].map(i => ['n' + i, 'n' + i]);
ANI.fist3 = [['n16'], ['n17'], ...Array(11).fill(['n27']), ['n29']];
ANI.fistIdle = [55, 56, 57, 58, 59, 58, 57, 56].map(i => 'n' + i);
ANI.fistGuard = ['n37', 'n50', 'n51']; // 두 주먹을 앞에 모아 막는다. 막은 순간의 폭발은 5a-blast.js의 guardBlast가 그린다
const POSE = {}, HEROM = new Image();
async function mkKnight() {
  PKM.src = '%PERK_PNG%'; await PKM.decode(); UIM.src = '%UI_PNG%'; await UIM.decode(); { const [x, y, w, h] = UJ.ninja, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(UIM, x, y, w, h, 0, 0, w, h); addImg('ninja', w, h, g.getImageData(0, 0, w, h).data, w / 2 + 2, h - 10, .193); }
  // 그림 한 장을 통째로 한 그림판(TEXS의 n번째 칸)에 올린다
  const sheet = async (src, n, f) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); TEXS[n] = [tex(w, h, f), w, h]; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(g.getImageData(0, 0, w, h).data.buffer)); };
  await sheet('%BG_PNG%', 1); mkMaps(/*%BG_JSON%*/{});
  { const E = /*%FOES_JSON%*/{}; await sheet('%FOES_PNG%', 2); Object.assign(FOEM, E.M); delete E.M; for (const n in E) { const [x, y, w, h, px, py, s] = E[n]; REG['e_' + n] = { x, y, w, h, px, py, s, fx: 2 }; } }
  // 픽셀바나나로 그린 칼자국과 폭발(tools/17-cut-fx.py). [x, y, 너비, 높이, 놓을 x, y, 점 크기]
  { const E = /*%FX_JSON%*/{}; await sheet('%FX_PNG%', 3); for (const n in E) { const [x, y, w, h, , , z, f] = KX[n] = E[n], o = { px: 0, w, s: .2 * z, fx: 3, x, py: 0 }; REG['x_' + n] = { ...o, y, h: f }; REG['xf_' + n] = { ...o, y: y + f, h: h - f, py: -f }; } }
  // 픽셀바나나로 새로 그린 주인공(tools/16-cut-hero.py). 예전 장면 이름마다 새 그림과 옮길 거리가 적혀 있다
  { const E = /*%HERO_JSON%*/{}; await sheet('%HERO_PNG%', 6); for (const k in E.r) { const [x, y, w, h, , , z] = KR[k] = E.r[k]; REG['k_' + k] = { x, y, w, h, px: 0, py: 0, s: .2 * z, fx: 6 }; } for (const n in E.f) { KF[n + ':'] = E.f[n]; BM[n + ':'] = E.m[n]; } for (const k in E.r) if (k.startsWith('dark')) KF[k.slice(0, -1)] = []; Object.assign(POSE, E.p); HEROM.src = '%HERO_PNG%'; await HEROM.decode(); }
  // 꾸미기 장비는 기울여 그리므로 부드럽게 읽는 그림판(TEXS의 다섯째 칸)에 따로 담는다
  { const E = /*%GEAR_JSON%*/{}; await sheet('%GEAR_PNG%', 5, gl.LINEAR); for (const n in E) { const [x, y, w, h, px, py, s] = E[n]; REG[n] = { x, y, w, h, px, py, s, fx: 5 }; } }
  { const c = document.createElement('canvas'); c.width = HEROM.width; c.height = HEROM.height; HMG = c.getContext('2d', { willReadFrequently: true }); HMG.drawImage(HEROM, 0, 0); const h = KR['stand:h']; REG.h_iron = { ...REG['k_stand:h'], px: (314 - h[4]) / h[6], py: (203 - h[5]) / h[6] }; REG.s_wood = { ...REG['k_guard:s'] }; }
}
// 5단계: 두 팔(손끝~어깨)에서 하얀 빛줄기가 오로라 커튼처럼 솟아 일렁인다. ARMS=동작마다 [어깨, 팔꿈치, 주먹] 둘, 뻗은 팔의 빛이 뒤로 눕는 정도 둘
const ARMS = { idle: [[[273, 188], [256, 216], [251, 250]], [[362, 192], [368, 222], [375, 250]], 0, 0], punch: [[[273, 188], [257, 216], [268, 240]], [[352, 196], [386, 199], [424, 207]], .15, .5], hook: [[[270, 176], [250, 200], [234, 222]], [[376, 174], [404, 196], [354, 212]], .1, .15], guard: [[[273, 188], [293, 220], [333, 192]], [[377, 216], [376, 200], [372, 180]], 0, 0], final: [[[273, 188], [245, 220], [230, 250]], [[362, 196], [400, 202], [444, 213]], .2, .55] };
const armPose = n => { const p = n.slice(5, -1); return p.startsWith('walk') ? 'idle' : ARMS[p] ? p : 'idle'; };
const wave3 = (s, t) => cl(.5 + (Math.sin(s * 9 - t * 1.6) + .7 * Math.sin(s * 21 + t * 2.3) + .5 * Math.sin(s * 43 - t * 3.4)) / 3.6, 0, 1);
const along = (L, s) => { const q = s * (L.length - 1), i = Math.min(L.length - 2, q | 0), f = q - i; return [L[i][0] + (L[i + 1][0] - L[i][0]) * f, L[i][1] + (L[i + 1][1] - L[i][1]) * f]; };
// L=빛이 솟는 줄, M=빛줄기 수, len=높이(그림 점), lean=눕는 정도, pw=밝기. pt는 그림 자리를 화면 자리로 바꾼다
function curtain(L, M, len, lean, seed, pw, pt, Z) {
  const t = time, u = .24 * Z; let ox, oy;
  for (let i = 0; i <= M; i++) {
    const s = i / M, v = wave3(s + seed, t), w = wave3(s * 1.7 + seed + 5, t * .8), [a, b] = along(L, s), [x, y] = pt(a + Math.sin(s * 7 + t * 1.5 + seed) * 3, b + Math.sin(s * 11 - t * 1.9 + seed) * 2), h = len * .2 * Z * (.3 + .9 * v * (.4 + .8 * w)), k = pw * (.18 + .82 * v * v), W = (i % 4 ? 1.3 : 2.4) * u, m = h * .38, ln = lean * (.45 + .9 * Math.abs(a - 318) / 60) + (lean ? 0 : (a - 318) / 260), d1 = ln * m + Math.sin(t * .9 + s * 5) * .6, d2 = ln * h * 1.3 + Math.sin(t * .9 + s * 5) * 1.6;
    const ray = (x0, y0, x1, y1, w0, w1, c0, a0, c1, a1) => quad([x1 - w1, y1, x1 + w1, y1, x0 + w0, y0, x0 - w0, y0], DOT, c1, a1, 1, 1, c0, a0);
    ray(x, y, x + d1, y - m, W, W, '#ffffff', k, '#c4dcff', k * .62); ray(x + d1, y - m, x + d2, y - h, W, W * .6, '#c4dcff', k * .62, '#5a86ff', 0); ray(x, y + 1.6 * Z, x, y, W * .5, W, '#9cc0ff', 0, '#ffffff', k); ray(x, y, x + d1 * 1.2, y - m * 1.3, W * 5, W * 6, '#9dbcff', k * .2, '#5a86ff', 0);
    if (i) { line(ox, oy, x, y, 3.2 * Z, '#8fb4ff', .16 * pw, 1); line(ox, oy, x, y, .9 * Z, '#ffffff', pw * (.35 + .5 * v), 1); } ox = x; oy = y;
  }
}
// 숨쉬기: 서 있는 장면마다 머리와 가슴이 내려앉는 점 수(0~4). 다리와 발은 움직이지 않는다
const breath = n => n[0] === 'c' ? Math.round(2 - 2 * Math.cos(+n.slice(1) / 15 * 6.283)) : n > 'n55' && n < 'n60' ? +n.slice(1) - 55 : 0;
const HIP = 268, NECK = 208, sink = Y => cl((HIP - Y) / (HIP - NECK), 0, 1); // 골반 아래는 0, 목 위는 1만큼 내려앉는다
// l=장비, n=프레임, (x, y)=발 위치, o.k=크기
function knight(l, n, x, y, dir, o = {}) {
  let mx = 0, my = 0, br = 0; if (POSE[n]) { const P = POSE[n]; br = o.lean || o.step !== undefined ? 0 : breath(n) * 1.2; mx = P[1]; my = P[2]; n = P[0] + ':'; }
  const Z = o.k || 1, q = .2 * Z, ln = (o.lean || 0) * RAD, cs = Math.cos(ln), sn = Math.sin(ln), sx = o.sx ?? 1, sy = o.sy ?? 1, c = { c: o.fc || '#ffffff', f: o.f || 0, a: o.a ?? 1 }, hop = o.hop || 0, [H, W2, S2] = KF[n];
  const put = (s, X, Y, e = {}) => { const u = (X + mx - 318) * q * sx, v = (Y + my - 303) * q * sy; spr(s, x + dir * (u * cs - v * sn), y - hop + u * sn + v * cs, { ...c, flip: dir < 0, sx, sy, ...e, k: (e.k || 1) * Z, rot: dir * (ln + (e.rot || 0)) }); }, raw = (k, d = 0) => { const r = KR[n + k]; if (r) put('k_' + n + k, r[4], r[5] + d); };
  // 숨쉴 때 몸통은 세 토막(목 위, 가슴과 배, 골반 아래)으로 나눠 가운데만 눌러 그린다
  const torso = (s, X, Y) => { const r = REG[s], z = r.s / .2; if (!br) { put(s, X, Y); return; } const row = v => cl(Math.round((v - Y) / z + r.py), 0, r.h), a = row(NECK), b = row(HIP), m = Math.round(br / z), part = (i, j, at, dy, f = 1) => { if (j <= i) return; REG._cut = { ...r, y: r.y + i, h: j - i, py: at - i }; put('_cut', X, Y + (at - r.py + dy) * z, { sy: sy * f }); }; part(b, r.h, b, 0); part(a, b, b, 0, (b - a - m) / (b - a)); part(0, a, a, m); };
  const shield = () => { const d = br * .5; if (l.shield === 'wood') { raw('s', d); return; } if (S2) put((S2[5] ? 't_' : 's_') + l.shield, S2[0], S2[1] + d, { k: S2[3] / 51, rot: S2[4] * RAD, sx: sx * Math.max(.42, S2[2] / 34) }); };
  const blade = (dx, dy, e) => { if (W2) dy += br * sink(W2[1]); if (l.weapon === 'sword') { const r = KR[n + 'w']; if (r) put('k_' + n + 'w', r[4] + dx, r[5] + dy, e); return; } if (!W2) return; const [a, b, e2, f] = W2, L = Math.hypot(e2 - a, f - b); put('w_' + l.weapon, a - (e2 - a) / L * 14 + dx, b - (f - b) / L * 14 + dy, { rot: Math.atan2(f - b, e2 - a) + Math.PI / 2, ...e }); };
  // o.glow=[색, 강화 단계]: 단계가 오를수록 무기 둘레의 빛이 두껍고 밝아진다
  const weapon = () => { const G = o.glow; if (G) { const p = .8 + .2 * Math.sin(time * 9); for (let m = G[1] - 1; m > 0; m--) for (let i = 0; i < 8; i++) blade(Math.cos(i * .785) * m * 2.4, Math.sin(i * .785) * m * 2.4, { c: G[0], f: 1, a: p * (m === 1 ? .8 : .16) }); } blade(0, 0, {}); if (G) blade(0, 0, { c: G[0], f: 1, ad: 1, a: .07 * G[1] }); volt(); };
  const helm = () => { if (l.helm === 'iron') { raw('h', br); return; } const r = H[0] * RAD; if (H.length > 3) { put('h_' + l.helm, H[1], H[2] + br, { rot: r, sx: H[3] ? -sx : sx }); return; } const u = 6, v = 76; put('h_' + l.helm, 310 + H[1] + u * Math.cos(r) - v * Math.sin(r), 120 + br + H[2] + u * Math.sin(r) + v * Math.cos(r), { rot: r }); };
  const pt = (X, Y) => { const u = (X + mx - 318) * q * sx, v = (Y + my - 303) * q * sy; return [x + dir * (u * cs - v * sn), y - hop + u * sn + v * cs]; };
  // 번개 건틀릿은 주먹에서 칼 길이만큼 번개가 뻗는다
  const volt = () => { if (l.weapon !== 'volt' || !W2 || o.f) return; const [ax, ay] = pt(W2[0], W2[1] + br * sink(W2[1])), [bx, by] = pt(W2[2], W2[3] + br * sink(W2[1])), T = Math.floor(time * 16); for (let j = 0; j < 2; j++) { let u = ax, v = ay; for (let i = 1; i <= 5; i++) { const w = (6 - i) * .42 * Z * (Math.sin((T + j * 7) * 12.9 + i * 78.2) * 1.6), nx = (by - ay), ny = -(bx - ax), L = Math.hypot(nx, ny) || 1, X = ax + (bx - ax) * i / 5 + nx / L * w, Y = ay + (by - ay) * i / 5 + ny / L * w; line(u, v, X, Y, (2.4 - i * .3) * Z, '#3f9cf0', .5, 1); line(u, v, X, Y, (1.1 - i * .12) * Z, '#eaffff', .95); u = X; v = Y; } } };
  // 천사 날개는 목 자리에 붙는다
  const back2 = (id, w) => { const r = (H[0] || 0) * RAD, f = H.length > 3 && H[3] ? -1 : 1; put('m_' + id, ...(H.length > 3 ? [H[1], H[2] + 6 + br] : [306 + H[1], 203 + H[2] + br]), { rot: r * .6, sx: sx * f * w }); };
  if (n.startsWith('dark')) { // 5단계 검은 기사는 장비를 바꿔 입지 않고 두 주먹에 흰 불꽃이 붙는다. o.step=걷는 박자
    if (o.step !== undefined) { const w = Math.floor(o.step / 1.571) % 4; n = ['dark-walk-a:', 'dark-idle:', 'dark-walk-b:', 'dark-idle:'][w]; my -= w % 2 * 3; }
    const [A, B, la, lb] = ARMS[armPose(n)], P2 = (X, Y) => pt(X, Y + br * .5), on = !o.f && c.a > .5, fist = L => { const [u, v] = P2(...L[2]); spr('glow', u, v, { mid: 1, k: Z * (.36 + .03 * Math.sin(time * 7 + u)), c: '#cfe0ff', a: .7, ad: 1 }); };
    // 등 뒤를 살짝 어둡게 해 밝은 배경에서도 빛이 하얗게 보인다
    if (on) { const [u, v] = P2(314, 165); spr('glow', u, v, { mid: 1, k: Z * 1.75, c: '#0a1030', f: 1, a: .55 }); curtain([A[2], A[1], A[0]], 30, 215, -.34 - la, 0, .95, P2, Z); curtain([B[0], B[1], B[2]], 30, 215, .34 - lb, 3, .95, P2, Z); curtain([A[0], [296, 172], [340, 172], B[0]], 26, 300, 0, 6, .8, P2, Z); }
    torso('k_' + n + 'b', KR[n + 'b'][4], KR[n + 'b'][5]); if (on) { fist(A); fist(B); curtain(A, 20, 62, -.1 - la, 9, .8, P2, Z); curtain(B, 20, 62, .1 - lb, 12, .8, P2, Z); } return;
  }
  const back = S2 && S2[5], own = l.armor === 'leather' && l.cape === 'none' && l.helm === 'iron' && l.weapon === 'sword' && l.shield === 'wood';
  if (l.cape === 'wing') back2('wing', 1 + Math.sin(time * 3) * .04); if (own) torso('k_' + n + 'b', KR[n + 'b'][4], KR[n + 'b'][5]); else torso(wear(n, l.armor, l.cape), BM[n][4], BM[n][5]);
  if (back) shield(); weapon(); helm(); if (!back) shield();
}
// 강한 공격의 칼자국과 흙먼지. 적보다 앞에 그린다
// 5단계(n)의 이펙트는 5a-blast.js가 따로 크게 그리므로 여기서는 그리지 않는다. 두 번 겹치면 화면이 정신없다
// 칼자국은 기사를 가리지 않게 뒤에 그리고, 몸을 감는 고리와 바닥 이펙트는 앞부분(front)만 기사 앞에 그린다
const slash = (front, n, x, y, tint, a = 1) => { const r = n[0] !== 'n' && KX[n]; if (r && (front ? r[7] < r[3] : r[7])) spr((front ? 'xf_' : 'x_') + n, x + (r[4] - 318) * .2, y + (r[5] - 303) * .2, tint ? { d: [n > 'k' ? 4 : 3, tint] } : { a }); };
