// ===== 주인공 기사: 픽셀바나나로 그린 동작 24가지(art/hero.webp, tools/16-cut-hero.py)를 이어서 움직인다 =====
// ANI의 장면 이름은 칼자국 그림(KX)의 이름이기도 하고, POSE가 장면마다 어느 동작을 얼마나 옮겨 그릴지 알려준다
// 원래 장비는 그림 그대로 쓰고, 꾸미기로 바꾼 부위만 다른 조각으로 갈아 끼운다
// 조각 이름: 동작 + b 몸, w 칼, h 투구, s 방패 / KF: 동작별 투구 [회전, 목 x, y, 좌우], 칼 [날밑, 끝], 방패 [x, y, 반지름, 회전, 뒷면]
const KR = {}, KF = {}, KX = {};
const ANI = { idle: Array.from({ length: 15 }, (_, i) => 'c' + String(i).padStart(2, '0')), walk: Array.from({ length: 15 }, (_, i) => 'd' + (10 + i)), atk: ['a16', 'a17', 'a18', 'a19', 'a20', 'a21', 'a22'], heavy: ['e08', 'e10', 'e12', 'e13', 'e14', 'e15', 'e16', 'e18', 'e20', 'e21', 'e22', 'e23', 'e25'], guard: 'a27', parry: ['a23', 'a24', 'a25', 'a26', 'a27'], hurt: ['b06', 'b08', 'b09', 'b11', 'b12', 'b13', 'b14', 'b15', 'b16', 'b18'] };
// 꾸미기 갑옷은 동작마다 미리 입혀 둔 몸(갑옷:동작), 망토는 등 뒤(c_ 늘어짐, f_ 휘날림)와 목깃(n_)으로 gear/wear.webp에 있다(tools/21-cut-gear.py).
// 낡은 망토는 동작마다 원래 그림에서 떼어 낸 천(none:동작, scarf:동작)이다. 게임이 뜬 뒤 따로 받고, 받기 전에는 원래 갑옷으로 그린다
const WEARJ = /*%WEAR_JSON%*/{}; let worn = 0;
async function loadWear() {
  const im = new Image(); im.src = '%WEAR%'; await im.decode(); const w = im.width, h = im.height; flush(); TEXS[4] = [tex(w, h), w, h]; gl.bindTexture(gl.TEXTURE_2D, TEXS[4][0]);
  const c = document.createElement('canvas'), H = 256; c.width = w; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  for (let y = 0; y < h; y += H) { const k = Math.min(H, h - y); g.clearRect(0, 0, w, H); g.drawImage(im, 0, -y); const d = new Uint8Array(g.getImageData(0, 0, w, k).data.buffer); flush(); gl.bindTexture(gl.TEXTURE_2D, TEXS[4][0]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, k, gl.RGBA, gl.UNSIGNED_BYTE, d); await new Promise(f => setTimeout(f)); }
  for (const n in WEARJ.r) { const [x, y, w, h, px, py, s] = WEARJ.r[n], on = n.includes(':'); REG['b_' + n] = { x, y, w, h, px: on ? 0 : px, py: on ? 0 : py, s: on ? .2 * s : s, fx: 4 }; } worn = 1;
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
const POSE = {};
async function mkKnight() {
  PKM.src = '%PERK_PNG%'; await PKM.decode(); UIM.src = '%UI_PNG%'; await UIM.decode(); { const [x, y, w, h] = UJ.ninja, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(UIM, x, y, w, h, 0, 0, w, h); addImg('ninja', w, h, g.getImageData(0, 0, w, h).data, w / 2 + 2, h - 10, .193); }
  // 그림 한 장을 통째로 한 그림판(TEXS의 n번째 칸)에 올린다
  const sheet = async (src, n, f) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); TEXS[n] = [tex(w, h, f), w, h]; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(g.getImageData(0, 0, w, h).data.buffer)); };
  await Promise.all([bgPut('bg4'), bgPut('f0')]);
  { const E = /*%FOES_JSON%*/{}; await sheet('%FOES_PNG%', 2); Object.assign(FOEM, E.M); delete E.M; for (const n in E) { const [x, y, w, h, px, py, s] = E[n]; REG['e_' + n] = { x, y, w, h, px, py, s, fx: 2 }; } }
  // 픽셀바나나로 그린 칼자국과 폭발(tools/17-cut-fx.py). [x, y, 너비, 높이, 놓을 x, y, 점 크기]
  { const E = /*%FX_JSON%*/{}; await sheet('%FX_PNG%', 3); for (const n in E) { const [x, y, w, h, , , z, f] = KX[n] = E[n], o = { px: 0, w, s: .2 * z, fx: 3, x, py: 0 }; REG['x_' + n] = { ...o, y, h: f }; REG['xf_' + n] = { ...o, y: y + f, h: h - f, py: -f }; } }
  // 픽셀바나나로 새로 그린 주인공(tools/16-cut-hero.py). 예전 장면 이름마다 새 그림과 옮길 거리가 적혀 있다
  { const E = /*%HERO_JSON%*/{}; await sheet('%HERO_PNG%', 6); for (const k in E.r) { const [x, y, w, h, , , z] = KR[k] = E.r[k]; REG['k_' + k] = { x, y, w, h, px: 0, py: 0, s: .2 * z, fx: 6 }; } for (const n in E.f) { KF[n + ':'] = E.f[n]; } for (const k in E.r) if (k.startsWith('dark')) KF[k.slice(0, -1)] = []; Object.assign(POSE, E.p); }
  // 꾸미기 장비는 기울여 그리므로 부드럽게 읽는 그림판(TEXS의 다섯째 칸)에 따로 담는다
  { const E = /*%GEAR_JSON%*/{}; await sheet('%GEAR_PNG%', 5, gl.LINEAR); for (const n in E) { const [x, y, w, h, px, py, s] = E[n]; REG[n] = { x, y, w, h, px, py, s, fx: 5 }; } }
  { const h = KR['stand:h']; REG.h_iron = { ...REG['k_stand:h'], px: (314 - h[4]) / h[6], py: (203 - h[5]) / h[6] }; REG.s_wood = { ...REG['k_guard:s'] }; }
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
  const shield = () => { const d = br * .5; if (l.shield === 'wood') { raw('s', d); return; } if (S2) put((S2[5] ? 't_' : 's_') + l.shield, S2[0], S2[1] + d, { k: S2[3] / (S2[5] ? 47 : 51), rot: S2[4] * RAD, sx: sx * S2[2] / S2[3] / (S2[5] ? .667 : .745) }); };
  const blade = (dx, dy, e) => { if (W2) dy += br * sink(W2[1]); if (l.weapon === 'sword') { const r = KR[n + 'w']; if (r) put('k_' + n + 'w', r[4] + dx, r[5] + dy, e); return; } if (!W2) return; const [a, b, e2, f] = W2, L = Math.hypot(e2 - a, f - b); put('w_' + l.weapon, a - (e2 - a) / L * 14 + dx, b - (f - b) / L * 14 + dy, { rot: Math.atan2(f - b, e2 - a) + Math.PI / 2, ...e }); };
  // o.glow=[색, 강화 단계]: 단계가 오를수록 무기 둘레의 빛이 두껍고 밝아진다
  const weapon = () => { const G = o.glow; if (G) { const p = .8 + .2 * Math.sin(time * 9); for (let m = G[1] - 1; m > 0; m--) for (let i = 0; i < 8; i++) blade(Math.cos(i * .785) * m * 2.4, Math.sin(i * .785) * m * 2.4, { c: G[0], f: 1, a: p * (m === 1 ? .8 : .16) }); } blade(0, 0, {}); if (G) blade(0, 0, { c: G[0], f: 1, ad: 1, a: .07 * G[1] }); volt(); };
  const helm = () => { if (l.helm === 'iron') { raw('h', br); return; } const r = H[0] * RAD; if (H.length > 3) { put('h_' + l.helm, H[1], H[2] + br, { rot: r, sx: H[3] ? -sx : sx }); return; } const u = 6, v = 76; put('h_' + l.helm, 310 + H[1] + u * Math.cos(r) - v * Math.sin(r), 120 + br + H[2] + u * Math.sin(r) + v * Math.cos(r), { rot: r }); };
  const pt = (X, Y) => { const u = (X + mx - 318) * q * sx, v = (Y + my - 303) * q * sy; return [x + dir * (u * cs - v * sn), y - hop + u * sn + v * cs]; };
  // 번개 건틀릿은 주먹에서 칼 길이만큼 번개가 뻗는다
  const volt = () => { if (l.weapon !== 'volt' || !W2 || o.f) return; const [ax, ay] = pt(W2[0], W2[1] + br * sink(W2[1])), [bx, by] = pt(W2[2], W2[3] + br * sink(W2[1])), T = Math.floor(time * 16); for (let j = 0; j < 2; j++) { let u = ax, v = ay; for (let i = 1; i <= 5; i++) { const w = (6 - i) * .42 * Z * (Math.sin((T + j * 7) * 12.9 + i * 78.2) * 1.6), nx = (by - ay), ny = -(bx - ax), L = Math.hypot(nx, ny) || 1, X = ax + (bx - ax) * i / 5 + nx / L * w, Y = ay + (by - ay) * i / 5 + ny / L * w; line(u, v, X, Y, (2.4 - i * .3) * Z, '#3f9cf0', .5, 1); line(u, v, X, Y, (1.1 - i * .12) * Z, '#eaffff', .95); u = X; v = Y; } } };
  // 망토: k=c 등에 늘어짐, f 휘날림, n 목깃. 목 자리에 매달려 가슴과 함께 숨쉰다
  const cape = k => { const [X, Y, R, F] = WEARJ.n[p]; if (l.cape === 'none') { const s = (k === 'n' ? 'scarf:' : 'none:') + p, r = WEARJ.r[s]; if (r) put('b_' + s, r[4], r[5] + br); } else put('b_' + k + '_' + l.cape, X, Y + br, { rot: R * RAD * (k === 'n' ? 1 : .6) + (k === 'c' ? .27 + .025 * Math.sin(time * 1.7) : 0), sx: F ? -sx : sx }); };
  if (n.startsWith('dark')) { // 5단계 검은 기사는 장비를 바꿔 입지 않고 두 주먹에 흰 불꽃이 붙는다. o.step=걷는 박자
    if (o.step !== undefined) { const w = Math.floor(o.step / 1.571) % 4; n = ['dark-walk-a:', 'dark-idle:', 'dark-walk-b:', 'dark-idle:'][w]; my -= w % 2 * 3; }
    const [A, B, la, lb] = ARMS[armPose(n)], P2 = (X, Y) => pt(X, Y + br * .5), on = !o.f && c.a > .5, fist = L => { const [u, v] = P2(...L[2]); spr('glow', u, v, { mid: 1, k: Z * (.36 + .03 * Math.sin(time * 7 + u)), c: '#cfe0ff', a: .7, ad: 1 }); };
    // 등 뒤를 살짝 어둡게 해 밝은 배경에서도 빛이 하얗게 보인다
    if (on) { const [u, v] = P2(314, 165); spr('glow', u, v, { mid: 1, k: Z * 1.75, c: '#0a1030', f: 1, a: .55 }); curtain([A[2], A[1], A[0]], 30, 215, -.34 - la, 0, .95, P2, Z); curtain([B[0], B[1], B[2]], 30, 215, .34 - lb, 3, .95, P2, Z); curtain([A[0], [296, 172], [340, 172], B[0]], 26, 300, 0, 6, .8, P2, Z); }
    torso('k_' + n + 'b', KR[n + 'b'][4], KR[n + 'b'][5]); if (on) { fist(A); fist(B); curtain(A, 20, 62, -.1 - la, 9, .8, P2, Z); curtain(B, 20, 62, .1 - lb, 12, .8, P2, Z); } return;
  }
  const back = S2 && S2[5], p = n.slice(0, -1), over = p === 'spin-back', fly = p === 'stand' || p === 'guard' ? 'c' : 'f';
  if (!worn || l.armor === 'leather' && l.cape === 'none') torso('k_' + n + 'b', KR[n + 'b'][4], KR[n + 'b'][5]); else { const r = WEARJ.r[l.armor + ':' + p]; if (!over) cape(fly); torso('b_' + l.armor + ':' + p, r[4], r[5]); cape(over ? fly : 'n'); }
  if (back) shield(); weapon(); helm(); if (!back) shield();
}
// 강한 공격의 칼자국과 흙먼지. 적보다 앞에 그린다
// 5단계(n)의 이펙트는 5a-blast.js가 따로 크게 그리므로 여기서는 그리지 않는다. 두 번 겹치면 화면이 정신없다
// 칼자국은 기사를 가리지 않게 뒤에 그리고, 몸을 감는 고리와 바닥 이펙트는 앞부분(front)만 기사 앞에 그린다
const slash = (front, n, x, y, tint, a = 1) => { const r = n[0] !== 'n' && KX[n]; if (r && (front ? r[7] < r[3] : r[7])) spr((front ? 'xf_' : 'x_') + n, x + (r[4] - 318) * .2, y + (r[5] - 303) * .2, tint ? { d: [n > 'k' ? 4 : 3, tint] } : { a }); };
