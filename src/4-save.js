// ===== 저장, 카카오 로그인, 랭킹 서버 =====
const CFG = { url: 'https://tdwcracmthlaivhjrzlq.supabase.co', key: 'sb_publishable_IDWcRhV7moRROaSRAvKZNA_z7uOYoLc' };
const int = (v, m = 1e9) => Math.max(0, Math.min(m, Math.floor(+v) || 0));
const weekKey = (d = new Date()) => { const k = new Date(d.getTime() + 9 * 36e5), w = (k.getUTCDay() + 6) % 7; k.setUTCDate(k.getUTCDate() - w); return k.toISOString().slice(0, 10); }; // 한국 시간 월요일
const blank = () => ({ best: 0, wk: weekKey(), wkBest: 0, wave: 0 });
const clean = d => { d = d || {}; const o = blank(); o.best = int(d.best); o.wave = int(d.wave, 9999); if (d.wk === o.wk) o.wkBest = int(d.wkBest); return o; };
const LS = 'makgo-v1', SAVE = (() => { let r = {}; try { r = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { } return { me: clean(r.me), uid: r.uid || null, dirty: !!r.dirty, snd: r.snd !== false, vib: r.vib !== false, tut: r.tut | 0, red: r.red | 0 }; })();
const keep = () => { try { localStorage.setItem(LS, JSON.stringify(SAVE)); } catch (e) { } };
const NET = { sb: null, uid: null, nick: '', st: 'load', rows: [], raw: null, err: '', busy: false };
const nickOf = u => { const m = (u && u.user_metadata) || {}; return String(m.name || m.full_name || m.nickname || m.preferred_username || m.user_name || '카카오 친구').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').slice(0, 14) || '카카오 친구'; };
async function loadRank() { if (!NET.sb) return; try { const { data, error } = await NET.sb.from('profiles').select('user_id,nick,mg:avatar->mg').not('avatar->mg', 'is', null).limit(500); if (error) throw error; NET.rows = data.map(r => ({ id: r.user_id, nick: String(r.nick || '친구').slice(0, 14), ...clean(r.mg) })); NET.st = 'ok'; } catch (e) { NET.st = NET.rows.length ? 'ok' : 'err'; } }
const ranking = tab => NET.rows.map(r => ({ ...r, s: tab ? r.best : r.wkBest })).filter(r => r.s > 0).sort((a, b) => b.s - a.s || a.nick.localeCompare(b.nick));
// 이 기기의 기록을 서버 기록과 합친다
async function syncIn() {
  const { data, error } = await NET.sb.from('profiles').select('avatar').eq('user_id', NET.uid).maybeSingle(); if (error) throw error; const av = (data && data.avatar) || {}; NET.raw = av; const sv = clean(av.mg), me = SAVE.me, mine = SAVE.uid === NET.uid, guest = !SAVE.uid;
  if (av.mg && !(mine && SAVE.dirty) && !guest) SAVE.me = sv; else if (av.mg) SAVE.me = { ...sv, best: Math.max(sv.best, me.best), wkBest: Math.max(sv.wkBest, me.wkBest), wave: Math.max(sv.wave, me.wave) }; else if (!guest && !mine) SAVE.me = blank();
  SAVE.uid = NET.uid; SAVE.dirty = true; keep(); await push();
}
async function push() { SAVE.dirty = true; keep(); if (!NET.sb || !NET.uid || !NET.raw) return false; try { const avatar = { ...NET.raw, mg: { ...NET.raw.mg, ...SAVE.me } }, { error } = await NET.sb.from('profiles').upsert({ user_id: NET.uid, nick: NET.nick, avatar, updated_at: new Date().toISOString() }); if (error) throw error; SAVE.dirty = false; keep(); await loadRank(); return true; } catch (e) { console.warn('save', e.message || e); return false; } }
async function initNet() {
  if (!window.supabase) { NET.st = 'off'; NET.ready = 1; return; }
  try {
    NET.sb = window.supabase.createClient(CFG.url, CFG.key); loadRank();
    const set = async s => { const u = s && s.user, id = u ? u.id : null; if (id === NET.uid) return; NET.uid = id; NET.raw = null; NET.nick = u ? nickOf(u) : ''; if (id) { try { await syncIn(); } catch (e) { console.warn('sync', e.message || e); } } };
    const { data } = await NET.sb.auth.getSession(); NET.ready = 1; set(data.session); NET.sb.auth.onAuthStateChange((_, s) => setTimeout(() => set(s), 0)); setInterval(() => { if (!document.hidden) loadRank(); }, 45000);
  } catch (e) { NET.st = 'off'; }
}
async function login() { if (!NET.sb) { toast('로그인 서버에 연결하지 못했어요'); return; } if (NET.busy) return; NET.busy = true; try { const { error } = await NET.sb.auth.signInWithOAuth({ provider: 'kakao', options: { redirectTo: location.origin + location.pathname, scopes: 'profile_nickname profile_image' } }); if (error) throw error; } catch (e) { toast('카카오 로그인을 열지 못했어요'); } setTimeout(() => NET.busy = false, 4000); }
async function logout() { if (NET.sb) { if (SAVE.dirty) await push(); await NET.sb.auth.signOut(); } NET.uid = null; NET.raw = null; SAVE.uid = null; SAVE.me = blank(); SAVE.dirty = false; keep(); toast('로그아웃했어요'); }
async function share(t) { const u = location.origin + location.pathname, m = t + '\n' + u; try { if (navigator.share) { await navigator.share({ text: m }); return; } } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(m); toast('링크를 복사했어요. 단톡방에 붙여넣어 주세요'); } catch (e) { toast('공유를 열지 못했어요'); } }
