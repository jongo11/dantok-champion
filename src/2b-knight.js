// ===== 주인공 기사: GIF 네 개에서 뽑은 프레임(art/knight.webp)을 이어서 움직인다 =====
const KN = '%KNIGHT_PNG%', KR = /*%KNIGHT_JSON%*/{}; // 프레임: [그림 안의 x, y, 너비, 높이, GIF 안의 x, y]
const seq = (c, a, n) => Array.from({ length: n }, (_, i) => c + String(a + i).padStart(2, '0'));
const ANI = { idle: seq('c', 0, 15), walk: seq('d', 10, 15), atk: seq('a', 16, 7), guard: 'a27', parry: seq('a', 23, 5), hurt: ['b06', 'b08', 'b09', 'b11', 'b12', 'b13', 'b14', 'b15', 'b16', 'b18'] };
const at = (L, k) => L[Math.max(0, Math.min(L.length - 1, Math.floor(k)))], loopAt = (L, k) => L[Math.floor(k) % L.length];
async function mkKnight() {
  const im = new Image(); im.src = KN; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  for (const n of Object.keys(KR).sort((a, b) => KR[b][3] - KR[a][3])) { const [x, y, w, h, u, v] = KR[n]; addImg('k_' + n, w, h, g.getImageData(x, y, w, h).data, 318 - u, 303 - v, .2); } // 기준점은 두 발 사이
}
// n=프레임, (x, y)=발 위치
const knight = (n, x, y, dir, o = {}) => spr('k_' + n, x, y - (o.hop || 0), { c: o.fc || '#ffffff', f: o.f || 0, a: o.a ?? 1, flip: dir < 0, rot: dir * (o.lean || 0) * RAD, sx: o.sx ?? 1, sy: o.sy ?? 1 });
