// ===== 맵: 픽셀바나나로 그린 옆모습 배경(tools/19-cut-bg.py). 먼 하늘(f0~, 천천히 흐름)과 가까운 성벽·바닥(bg0~) 두 겹 =====
// 가까운 겹은 288×380 크기로 가로가 이어지고, 발이 닿는 높이는 y=192다. tor=횃불이 타는 자리
const BW = 288, BH = 380, FH = 200, STG = [
  { n: '무너진 성벽', tor: [[17, 114, 1], [273, 114, 1]] },
  { n: '잿빛 묘지', tor: [[36, 81, 1], [86, 84, 1], [231, 86, 1]], fog: '#a9c9c0' },
  { n: '얼어붙은 관문', tor: [[70.5, 112.5], [217.5, 112.5]], snow: 1 },
  { n: '마왕의 성', tor: [[72, 107.5], [167.5, 107.5], [264, 107.5]], lava: 1 },
  { n: '첫 화면', tor: [[82.5, 128.5], [205, 128.5]] },
  { n: '독안개 늪', tor: [[7, 124], [227.5, 124], [279, 124]], fog: '#a8d060' },
  { n: '수정 동굴', tor: [], mote: '#b8f4ff' },
  { n: '모래의 신전', tor: [[6, 121], [218, 121]], sand: 1 },
  { n: '천공의 성채', tor: [[98, 125], [191.5, 125]], mote: '#fff0c0' }];
const ROAD = [0, 1, 5, 2, 6, 7, 3, 8]; // 보스를 잡을 때마다 넘어가는 배경의 차례
// 배경은 한 장씩 따로 받아 쓴다(bg/*.webp). 그림은 BIM에 모아 두고, 그래픽 메모리에는 지금 쓰는 배경과 다음 배경만 올린다
const BIM = {}, bgSky = /*%BG_SKY%*/[], bgOn = n => !!REG[n], BGU = /*%BG_SRC%*/{}, farOf = i => 'f' + (i === 4 ? 0 : i);
bgSky.forEach((c, i) => STG[i].sky = c); /* 먼 겹 위쪽 빈 곳의 색 */
const bgImg = n => BIM[n] || (BIM[n] = (async () => { const im = new Image(); im.src = BGU[n]; await im.decode(); return im; })().catch(() => { delete BIM[n]; return null; }));
const bgPut = async n => { try { const im = await bgImg(n); if (!im || REG[n]) return; const k = (n[0] === 'f' ? 30 : 20) + +n.slice(-1), w = im.width, h = im.height, t = tex(1, 1, gl.LINEAR); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); TEXS[k] = [t, w, h]; REG[n] = { x: 0, y: 0, w, h, px: w / 2, py: h, s: BW / w, fx: k }; } catch (e) { } }; // 한 장이 실패해도 게임은 계속된다
// i번 배경과 다음 배경을 올리고 나머지는 내린다. 첫 화면(4번과 0번)은 늘 남긴다
let bgNow = -1; const bgUse = i => { if (i === bgNow) return; bgNow = i; const j = ROAD[(ROAD.indexOf(i) + 1) % ROAD.length], keep = new Set([4, 0, i, j].flatMap(k => ['bg' + k, farOf(k)])); for (const n in BGU) if (keep.has(n)) bgPut(n); else if (REG[n]) { flush(); gl.deleteTexture(TEXS[REG[n].fx][0]); delete REG[n]; } };
for (let i = 0; i < 3; i++) mkArt('fl' + i, 12, 17, 6, 15, a => { const t = [[6, 0], [8, 1.6], [4.4, .8]][i]; a.poly([[1, 11], [2.4, 6], t, [9.6, 6], [11, 11], [8.4, 16], [3.6, 16]], '#d8481e', { flat: 1 }); a.poly([[3, 12], [4, 8], [t[0], 4], [8, 8], [9, 12], [7, 16], [5, 16]], '#ff9a34', { flat: 1 }); a.poly([[4.6, 13], [6, 8.6], [7.6, 13], [6.4, 16], [5.4, 16]], '#ffe79a', { flat: 1 }); });
