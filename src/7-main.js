// ===== 시작과 반복 =====
await Promise.race([document.fonts.load('800 16px Pre', '가'), new Promise(r => setTimeout(r, 4000))]).catch(() => { });
await mkKnight(); SND.set(SAVE.snd); resize(); scene = new Title(); scene.enter(); let last = 0, lost = false;
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cv.addEventListener('webglcontextrestored', () => location.reload());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (scene.doGuard && !scene.dead) scene.paused = 1; SND.hide(1); } else SND.hide(0); });
function frame(dt) {
  resize(); time += dt; SND.duck(scene && (scene.paused || scene.reward || scene.freeze)); SND.tick(); if (trn) { const b = trn.t < .25; trn.t += dt; if (b && trn.t >= .25) { scene = trn.s; if (scene.enter) scene.enter(); } if (trn.t >= .5) trn = null; }
  if (!scene.paused && !(trn && trn.t < .25)) scene.step(dt); if ((scene.sw || 146) !== SW) view(scene.sw || 146); beginScene(); scene.draw(); const s = FXS.shake * .55, dead = scene.dead ? cl(scene.h.t, 0, 1) * .8 : 0;
  endScene({ sw: [], sx: Math.round(rn(-s, s)), sy: Math.round(rn(-s, s)), ch: 0, gr: dead, vg: .55, zm: FXS.zm, fc: FXS.fc, fa: FXS.fa }); hits = []; scene.ui(); drawToast(dt); drawTrn(); flush();
}
function loop(t) { if (window.__hold) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!lost) frame(dt); requestAnimationFrame(loop); }
// 시험용 손잡이
window.__g = { SND, get free() { return AT - glyphTop; }, frame, rect, knight, goto, get scene() { return scene; }, set scene(s) { scene = s; s.enter && s.enter(); }, get hits() { return hits; }, get trn() { return trn; }, get H() { return H; }, SAVE, NET, Fight, Title, Quest, Rank, Dress, Result, FXS, finish, clean, syncIn, png: () => cv.toDataURL('image/jpeg', .92) };
requestAnimationFrame(loop); initNet(); for (let i = 5; i < STG.length; i++) setTimeout(() => { if (!REG['bg' + i]) mkMap(i); }, 700 + i * 260);
