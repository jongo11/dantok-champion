// ===== 저장, 카카오 로그인, 랭킹 서버 =====
const CFG = { url: 'https://tdwcracmthlaivhjrzlq.supabase.co', key: 'sb_publishable_IDWcRhV7moRROaSRAvKZNA_z7uOYoLc' };
const ITEMS = { // [이름, 코인]
  helm: { t: '투구', i: { iron: ['낡은 기사 투구', 0], pot: ['해골 병사 투구', 80], viking: ['바이킹 투구', 200], plume: ['붉은 깃 투구', 350], samurai: ['발키리 투구', 600], skull: ['사신 두건', 900], king: ['황금 왕관 투구', 1600], dragon: ['마왕 투구', 2500] } },
  armor: { t: '갑옷', i: { leather: ['낡은 갑옷', 0], steel: ['강철 갑옷', 150], blue: ['왕실 갑옷', 300], crimson: ['진홍 갑옷', 500], shadow: ['그림자 갑옷', 900], gold: ['황금 갑옷', 1800] } },
  cape: { t: '망토', i: { none: ['낡은 망토', 0], red: ['붉은 망토', 60], navy: ['남색 망토', 120], green: ['숲의 망토', 180], royal: ['보라 망토', 400], night: ['밤의 망토', 700], white: ['하얀 망토', 1000] } },
  weapon: { t: '무기', i: { sword: ['기사 검', 0], bat: ['가시 방망이', 120], hammer: ['전쟁 망치', 280], axe: ['전투 도끼', 420], katana: ['장도', 700], flame: ['불꽃 검', 1300], beam: ['수정 대검', 2200] } },
  shield: { t: '방패', i: { wood: ['나무 방패', 0], steel: ['강철 방패', 160], spike: ['가시 철구 방패', 380], ice: ['얼음 방패', 550], lion: ['왕실 방패', 750], skull: ['해골 방패', 1000], gold: ['날개 방패', 1500], demon: ['마왕 방패', 2300] } }
};
const FREE = { helm: 'iron', armor: 'leather', cape: 'none', weapon: 'sword', shield: 'wood' };
const int = (v, m = 1e9) => Math.max(0, Math.min(m, Math.floor(+v) || 0));
const cleanLook = l => { const o = {}; for (const k in FREE) o[k] = l && ITEMS[k].i[l[k]] ? l[k] : FREE[k]; return o; };
const weekKey = (d = new Date()) => { const k = new Date(d.getTime() + 9 * 36e5), w = (k.getUTCDay() + 6) % 7; k.setUTCDate(k.getUTCDate() - w); return k.toISOString().slice(0, 10); }; // 한국 시간 월요일
const blank = () => ({ best: 0, wk: weekKey(), wkBest: 0, wave: 0, coin: 0, own: [], look: { ...FREE }, pm: {} });
const clean = d => { d = d || {}; const o = blank(); o.best = int(d.best); o.wave = int(d.wave, 9999); o.coin = int(d.coin, 1e7); if (d.wk === o.wk) o.wkBest = int(d.wkBest); o.own = Array.isArray(d.own) ? [...new Set(d.own.filter(s => typeof s === 'string' && /^\w+:\w+$/.test(s)))].slice(0, 80) : []; o.look = cleanLook(d.look); o.pm = cleanPm(d.pm); return o; };
const LS = 'makgo-v1', SAVE = (() => { let r = {}; try { r = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { } return { me: clean(r.me), uid: r.uid || null, dirty: !!r.dirty, snd: r.snd !== false, vib: r.vib !== false, tut: r.tut | 0, red: r.red | 0, day: r.day || null }; })();
const keep = () => { try { localStorage.setItem(LS, JSON.stringify(SAVE)); } catch (e) { } };
const has = (s, k) => ITEMS[s].i[k][1] === 0 || SAVE.me.own.includes(s + ':' + k);
const NET = { sb: null, uid: null, nick: '', st: 'load', rows: [], raw: null, err: '', busy: false };
const nickOf = u => { const m = (u && u.user_metadata) || {}; return String(m.name || m.full_name || m.nickname || m.preferred_username || m.user_name || '카카오 친구').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').slice(0, 14) || '카카오 친구'; };
async function loadRank() { if (!NET.sb) return; try { const { data, error } = await NET.sb.from('profiles').select('user_id,nick,mg:avatar->mg').not('avatar->mg', 'is', null).limit(500); if (error) throw error; NET.rows = data.map(r => ({ id: r.user_id, nick: String(r.nick || '친구').slice(0, 14), ...clean(r.mg) })); NET.st = 'ok'; } catch (e) { NET.st = NET.rows.length ? 'ok' : 'err'; } }
const ranking = tab => NET.rows.map(r => ({ ...r, s: tab ? r.best : r.wkBest })).filter(r => r.s > 0).sort((a, b) => b.s - a.s || a.nick.localeCompare(b.nick));
// 이 기기의 기록을 서버 기록과 합친다
async function syncIn() {
  const { data, error } = await NET.sb.from('profiles').select('avatar').eq('user_id', NET.uid).maybeSingle(); if (error) throw error; const av = (data && data.avatar) || {}; NET.raw = av; const sv = clean(av.mg), me = SAVE.me, mine = SAVE.uid === NET.uid, guest = !SAVE.uid;
  if (av.mg && !(mine && SAVE.dirty) && !guest) SAVE.me = sv; else if (av.mg) SAVE.me = { ...sv, best: Math.max(sv.best, me.best), wkBest: Math.max(sv.wkBest, me.wkBest), wave: Math.max(sv.wave, me.wave), pm: maxPm(sv.pm, me.pm), own: [...new Set([...sv.own, ...me.own])], coin: guest ? sv.coin + me.coin : me.coin, look: guest ? sv.look : me.look }; else if (!guest && !mine) SAVE.me = blank();
  SAVE.uid = NET.uid; SAVE.dirty = true; keep(); await push();
}
async function push() { SAVE.dirty = true; keep(); if (!NET.sb || !NET.uid || !NET.raw) return false; try { const avatar = { ...NET.raw, mg: SAVE.me }, { error } = await NET.sb.from('profiles').upsert({ user_id: NET.uid, nick: NET.nick, avatar, updated_at: new Date().toISOString() }); if (error) throw error; SAVE.dirty = false; keep(); await loadRank(); return true; } catch (e) { console.warn('save', e.message || e); return false; } }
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
