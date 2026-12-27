/** Everything around the simulation: accounts, sessions, garage economy, social features, lobbies and room lifecycle. */
import { cleanBuild, computeStats, type Build, type Look } from '../shared/build.ts';
import { PARTS } from '../shared/data/parts.ts';
import { RAR_SOCKETS, WEAPONS, WMODS, slotsFor, type WeaponItem } from '../shared/data/weapons.ts';
import { ACHIEVEMENTS, UPGRADE, dailyContracts, levelOf } from '../shared/data/npcs.ts';
import { MOUNTS } from '../shared/build.ts'; import { HERO } from '../shared/data/heroes.ts';
import { decodeInputs, PROTO } from '../shared/protocol.ts';
import { Room } from './room.ts';
import { ARENAS, Arena, BattleRoyale, FreeRoam, Training, Waves, randomWeapon, type Mode } from './modes.ts';
import { Store, type User } from './store.ts';
import type { Conn, Unit } from './unit.ts';

const te = new TextEncoder(); const hexs = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as any)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async (s: string) => hexs(await crypto.subtle.digest('SHA-256', te.encode(s)));
/** Names nobody has to type: a new player gets one, and may change it later. */
const NAMES: [string, string][] = [['Tiger', 'نمر'], ['Falcon', 'صقر'], ['Lightning', 'برق'], ['Thunder', 'رعد'], ['Lion', 'أسد'], ['Wolf', 'ذيب'], ['Star', 'نجم'], ['Hero', 'بطل'], ['Comet', 'شهاب'], ['Cheetah', 'فهد']];
/** Keep whatever is usable in a typed name instead of refusing it (iPhone keyboards add emoji, dots and stray spaces). */
export const cleanName = (n: any) => String(n ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}_\- ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
export interface Party { id: number; m: Set<Session> }
interface Lobby { code: string; host: Session; mode: string; arena: number; size: number; m: Map<Session, number> }
interface Cup { alive: Session[]; pend: number; round: number; winners: Session[]; arena: number }

declare const VERSION: string;
export class Session { heard = Date.now();
  user: User | null = null; conn: Conn | null; unit: Unit | null = null; room: Room | null = null; known = new Map<number, Look>(); party: Party | null = null; lobby: Lobby | null = null; wantTeam = 0; tok = 60; tokT = 0; lostAt = 0; tries = 0; queued = ''; key = ''; invites = new Set<number>(); private dl = 0;
  constructor(public hub: Hub, c: Conn) { this.conn = c; }
  send(o: any) { try { this.conn?.send(JSON.stringify(o)); } catch { /* socket gone */ } }
  level() { return levelOf(this.user?.xp ?? 0); }
  look(): Look { const d = this.user!.d, b = d.builds[d.ab] ?? d.builds[0]; return { ...(b.size ? { size: b.size } : {}), ...(b.hero ? { hero: b.hero } : {}), name: b.name, parts: b.parts, weapons: MOUNTS.map(m => (b.weapons[m] ? d.w[b.weapons[m]!] ?? null : null)), paint: b.paint }; }
  count(k: string, n: number) { const u = this.user; if (!u) return; const c = u.d.c; c[k] = (c[k] ?? 0) + n; u.dirty = true; if (k === 'kills') u.kills++; const now = Date.now(); if (k === 'km' && now - this.dl < 4000) return; this.dl = now; this.progress(); }
  progress() {
    const u = this.user!, d = u.d, day = Math.floor(Date.now() / 864e5); if (d.con.day !== day) d.con = { day, base: { ...d.c }, done: [] };
    for (const c of dailyContracts(day)) if (!d.con.done.includes(c.id) && (d.c[c.c] ?? 0) - (d.con.base[c.c] ?? 0) >= c.n1) { d.con.done.push(c.id); this.reward({ xp: c.xp, cr: c.cr, al: c.al }, 'contract:' + c.id); }
    for (const a of ACHIEVEMENTS) if (!d.ach.includes(a.id) && (d.c[a.c] ?? 0) >= a.n1) { d.ach.push(a.id); this.reward({ xp: 50, cr: a.cr, al: 0 }, 'ach:' + a.id); }
  }
  reward(r: { xp: number; cr: number; al: number; cy?: number }, why: string) { const u = this.user; if (!u) return; const lv = levelOf(u.xp); u.xp += Math.round(r.xp); u.d.cr += Math.round(r.cr); u.d.al += Math.round(r.al); u.d.cy += r.cy ?? 0; u.dirty = true; if (this.unit) { this.unit.st.xp += Math.round(r.xp); this.unit.st.cr += Math.round(r.cr); this.unit.st.al += Math.round(r.al); } this.send({ t: 'rw', why, xp: Math.round(r.xp), cr: Math.round(r.cr), al: Math.round(r.al), cy: r.cy ?? 0, tot: [u.xp, u.d.cr, u.d.al, u.d.cy] }); const n = levelOf(u.xp); if (n > lv) this.send({ t: 'lvl', n }); }
  drop(w: WeaponItem) { const d = this.user!.d; if (Object.keys(d.w).length > 160) { d.al += 40; return; } w = { ...w, uid: 'u' + d.wn++ }; d.w[w.uid] = w; this.user!.dirty = true; this.send({ t: 'got', w }); }
  discover(id: string) { const d = this.user!.d; if (d.sec.includes(id)) return; d.sec.push(id); this.send({ t: 'sec', id }); this.reward({ xp: 120, cr: 250, al: 40, cy: 1 }, 'secret'); this.count('secrets', 1); }
  me() { const u = this.user!; this.send({ t: 'me', id: u.id, name: u.name, xp: u.xp, rating: u.rating, kills: u.kills, wins: u.wins, open: !!this.hub.opt.open, d: u.d, day: Math.floor(Date.now() / 864e5) }); }
}

