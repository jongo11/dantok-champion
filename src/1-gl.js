// ===== WebGL 도구: 전투 장면은 작은 화면(한 칸을 5×5로)에 그려 확대하고, 글자와 버튼은 그 위에 선명하게 그린다 =====
const cv = document.getElementById('c');
const gl = cv.getContext('webgl', { alpha: false, antialias: false });
const W = 360; let H = 680;                        // 글자·버튼용 논리 좌표
let VX = 0, VY = 0, VW = 720, VH = 1360, S = 2;    // 실제 화면 영역
let PX = 5, SW = 146, SH = 272;                    // 도트 한 칸 크기, 전투 장면 크기
const RES = 5, AW = 4096, AT = 4096;
function prog(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); return p;
}
function tex(w, h, f = gl.NEAREST) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; }
const pQ = prog(`attribute vec4 a;attribute vec4 c;attribute vec2 e;uniform vec2 r;uniform float fy;varying vec2 u;varying vec4 k;varying vec2 m;
void main(){u=a.zw;k=c;m=e;gl_Position=vec4(a.x/r.x*2.-1.,(1.-a.y/r.y*2.)*fy,0.,1.);}`,
`precision mediump float;uniform sampler2D t;varying vec2 u;varying vec4 k;varying vec2 m;
void main(){vec4 s=texture2D(t,u);float al=s.a*k.a;if(al<.004)discard;vec3 o;
if(m.x>1.5){o=s.rgb;float M=max(o.r,max(o.g,o.b)),n=min(o.r,min(o.g,o.b));bool on=m.x>2.5?M>.1:(M-n<.2&&M>.17&&M<.95);if(m.x>3.5){on=false;float R=max(s.r,s.g);o=vec3(R,mix(s.g,R,.5),s.b*.7);}if(m.x>2.1&&m.x<2.5&&!on&&o.r>o.b+.1&&M>.2){float l=clamp(M*1.05,0.,1.);vec3 g=m.x>2.3?vec3(.86,.2,.26):vec3(.95,.69,.2);o=l<.5?mix(g*.25,g,l*2.):mix(g,vec3(1.,.96,.8),l*2.-1.);}if(on){float l=clamp(m.x>2.5?M*.72:(M-.1)/.85,0.,1.);o=l<.5?mix(k.rgb*.2+vec3(.02,0.,.05),k.rgb,l*2.):mix(k.rgb,mix(k.rgb,vec3(1.),.75),l*2.-1.);}}
else o=mix(s.rgb*k.rgb,k.rgb,m.x);gl_FragColor=vec4(o*al,al*(1.-m.y));}`);
const LQ = ['a', 'c', 'e'].map(n => gl.getAttribLocation(pQ, n)), UQ = { r: gl.getUniformLocation(pQ, 'r'), fy: gl.getUniformLocation(pQ, 'fy') };
const MAXQ = 8000, vb = new Float32Array(MAXQ * 40), vbo = gl.createBuffer(), ibo = gl.createBuffer(), fsq = gl.createBuffer(); let nq = 0, TW = W, TH = H;
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
{ const ix = new Uint16Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) ix.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); }
gl.bindBuffer(gl.ARRAY_BUFFER, fsq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, vb.byteLength, gl.DYNAMIC_DRAW);
const atlas = tex(AW, AT), FXW = 4096, FXH = 3362, MAPY = 2600, atlasFx = tex(FXW, FXH); let useFx = 0, fxx = 1, fxy = 1, fxh = 0; // atlasFx: 큰 칼자국과 3단계 자세를 담는 두 번째 그림판. 첫 그림판에 글자와 틀이 들어갈 자리를 남긴다
const TEXS = [[atlas, AW, AT], [atlasFx, FXW, FXH]]; // 셋째 칸은 적 그림판(2b-knight.js가 채운다). 영역의 fx가 어느 판인지 가리킨다
let ax = 1, ay = 1, ah = 0, glyphTop = 0, GLY = new Map(); const REG = {};
function place(w, h) { if (ax + w + 1 > AW) { ax = 1; ay += ah + 1; ah = 0; } if (ay + h + 1 > AT) return null; const r = { x: ax, y: ay, w, h }; ax += w + 1; ah = Math.max(ah, h); return r; }
function addImg(name, w, h, data, px = w / 2, py = h, s = 1) { const r = place(w, h); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texSubImage2D(gl.TEXTURE_2D, 0, r.x, r.y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data.buffer)); r.px = px; r.py = py; r.s = s; REG[name] = r; return r; }
function addFx(name, w, h, data, s, px = 0, py = 0) { if (fxx + w + 1 > FXW) { fxx = 1; fxy += fxh + 1; fxh = 0; } if (fxy + h + 1 > FXH) { console.error('칼자국 그림판이 가득 참', name); return; } gl.bindTexture(gl.TEXTURE_2D, atlasFx); gl.texSubImage2D(gl.TEXTURE_2D, 0, fxx, fxy, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data.buffer)); REG[name] = { x: fxx, y: fxy, w, h, px, py, s, fx: 1 }; fxx += w + 1; fxh = Math.max(fxh, h); }
function resetGlyphs() { if (!glyphTop) glyphTop = ay + ah + 1; ax = 1; ay = glyphTop; ah = 0; GLY = new Map(); }
let flipY = 1;
function flush() {
  if (!nq) return; gl.useProgram(pQ); gl.bindTexture(gl.TEXTURE_2D, TEXS[useFx][0]); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vb.subarray(0, nq * 40)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  [[4, 0], [4, 16], [2, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(LQ[i]); gl.vertexAttribPointer(LQ[i], n, gl.FLOAT, false, 40, o); });
  gl.uniform2f(UQ.r, TW, TH); gl.uniform1f(UQ.fy, flipY); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, nq * 6, gl.UNSIGNED_SHORT, 0); nq = 0;
}
const HX = {}, rgb = h => HX[h] || (HX[h] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255));
// 사각형 하나. f=단색으로 덮는 정도, ad=빛처럼 더하기, c2=아래쪽 색
function quad(p, r, c, a = 1, f = 0, ad = 0, c2, a2 = a) {
  if (nq >= MAXQ) flush(); const t = r.fx || 0; if (t !== useFx) { flush(); useFx = t; } const [, aw, at] = TEXS[t], u0 = r.x / aw, v0 = r.y / at, u1 = (r.x + r.w) / aw, v1 = (r.y + r.h) / at, U = [u0, u1, u1, u0], V = [v0, v0, v1, v1], A = rgb(c), B = c2 ? rgb(c2) : A; let o = nq * 40;
  for (let i = 0; i < 4; i++) { const k = i > 1 ? B : A; vb[o++] = p[i * 2]; vb[o++] = p[i * 2 + 1]; vb[o++] = U[i]; vb[o++] = V[i]; vb[o++] = k[0]; vb[o++] = k[1]; vb[o++] = k[2]; vb[o++] = i > 1 ? a2 : a; vb[o++] = f; vb[o++] = ad; } nq++;
}
addImg('px', 3, 3, new Uint8Array(36).fill(255)); const DOT = { x: REG.px.x + 1, y: REG.px.y + 1, w: 1, h: 1 };
const rect = (x, y, w, h, c, a = 1, ad = 0) => quad([x, y, x + w, y, x + w, y + h, x, y + h], DOT, c, a, 1, ad);
const grad = (x, y, w, h, c, a, c2, a2) => quad([x, y, x + w, y, x + w, y + h, x, y + h], DOT, c, a, 1, 0, c2, a2);
const poly4 = (p, c, a = 1, ad = 0) => quad(p, DOT, c, a, 1, ad);
function line(x0, y0, x1, y1, w, c, a = 1, ad = 0) { const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d * w / 2, ny = (x1 - x0) / d * w / 2; poly4([x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny], c, a, ad); }
// 그림: 기준점(px,py)을 (x,y)에 맞춘다
function spr(name, x, y, o = {}) { const r = REG[name]; if (!r) return; const K = (o.k || 1) * r.s, kx = K * (o.sx ?? 1) * (o.flip ? -1 : 1), ky = K * (o.sy ?? 1), c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), P = []; const px = o.mid ? r.w / 2 : r.px, py = o.mid ? r.h / 2 : r.py; for (const [a, b] of [[0, 0], [r.w, 0], [r.w, r.h], [0, r.h]]) { const X = (a - px) * kx, Y = (b - py) * ky; P.push(x + X * c - Y * s, y + X * s + Y * c); } const d = !o.f && (o.d || r.d); quad(P, r, d ? d[1] : o.c || '#ffffff', o.a ?? 1, d ? d[0] : o.f || 0, o.ad || 0); } // d=[2 갑옷·3 망토·4 금빛 불꽃, 물들일 색]
// --- 글자 ---
const gc = document.createElement('canvas'), g2 = gc.getContext('2d', { willReadFrequently: true });
function glyph(ch, px) {
  const key = ch + px; let g = GLY.get(key); if (g) return g; const font = `800 ${px}px Pre,system-ui,sans-serif`; g2.font = font; const adv = g2.measureText(ch).width, w = Math.min(400, Math.ceil(adv) + 4), h = Math.ceil(px * 1.4); let r = place(w, h); if (!r) { flush(); resetGlyphs(); r = place(w, h); }
  gc.width = w; gc.height = h; g2.font = font; g2.fillStyle = '#fff'; g2.fillText(ch, 2, Math.round(px * 1.05)); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texSubImage2D(gl.TEXTURE_2D, 0, r.x, r.y, gl.RGBA, gl.UNSIGNED_BYTE, gc); g = { r, adv, em: /\p{Extended_Pictographic}/u.test(ch) }; GLY.set(key, g); return g;
}
const chars = s => [...String(s)].filter(c => c !== '\ufe0f' && c !== '\u200d');
function tw(s, size) { const px = Math.round(size * S); let w = 0; for (const ch of chars(s)) w += glyph(ch, px).adv; return w / S; }
function text(s, x, y, size, c = '#ffffff', o = {}) {
  const L = chars(s), px = Math.max(4, Math.round(size * S)); if (o.al === 'c') x -= tw(s, size) / 2; else if (o.al === 'r') x -= tw(s, size);
  const go = (dx, dy, col, c2) => { let cx = Math.round((x + dx) * S) / S; const ty = Math.round((y + dy - size * 1.05) * S) / S; for (const ch of L) { const g = glyph(ch, px); if (ch !== ' ') { const l = cx - 2 / S, w = g.r.w / S, h = g.r.h / S; quad([l, ty, l + w, ty, l + w, ty + h, l, ty + h], g.r, col, o.a ?? 1, g.em && col === c ? 0 : 1, 0, c2); } cx += Math.round(g.adv) / S; } };
  if (o.ol) { const q = o.olw || size * .1, e = q * .72; for (const [i, j] of [[-q, 0], [q, 0], [0, -q], [0, q], [-e, -e], [e, -e], [-e, e], [e, e]]) go(i, j, o.ol); go(0, q * 1.9, o.ol); } go(0, 0, c, o.c2); // c2가 있으면 아래로 갈수록 그 색이 된다
}
function fit(s, size, w) { let L = chars(s); if (tw(s, size) <= w) return s; while (L.length && tw(L.join('') + '…', size) > w) L.pop(); return L.join('') + '…'; }
// 도트 모서리 상자
function box(x, y, w, h, c, a = 1, c2 = c) { const u = 2; rect(x + 3 * u, y, w - 6 * u, u, c, a); rect(x + u + 1, y + u, w - 2 * u - 2, u, c, a); grad(x, y + 3 * u, w, h - 6 * u, c, a, c2, a); rect(x + 1, y + 2 * u, w - 2, u, c, a); rect(x + 1, y + h - 3 * u, w - 2, u, c2, a); rect(x + u + 1, y + h - 2 * u, w - 2 * u - 2, u, c2, a); rect(x + 3 * u, y + h - u, w - 6 * u, u, c2, a); }
// --- 화면 틀과 아이콘(art/ui.webp): 화면 크기에 맞춰 한 번 줄여 두고 쓴다. K=그림 한 칸의 크기 ---
const UJ = /*%UI_JSON%*/{}, UK = 1 / 2.1, UIM = new Image();
function uiR(n, K) { const z = Math.min(1.5, Math.round(K * S * 200) / 200), key = 'ui ' + n + z; let g = GLY.get(key); if (g) return g; const [sx, sy, sw, sh] = UJ[n], w = Math.max(1, Math.round(sw * z)), h = Math.max(1, Math.round(sh * z)); let r = place(w, h); if (!r) { flush(); resetGlyphs(); r = place(w, h); } gc.width = w; gc.height = h; g2.imageSmoothingQuality = 'high'; g2.drawImage(UIM, sx, sy, sw, sh, 0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texSubImage2D(gl.TEXTURE_2D, 0, r.x, r.y, gl.RGBA, gl.UNSIGNED_BYTE, gc); GLY.set(key, r); return r; }
const snap = v => Math.round(v * S) / S;
// 아이콘: 가운데가 (x, y). z=잠깐 키우거나 줄이는 정도
function icon(n, x, y, K = UK, o = {}) { const r = uiR(n, K), z = o.z || 1, w = UJ[n][2] * K * z, h = UJ[n][3] * K * z, l = snap(x - w / 2), t = snap(y - h / 2); quad([l, t, l + w, t, l + w, t + h, l, t + h], r, o.c || '#ffffff', o.a ?? 1, o.f || 0); }
// 늘어나는 틀: 모서리는 그대로 두고 가운데만 늘린다. 위아래 조각이 없으면 높이에 맞춰 통째로 키운다
function n9(n, x, y, w, h, K = UK, o = {}) {
  const [, , sw, sh, l, r, t, b] = UJ[n]; if (!t) K = h / sh; else K = Math.min(K, h / (t + b)); K = Math.min(K, w / (l + r)); const g = uiR(n, K), fx = g.w / sw, fy = g.h / sh; x = snap(x); y = snap(y); w = snap(w); h = snap(h);
  const X = [x, snap(x + l * K), snap(x + w - r * K), x + w], Y = t ? [y, snap(y + t * K), snap(y + h - b * K), y + h] : [y, y + h], U = [0, Math.round(l * fx), Math.round((sw - r) * fx), g.w], V = t ? [0, Math.round(t * fy), Math.round((sh - b) * fy), g.h] : [0, g.h];
  for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < 3; i++) if (X[i + 1] > X[i] && Y[j + 1] > Y[j]) quad([X[i], Y[j], X[i + 1], Y[j], X[i + 1], Y[j + 1], X[i], Y[j + 1]], { x: g.x + U[i], y: g.y + V[j], w: U[i + 1] - U[i], h: V[j + 1] - V[j] }, o.c || '#ffffff', o.a ?? 1);
}
// --- 화면 합성: 충격파로 휘고, 색이 번지고, 번쩍인다 ---
let fbT, fbF;
const pC = prog('attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}', `precision highp float;uniform sampler2D t;uniform vec2 sz,fs;uniform float mg;uniform vec4 sw[3];uniform vec2 sh;uniform float ch,gr,vg,zm;uniform vec4 fl;varying vec2 u;
vec4 T(vec2 q){vec2 p=clamp(q,0.,1.)*fs-.5,i=floor(p);return texture2D(t,(i+clamp((p-i-.5)*mg+.5,0.,1.)+.5)/fs);}
void main(){vec2 p=(vec2(u.x,1.-u.y)-.5)/zm+.5;p=p*sz+sh;float c=ch;for(int i=0;i<3;i++){vec4 w=sw[i];if(w.w>0.){vec2 d=p-w.xy;d.y*=1.25;float l=length(d)+.01,b=1.-abs(l-w.z)/11.;if(b>0.){b=b*b*w.w;p-=d/l*b*9.;c+=b*1.3;}}}
vec2 q=p/sz;vec2 e=vec2(c/sz.x,0.);vec3 o=vec3(T(q-e).r,T(q).g,T(q+e).b);
o=mix(o,vec3(dot(o,vec3(.3,.6,.1)))*vec3(.8,.82,.95),gr);vec2 v=u-.5;o*=1.-vg*dot(v,v)*1.6;gl_FragColor=vec4(mix(o,fl.rgb,fl.a),1.);}`);
const UC = {}; for (const n of ['t', 'sz', 'sw', 'sh', 'ch', 'gr', 'vg', 'zm', 'fl', 'fs', 'mg']) UC[n] = gl.getUniformLocation(pC, n);
function resize() {
  const d = Math.min(window.devicePixelRatio || 1, 3), w = Math.max(1, Math.round(innerWidth * d)), h = Math.max(1, Math.round(innerHeight * d)); if (cv.width === w && cv.height === h && fbF) return;
  cv.width = w; cv.height = h; VH = h; VW = Math.min(w, Math.round(h / 1.778)); if (h / VW > 2.3) VH = Math.round(VW * 2.3); VX = (w - VW) >> 1; VY = (h - VH) >> 1; S = VW / W; H = VH / S;
  view(SW); resetGlyphs();
}
// 장면에 보이는 가로 칸 수를 정한다. 적을수록 크게 보인다
function view(w) {
  SW = w; PX = VW / SW; SH = Math.ceil(VH / PX);
  if (fbT) { gl.deleteTexture(fbT); gl.deleteFramebuffer(fbF); } fbT = tex(SW * RES, SH * RES, gl.LINEAR); fbF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fbT, 0);
}
function beginScene() { gl.bindFramebuffer(gl.FRAMEBUFFER, fbF); gl.viewport(0, 0, SW * RES, SH * RES); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); TW = SW; TH = SH; flipY = -1; }
function endScene(o) {
  flush(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.05, .05, .08, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND); gl.useProgram(pC); gl.bindBuffer(gl.ARRAY_BUFFER, fsq); for (const l of LQ) gl.disableVertexAttribArray(l); const l = gl.getAttribLocation(pC, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, fbT); gl.uniform1i(UC.t, 0); gl.uniform2f(UC.sz, VW / PX, SH); gl.uniform2f(UC.fs, SW * RES, SH * RES); gl.uniform1f(UC.mg, Math.max(1, PX / RES)); const a = new Float32Array(12); o.sw.slice(-3).forEach((w, i) => a.set(w, i * 4)); gl.uniform4fv(UC.sw, a); gl.uniform2f(UC.sh, o.sx, o.sy); gl.uniform1f(UC.ch, o.ch); gl.uniform1f(UC.gr, o.gr); gl.uniform1f(UC.vg, o.vg); gl.uniform1f(UC.zm, o.zm); gl.uniform4f(UC.fl, ...rgb(o.fc), o.fa);
  gl.viewport(VX, VY, VW, VH); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(l); TW = W; TH = H; flipY = 1;
}