export class Hub {
  ses = new Set<Session>(); on = new Map<number, Session>(); rooms = new Map<string, Room>(); lobbies = new Map<string, Lobby>(); queue: Session[] = []; private pid = 1; private rid = 1; private timer: any = null; private last = 0; private acc = 0; cups = new Map<string, Cup>(); saveT = 0; load = 0;
  constructor(public store: Store, public opt: { code?: string; maxPlayers?: number; /** every part, module, character and weapon is free from the start */ open?: boolean } = {}) {}

  open(c: Conn): Session { const s = new Session(this, c); this.ses.add(s); s.send({ t: 'hi', v: PROTO, b: typeof VERSION === 'undefined' ? '' : VERSION, code: !!this.opt.code }); return s; }
  close(s: Session, c?: Conn) { if (c && s.conn !== c) return; s.conn = null; s.lostAt = Date.now(); if (!s.user || !s.room) this.drop(s); else this.presence(s); }
  private drop(s: Session) { this.ses.delete(s); this.unq(s); this.leaveLobby(s); if (s.unit && s.room) s.room.remove(s.unit); if (s.party) this.leaveParty(s); if (s.user) { this.store.save(s.user); if (this.on.get(s.user.id) === s) this.on.delete(s.user.id); this.presence(s); } }
  private kickLoop() { if (this.timer) return; this.last = Date.now(); this.acc = 0; this.timer = setInterval(() => this.loop(), 1000 / 60); }
  private loop() {
    const now = Date.now(); this.acc = Math.min(this.acc + now - this.last, 250); this.last = now; const T = 1000 / 30; const t0 = performance.now(); let k = 0;
    while (this.acc >= T) { this.acc -= T; k++; for (const [id, r] of this.rooms) { try { r.step(); } catch (e) { console.error('room', id, e); } if (r.over) this.endRoom(r); else if (![...r.units.values()].some(u => u.ses)) { if (++r.idle > 60) this.rooms.delete(id); } else r.idle = 0; } }
    if (k) this.load = this.load * 0.98 + (performance.now() - t0) / k * 0.02;
    for (const s of this.ses) if (!s.conn) { if (s.user && now - s.lostAt > 90000) this.drop(s); } else if (now - s.heard > 20000) { const c = s.conn; this.close(s, c); c.close(); } // a phone that went dark without saying goodbye
    if (now - this.saveT > 20000) { this.saveT = now; for (const s of this.on.values()) if (s.user?.dirty) this.store.save(s.user); }
    if (!this.rooms.size) { clearInterval(this.timer); this.timer = null; }
  }
  private room(id: string, mk: () => Mode) { let r = this.rooms.get(id); if (!r) { r = new Room(this, id, mk()); this.rooms.set(id, r); } this.kickLoop(); return r; }
  private enter(s: Session, r: Room) { if (s.room === r) return; if (s.unit && s.room) s.room.remove(s.unit); this.unq(s); r.add(s); this.presence(s); }
  roam(s: Session, coop = false) { this.enter(s, this.room(coop ? 'coop' : 'city', () => new FreeRoam(coop))); }
  private endRoom(r: Room) { this.rooms.delete(r.id); const L = r.players().map(u => u.ses!).filter(Boolean); for (const s of L) { s.unit = null; s.room = null; if (s.conn) { s.send({ t: 'left' }); } } }

  // ---------------------------------------------------------------- messages
  async msg(s: Session, data: string | ArrayBuffer) {
    s.heard = Date.now();
    const now = Date.now(); s.tok = Math.min(90, s.tok + (now - s.tokT) * 0.045); s.tokT = now; if (--s.tok < 0) return;
    if (typeof data !== 'string') { const u = s.unit; if (!u) return; for (const i of decodeInputs(data)) if (i.seq > (u.queue.at(-1)?.seq ?? u.ack) && u.queue.length < 20) u.queue.push(i); return; }
    if (data.length > 8000) return; let m: any; try { m = JSON.parse(data); } catch { return; } if (!m || typeof m.t !== 'string') return;
    if (m.t === 'ping') { s.send({ t: 'pong', c: m.c, s: s.room?.t ?? now }); return; }
    if (!s.user) { if (m.t === 'dev') try { await this.auth(s, m); } catch (e) { console.error('auth', e); this.err(s, 'again'); } return; }
    const f = (this as any)['on_' + m.t]; if (typeof f === 'function') { try { await f.call(this, s, m); } catch (e) { console.error('msg', m.t, e); } }
  }
  private err(s: Session, c: string) { s.send({ t: 'err', c }); }
  /** The name itself, or the name with a number when somebody else has it. */
  private freeName(n: string, me = 0) { const ok = (x: string) => { const u = this.store.byName(x); return !u || u.id === me; }; if (ok(n)) return n; for (let i = 2; ; i++) { const x = n.slice(0, 15 - String(i).length).trim() + ' ' + i; if (ok(x)) return x; } }
  on_dev(s: Session) { s.me(); }
  on_name(s: Session, m: any) { if (s.room) return; const n = cleanName(m.n); if (n.length < 2) return this.err(s, 'name'); const u = s.user!; u.name = this.freeName(n, u.id); this.store.rename(u.id, u.name); s.me(); if (s.party) this.partyCast(s.party); if (s.lobby) this.lobCast(s.lobby); this.presence(s); }
  /** Moving to another phone: this phone shows six digits for ten minutes, the other one types them. */
  private moves = new Map<string, { uid: number; exp: number }>(); private wrong = { n: 0, t: 0 };
  on_move(s: Session) { const now = Date.now(); for (const [c, v] of this.moves) if (v.exp < now || v.uid === s.user!.id) this.moves.delete(c); let c = ''; do c = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); while (this.moves.has(c)); this.moves.set(c, { uid: s.user!.id, exp: now + 600000 }); s.send({ t: 'move', c }); }
  on_moved(s: Session, m: any) { const now = Date.now(), w = this.wrong; if (now - w.t > 600000) { w.t = now; w.n = 0; } if (w.n >= 30) return this.err(s, 'slow'); const c = String(m.c ?? ''), v = this.moves.get(c); if (!v || v.exp < now) { w.n++; return this.err(s, 'move'); } this.moves.delete(c); if (v.uid !== s.user!.id) { this.store.dropToken(s.key); this.store.addToken(s.key, v.uid); } s.send({ t: 'moved' }); }
  private async auth(s: Session, m: any) {
    // There is no sign-in. Each phone makes its own secret key once and says it on every connection; the first time, that creates the player. Saying it twice is harmless, so a lost answer can always be asked for again.
    const k = String(m.k ?? ''); if (!/^[0-9a-f]{32,64}$/.test(k)) return this.err(s, 'again'); const h = await sha('dev:' + k), was = m.old ? await sha(String(m.old)) : ''; if (s.user) { s.me(); return; }
    let id = this.store.token(h), u = id ? this.store.byId(id) : null;
    if (!u) { // a phone that was signed in before 0.5 keeps its player; any other phone gets a new one
      id = was ? this.store.token(was) : null; u = id ? this.store.byId(id) : null;
      if (!u) { if (this.opt.code && String(m.code ?? '') !== this.opt.code) { if (++s.tries > 12) { this.err(s, 'slow'); return; } return this.err(s, 'code'); } const want = cleanName(m.n); u = this.store.create(this.freeName(want.length > 1 ? want : NAMES[Math.floor(Math.random() * NAMES.length)][m.l === 'en' ? 0 : 1] + ' ' + (10 + Math.floor(Math.random() * 90))), '', ''); }
      this.store.addToken(h, u!.id);
    }
    s.key = h;
    const old = this.on.get(u!.id);
    if (old && old !== s) { // take over the live session: this is also how a dropped connection recovers mid-match
      const c = s.conn; if (old.conn) { old.send({ t: 'kick' }); old.conn.close(); } s.user = old.user; s.unit = old.unit; s.room = old.room; s.party = old.party; s.lobby = old.lobby; if (s.unit) s.unit.ses = s; if (s.party) { s.party.m.delete(old); s.party.m.add(s); } if (s.lobby) { const t = s.lobby.m.get(old) ?? 0; s.lobby.m.delete(old); s.lobby.m.set(s, t); if (s.lobby.host === old) s.lobby.host = s; } old.unit = null; old.room = null; old.user = null; old.party = null; old.lobby = null; this.ses.delete(old); s.conn = c;
    } else s.user = u;
    if (this.opt.open) this.unlock(s.user!); this.on.set(u!.id, s); s.progress(); s.me(); this.on_fr(s);
    if (s.unit && s.room) { const r = s.room, x = s.unit; x.queue = []; x.ack = 0; s.known = new Map(); s.send({ t: 'room', id: r.id, me: x.id, mode: r.mode.kind, info: r.mode.info(), now: r.t, down: [...r.propUp.keys()], traf: [...r.traf], picks: [...r.picks.values()], re: 1 }); r.mode.sync(x); }
    if (s.party) this.partyCast(s.party); if (s.lobby) this.lobCast(s.lobby); this.presence(s);
  }

  // ---- garage & economy
  /** Open workshop: own every part and module. Works for old accounts too; nothing they have is touched. */
  private unlock(u: User) { const d = u.d, add = (l: string[], ids: string[]) => { const h = new Set(l); for (const id of ids) if (!h.has(id)) { l.push(id); u.dirty = true; } }; add(d.parts, Object.keys(PARTS)); add(d.mods, Object.keys(WMODS)); }
  on_save(s: Session, m: any) { const d = s.user!.d, i = Math.max(0, Math.min(39, m.i | 0)); if (i > d.builds.length) return; d.builds[i] = cleanBuild(m.b, id => d.parts.includes(id), uid => d.w[uid], b => WEAPONS[b]?.mount); d.ab = i; s.user!.dirty = true; this.store.save(s.user!); if (s.unit && s.room && ['roam', 'train'].includes(s.room.mode.kind) && (s.unit.safe || s.room.mode.kind === 'train')) s.unit.setLook(s.look()); s.me(); s.send({ t: 'ok', c: 'saved' }); }
  on_pick(s: Session, m: any) { const d = s.user!.d; if (d.builds[m.i]) { d.ab = m.i | 0; s.user!.dirty = true; this.refit(s); s.me(); } }
  on_delb(s: Session, m: any) { const d = s.user!.d; if (d.builds.length > 1 && d.builds[m.i]) { d.builds.splice(m.i, 1); d.ab = 0; s.user!.dirty = true; s.me(); } }
  /** Recruit a hero (parts, weapons and a ready build) or switch to one already recruited. */
  on_hero(s: Session, m: any) {
    const d = s.user!.d, h = HERO[m.id]; if (!h) return; let i = d.builds.findIndex(b => b.hero === h.id); if (i < 0) { const free = this.opt.open; if (!free && s.level() < h.lvl) return this.err(s, 'lvl'); if (!free && d.cr < h.cost) return this.err(s, 'cr'); if (d.builds.length >= 40) return this.err(s, 'full'); if (!free) d.cr -= h.cost; for (const p of Object.values(h.parts)) if (!d.parts.includes(p)) d.parts.push(p); const weapons: any = { armR: null, armL: null, shR: null, shL: null }; h.w.forEach((base, k) => { if (!base) return; const uid = 'h' + d.wn++, mods: any = {}; for (const sl of slotsFor(WEAPONS[base])) { const id = h.mods[k]?.[sl]; if (id) { mods[sl] = id; if (!d.mods.includes(id)) d.mods.push(id); } } d.w[uid] = { uid, base, rar: Math.min(5, h.rar), mods }; weapons[MOUNTS[k]] = uid; }); d.builds.push({ hero: h.id, name: h.n[1], parts: { ...h.parts }, weapons, paint: { ...h.paint } }); i = d.builds.length - 1; const n = d.builds.filter(b => b.hero).length; if (n > (d.c.heroes ?? 0)) s.count('heroes', n - (d.c.heroes ?? 0)); s.send({ t: 'ok', c: 'hero', id: h.id }); }
    d.ab = i; s.user!.dirty = true; this.store.save(s.user!); this.refit(s); s.me();
  }
  private refit(s: Session) { if (s.unit && s.room && (s.unit.safe || s.room.mode.kind === 'train')) s.unit.setLook(s.look()); }
  on_buy(s: Session, m: any) { const d = s.user!.d, p = PARTS[m.id]; if (!p || d.parts.includes(p.id)) return; if (s.level() < p.lvl) return this.err(s, 'lvl'); if (d.cr < p.cost) return this.err(s, 'cr'); d.cr -= p.cost; d.parts.push(p.id); s.user!.dirty = true; s.me(); s.send({ t: 'ok', c: 'bought' }); }
  on_craft(s: Session, m: any) { const d = s.user!.d, w = WEAPONS[m.id]; if (!w) return; const free = this.opt.open, cr = free ? 0 : Math.max(150, w.cost), al = free ? 0 : 20 + w.lvl * 5; if (!free && s.level() < w.lvl) return this.err(s, 'lvl'); if (d.cr < cr) return this.err(s, 'cr'); if (d.al < al) return this.err(s, 'al'); if (Object.keys(d.w).length > 160) return this.err(s, 'full'); d.cr -= cr; d.al -= al; const uid = 'u' + d.wn++; d.w[uid] = { uid, base: w.id, rar: 0, mods: {} }; s.user!.dirty = true; s.me(); s.send({ t: 'ok', c: 'crafted', uid }); }
  on_mod(s: Session, m: any) { const d = s.user!.d, k = WMODS[m.id]; if (!k || d.mods.includes(k.id)) return; if (s.level() < k.lvl) return this.err(s, 'lvl'); if (d.al < k.alloy) return this.err(s, 'al'); d.al -= k.alloy; d.mods.push(k.id); s.user!.dirty = true; s.me(); }
  on_fit(s: Session, m: any) { const d = s.user!.d, w = d.w[m.uid]; if (!w) return; const ok: any = {}; let n = 0; for (const sl of slotsFor(WEAPONS[w.base])) { const id = m.mods?.[sl]; if (typeof id !== 'string' || WMODS[id]?.slot !== sl) continue; if (!d.mods.includes(id) && w.mods[sl] !== id) continue; if (n >= RAR_SOCKETS[w.rar]) break; ok[sl] = id; n++; } d.w[w.uid] = { ...w, mods: ok }; s.user!.dirty = true; if (s.unit?.safe) s.unit.setLook(s.look()); s.me(); }
  on_upg(s: Session, m: any) { const d = s.user!.d, w = d.w[m.uid], c = w && UPGRADE[w.rar]; if (!c) return; if (d.cr < c[0]) return this.err(s, 'cr'); if (d.al < c[1]) return this.err(s, 'al'); if (d.cy < c[2]) return this.err(s, 'cy'); d.cr -= c[0]; d.al -= c[1]; d.cy -= c[2]; d.w[w.uid] = { ...w, rar: w.rar + 1 }; s.user!.dirty = true; if (s.unit?.safe) s.unit.setLook(s.look()); s.me(); s.send({ t: 'ok', c: 'upg' }); }
  on_scrap(s: Session, m: any) { const d = s.user!.d, w = d.w[m.uid]; if (!w || Object.keys(d.w).length < 2 || d.builds.some(b => Object.values(b.weapons).includes(w.uid))) return this.err(s, 'used'); delete d.w[w.uid]; d.al += (this.opt.open ? 0 : 12) + w.rar * 25; /* free weapons are worth nothing as scrap */ s.user!.dirty = true; s.me(); }
  on_set(s: Session, m: any) { const d = s.user!.d; if (typeof m.pvp === 'boolean') d.pvp = m.pvp; if (typeof m.easy === 'boolean') d.easy = m.easy; s.user!.dirty = true; if (s.unit && s.room?.mode.kind === 'roam') s.unit.peace = !d.pvp; if (s.unit) s.unit.takeMul = d.easy ? 0.6 : 1; s.me(); }

  // ---- rooms, lobbies, matchmaking
  /** Start playing right next to a friend, wherever they are in the city. */
  on_join(s: Session, m: any) { const f = this.on.get(m.id | 0); if (!f || f === s || !f.unit || f.room?.mode.kind !== 'roam') return this.err(s, 'nojoin'); this.leaveLobby(s); if (s.room !== f.room) this.enter(s, f.room); const v = f.unit, M = f.room.mode as FreeRoam, [x, z] = M.freeSpot(v.b.x + 7, v.b.z + 5); if (s.unit) f.room.respawn(s.unit, x, z, Math.atan2(v.b.x - x, v.b.z - z), Math.max(f.room.col.floor(x, z, v.b.y + 2, 2), -40)); f.send({ t: 'note', c: 'joined', n: s.user!.name }); }
  on_emo(s: Session, m: any) { const u = s.unit; if (!u || !s.room || u.dead || s.room.sec < u.emoT) return; u.emoT = s.room.sec + 0.7; s.room.ev(u.b.x, u.b.z, 'em', u.id, Math.max(0, Math.min(4, m.k | 0))); }
  /** Back to the plaza from anywhere: the way out of any corner of the map. */
  on_home(s: Session) { if (s.unit && s.room?.mode.kind === 'roam') (s.room.mode as FreeRoam).join(s.unit); }
  on_roam(s: Session, m: any) { this.leaveLobby(s); this.roam(s, !!m.coop); }
  /** Start or join a mission directly from a list. */
  on_go(s: Session, m: any) { if (s.room?.mode.kind !== 'roam') { this.leaveLobby(s); this.roam(s, !!m.coop); } const M = s.room!.mode as FreeRoam, w = M.go(String(m.id), s.unit!); if (w > 0) s.send({ t: 'err', c: 'cool', n: w }); }
  on_train(s: Session) { this.leaveLobby(s); this.enter(s, this.room('train' + s.user!.id, () => new Training())); }
  on_leave(s: Session) { if (s.unit && s.room) s.room.remove(s.unit); this.presence(s); s.send({ t: 'left' }); }
  on_q(s: Session) { if (this.queue.includes(s)) return; s.queued = 'ranked'; this.queue.push(s); this.queue = this.queue.filter(q => q.conn && q.user); this.queue.sort((a, b) => a.user!.rating - b.user!.rating); if (this.queue.length >= 2) { let bi = 0, bd = 1e9; for (let i = 0; i + 1 < this.queue.length; i++) { const d = this.queue[i + 1].user!.rating - this.queue[i].user!.rating; if (d < bd) { bd = d; bi = i; } } const [a, b] = this.queue.splice(bi, 2); this.match([[a, 1], [b, 2]], () => new Arena(2, -1, true, 2)); } for (const q of this.queue) q.send({ t: 'q', n: this.queue.length }); }
  on_unq(s: Session) { this.unq(s); s.send({ t: 'q', n: 0 }); }
  private unq(s: Session) { this.queue = this.queue.filter(q => q !== s); s.queued = ''; }
  private match(L: [Session, number][], mk: () => Mode, id = 'm' + this.rid++) { const r = this.room(id, mk); for (const [s, t] of L) { s.wantTeam = t; s.lobby = null; this.enter(s, r); s.wantTeam = 0; } return r; }
  on_lob(s: Session, m: any) {
    if (m.op === 'new') { this.leaveLobby(s); let code = ''; do code = String(1000 + Math.floor(Math.random() * 9000)); while (this.lobbies.has(code)); const l: Lobby = { code, host: s, mode: 'duel', arena: 0, size: 1, m: new Map([[s, 1]]) }; s.lobby = l; this.lobbies.set(code, l); if (s.party) for (const p of s.party.m) if (p !== s) p.send({ t: 'linv', code, from: s.user!.name }); this.lobCast(l); return; }
    if (m.op === 'join') { const l = this.lobbies.get(String(m.code)); if (!l) return this.err(s, 'lobby'); if (l.m.size >= 16) return this.err(s, 'full'); this.leaveLobby(s); s.lobby = l; const a = [...l.m.values()], c1 = a.filter(t => t === 1).length, c2 = a.filter(t => t === 2).length; l.m.set(s, c1 <= c2 ? 1 : 2); this.lobCast(l); return; }
    const l = s.lobby; if (!l) return; if (m.op === 'leave') { this.leaveLobby(s); return; } if (m.op === 'team') { l.m.set(s, m.n === 2 ? 2 : 1); this.lobCast(l); return; } if (m.op === 'inv') { const f = [...this.on.values()].find(x => x.user!.name === m.name); f?.send({ t: 'linv', code: l.code, from: s.user!.name }); return; }
    if (l.host !== s) return; if (m.op === 'set') { if (['duel', 'ffa', 'waves', 'br', 'cup'].includes(m.mode)) l.mode = m.mode; if (Number.isInteger(m.arena)) l.arena = Math.max(0, Math.min(ARENAS.length - 1, m.arena)); if ([1, 2, 4].includes(m.size)) l.size = m.size; this.lobCast(l); return; } if (m.op === 'start') this.startLobby(l);
  }
  private startLobby(l: Lobby) {
    const L = [...l.m.entries()].filter(([s]) => s.conn), n = L.length; if (l.mode !== 'waves' && n < 2) return this.err(l.host, 'few'); if (l.mode === 'duel' && new Set(L.map(x => x[1])).size < 2) return this.err(l.host, 'teams');
    this.lobbies.delete(l.code); for (const [s] of L) s.lobby = null;
    if (l.mode === 'duel') this.match(L, () => new Arena(2, l.arena, false, n)); else if (l.mode === 'ffa') this.match(L.map(([s], i) => [s, i + 1]), () => new Arena(Math.max(3, n), l.arena, false, n)); else if (l.mode === 'waves') this.match(L, () => new Waves(l.arena, n)); else if (l.mode === 'br') this.match(L, () => new BattleRoyale(l.size, n));
    else { const id = 'c' + this.rid++; this.cups.set(id, { alive: L.map(x => x[0]).sort(() => Math.random() - 0.5), pend: 0, round: 0, winners: [], arena: l.arena }); this.cupRound(id); }
  }
  private cupRound(id: string) { const c = this.cups.get(id)!; c.round++; c.winners = []; const A = c.alive.filter(s => s.user); if (A.length < 2) { this.cups.delete(id); if (A[0]) { A[0].reward({ xp: 300, cr: 500, al: 60, cy: 1 }, 'cup'); for (const s of this.on.values()) s.send({ t: 'chat', ch: 'sys', c: 'cup_win', n: A[0].user!.name }); } return; } if (A.length % 2) c.winners.push(A.pop()!); c.pend = A.length / 2; for (const s of c.winners) s.send({ t: 'note', c: 'cup_bye' }); for (let i = 0; i < A.length; i += 2) this.match([[A[i], 1], [A[i + 1], 2]], () => new Arena(2, c.arena, false, 2), id + '-' + c.round + '-' + i); }
  private leaveLobby(s: Session) { const l = s.lobby; if (!l) return; s.lobby = null; l.m.delete(s); s.send({ t: 'lob', l: null }); if (!l.m.size) this.lobbies.delete(l.code); else { if (l.host === s) l.host = [...l.m.keys()][0]; this.lobCast(l); } }
  private lobCast(l: Lobby) { const o = { t: 'lob', l: { code: l.code, host: l.host.user?.name, mode: l.mode, arena: l.arena, size: l.size, m: [...l.m].map(([s, t]) => ({ n: s.user?.name, t, r: computeStats(s.look()).rating, lv: s.level() })) } }; for (const s of l.m.keys()) s.send(o); }
  on_duel(s: Session, m: any) { const f = [...this.on.values()].find(x => x.user!.name === m.to); if (!f || f === s) return this.err(s, 'offline'); f.invites.add(s.user!.id); const st = computeStats(s.look()); f.send({ t: 'duel', from: s.user!.name, id: s.user!.id, look: s.look(), r: st.rating, rating: s.user!.rating, lv: s.level() }); s.send({ t: 'ok', c: 'duel_sent' }); }
  on_duelok(s: Session, m: any) { const f = this.on.get(m.id); if (!f || !s.invites.delete(m.id)) return this.err(s, 'offline'); if (!m.ok) { f.send({ t: 'note', c: 'duel_no', n: s.user!.name }); return; } this.match([[f, 1], [s, 2]], () => new Arena(2, -1, false, 2)); }
  on_spec(s: Session, m: any) { const u = s.unit; if (u?.dead) u.spec = m.id | 0; }
  on_look(s: Session, m: any) { const f = [...this.on.values()].find(x => x.user!.name === m.n), u = f?.user ?? this.store.byName(String(m.n ?? '')); if (!u) return; const d = u.d, b = d.builds[d.ab] ?? d.builds[0]; s.send({ t: 'prof', n: u.name, xp: u.xp, rating: u.rating, kills: u.kills, wins: u.wins, c: d.c, ach: d.ach, on: !!f, look: { ...(b.size ? { size: b.size } : {}), name: b.name, parts: b.parts, paint: b.paint, weapons: MOUNTS.map(k => (b.weapons[k] ? d.w[b.weapons[k]!] : null)) } }); }

  // ---- social
  on_chat(s: Session, m: any) { const x = String(m.m ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 160); if (!x) return; const o = { t: 'chat', ch: m.ch === 'party' ? 'party' : 'all', n: s.user!.name, m: x }; for (const f of m.ch === 'party' && s.party ? s.party.m : this.on.values()) f.send(o); }
  on_mark(s: Session, m: any) { if (!s.unit || !s.room || !Number.isFinite(m.x) || !Number.isFinite(m.z)) return; for (const u of s.room.players()) if (u.ses && (u.team === s.unit.team && u.team > 0 || (s.party && u.ses.party === s.party) || u.ses === s)) u.ses.send({ t: 'mark', n: s.user!.name, x: m.x, z: m.z }); }
  on_fr(s: Session) { if (!s.user) return; const L = this.store.friends(s.user.id), ids = new Set(L.map(f => f.id)); s.send({ t: 'fr', f: L.map(f => ({ ...f, on: this.on.has(f.id), at: this.on.get(f.id)?.room?.mode.kind ?? '' })), on: [...this.on.values()].filter(x => x !== s && !ids.has(x.user!.id)).slice(0, 30).map(x => ({ id: x.user!.id, name: x.user!.name, rating: x.user!.rating, at: x.room?.mode.kind ?? '' })) }); }
  on_fadd(s: Session, m: any) { const u = this.store.byName(String(m.n ?? '')); if (!u || u.id === s.user!.id) return this.err(s, 'nouser'); this.store.befriend(s.user!.id, u.id); this.on_fr(s); const f = this.on.get(u.id); if (f) { this.on_fr(f); f.send({ t: 'note', c: 'fr_req', n: s.user!.name }); } }
  on_fdel(s: Session, m: any) { this.store.unfriend(s.user!.id, m.id | 0); this.on_fr(s); const f = this.on.get(m.id | 0); if (f) this.on_fr(f); }
  private presence(s: Session) { if (!s.user) return; for (const o of this.on.values()) if (o !== s) this.on_fr(o); }
  on_pinv(s: Session, m: any) { const f = [...this.on.values()].find(x => x.user!.name === m.n); if (!f || f === s) return this.err(s, 'offline'); if (!s.party) s.party = { id: this.pid++, m: new Set([s]) }; f.send({ t: 'pinv', from: s.user!.name, id: s.party.id }); this.partyCast(s.party); s.send({ t: 'ok', c: 'inv_sent' }); }
  on_pacc(s: Session, m: any) { const h = [...this.on.values()].find(x => x.party?.id === m.id); if (!h?.party || h.party.m.size >= 8) return this.err(s, 'offline'); if (s.party) this.leaveParty(s); s.party = h.party; s.party.m.add(s); this.partyCast(s.party); }
  on_plv(s: Session) { this.leaveParty(s); }
  private leaveParty(s: Session) { const p = s.party; if (!p) return; s.party = null; p.m.delete(s); s.send({ t: 'party', m: [] }); if (p.m.size === 1) { const [l] = p.m; l.party = null; l.send({ t: 'party', m: [] }); } else this.partyCast(p); }
  private partyCast(p: Party) { const o = { t: 'party', id: p.id, m: [...p.m].map(s => ({ n: s.user?.name, u: s.unit?.id ?? 0 })) }; for (const s of p.m) s.send(o); }
  on_board(s: Session, m: any) { const by = (['rating', 'kills', 'xp', 'wins'] as const).find(x => x === m.by) ?? 'rating'; for (const o of this.on.values()) if (o.user?.dirty) this.store.save(o.user); s.send({ t: 'board', by, r: this.store.board(by) }); }
  on_hist(s: Session) { s.send({ t: 'hist', r: this.store.history(s.user!.id) }); }

  // ---- results
  recordMatch(kind: string, units: Unit[], win: number | null, rows: any[], ranked: boolean) {
    const P = units.filter(u => u.ses?.user); if (ranked && P.length === 2 && win != null) { const [a, b] = P, ra = a.ses!.user!.rating, rb = b.ses!.user!.rating, e = 1 / (1 + 10 ** ((rb - ra) / 400)), sa = a.team === win ? 1 : 0, d = Math.round(32 * (sa - e)); a.ses!.user!.rating = Math.max(100, ra + d); b.ses!.user!.rating = Math.max(100, rb - d); rows.forEach(r => (r.dr = r.id === a.id ? d : r.id === b.id ? -d : 0)); }
    for (const u of P) { const w = win != null && u.team === win, S = u.ses!; S.reward({ xp: 60 + u.st.dmg * 0.05 + u.st.kills * 35 + (w ? 140 : 0), cr: 70 + u.st.dmg * 0.05 + u.st.kills * 40 + (w ? 170 : 0), al: 10 + (w ? 25 : 0) }, 'match'); S.count('matches', 1); if (w && kind !== 'waves') { S.user!.wins++; S.count('wins', 1); if (kind === 'br') { S.count('brwins', 1); S.drop(randomWeapon(3)); } } const r = rows.find(r => r.id === u.id); if (r) { r.xp = u.st.xp; r.cr = u.st.cr; r.al = u.st.al; } S.user!.dirty = true; this.store.save(S.user!); S.me(); }
    this.store.addMatch(kind, { win, rows: rows.map(r => ({ name: r.name, team: r.team, win: r.win, dmg: r.dmg, taken: r.taken, kills: r.kills, acc: r.acc, time: r.time, dr: r.dr })) }, P.map(u => u.ses!.user!.id));
    const room = P[0]?.ses?.room, id = room?.id.startsWith('c') && room.id !== 'city' && room.id !== 'coop' ? room.id.split('-')[0] : '', c = this.cups.get(id); if (c) { const w = P.find(u => u.team === win)?.ses ?? P[0]?.ses; if (w) c.winners.push(w); if (--c.pend <= 0) setTimeout(() => { c.alive = c.winners; this.cupRound(id); }, 9000); }
  }
}
export type { Build };
