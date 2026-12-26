/** Persistence. Runs on any synchronous SQLite: node:sqlite locally, Durable Object storage on Cloudflare. */
import type { Build } from '../shared/build.ts';
import { HEROES } from '../shared/data/heroes.ts'; import { MOUNTS } from '../shared/build.ts';
import { STARTER_PARTS } from '../shared/data/parts.ts';
import type { WeaponItem } from '../shared/data/weapons.ts';
export interface Sql { run(q: string, ...p: any[]): void; all(q: string, ...p: any[]): any[] }
export interface UserData { parts: string[]; mods: string[]; w: Record<string, WeaponItem>; builds: Build[]; ab: number; cr: number; al: number; cy: number; c: Record<string, number>; ach: string[]; sec: string[]; con: { day: number; base: Record<string, number>; done: string[] }; pvp: boolean; easy: boolean; wn: number }
export interface User { id: number; name: string; xp: number; rating: number; kills: number; wins: number; d: UserData; dirty?: boolean }
/** A new player starts with the six free heroes, their parts and their weapons. */
export const newData = (): UserData => {
  const d: UserData = { parts: [...STARTER_PARTS], mods: [], w: {}, builds: [], ab: 0, cr: 900, al: 90, cy: 0, c: {}, ach: [], sec: [], con: { day: 0, base: {}, done: [] }, pvp: false, easy: false, wn: 3 };
  for (const h of HEROES) { if (h.cost || h.lvl > 1) continue; for (const p of Object.values(h.parts)) if (!d.parts.includes(p)) d.parts.push(p); const weapons: any = {}; h.w.forEach((base, k) => { weapons[MOUNTS[k]] = null; if (base) { const uid = 's' + d.wn++; d.w[uid] = { uid, base, rar: 0, mods: {} }; weapons[MOUNTS[k]] = uid; } }); d.builds.push({ hero: h.id, name: h.n[1], parts: { ...h.parts }, weapons, paint: { ...h.paint } }); }
  d.c.heroes = d.builds.length; return d;
};
/** Accounts created before the hero roster existed receive the free heroes once; nothing they own is touched. */
export function upgrade(d: UserData): UserData { if (d.builds.some(b => b.hero)) return d; const n = newData(); for (const p of n.parts) if (!d.parts.includes(p)) d.parts.push(p); for (const b of n.builds) { for (const k in b.weapons) { const u = (b.weapons as any)[k]; if (!u) continue; const id = 'v' + d.wn++; d.w[id] = { ...n.w[u], uid: id }; (b.weapons as any)[k] = id; } d.builds.push(b); } d.c.heroes = n.builds.length; return d; }
export class Store {
  constructor(private db: Sql) {
    db.run('CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, lname TEXT NOT NULL UNIQUE, pass TEXT NOT NULL, salt TEXT NOT NULL, xp INTEGER DEFAULT 0, rating INTEGER DEFAULT 1000, kills INTEGER DEFAULT 0, wins INTEGER DEFAULT 0, data TEXT NOT NULL, created INTEGER NOT NULL)');
    db.run('CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, uid INTEGER NOT NULL, exp INTEGER NOT NULL)');
    db.run('CREATE TABLE IF NOT EXISTS friends(a INTEGER NOT NULL, b INTEGER NOT NULL, ok INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(a,b))');
    db.run('CREATE TABLE IF NOT EXISTS matches(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, mode TEXT NOT NULL, data TEXT NOT NULL)');
    db.run('CREATE TABLE IF NOT EXISTS match_players(mid INTEGER NOT NULL, uid INTEGER NOT NULL, PRIMARY KEY(uid, mid))');
    db.run('CREATE INDEX IF NOT EXISTS ix_users_rating ON users(rating)');
  }
  private row(r: any): User { const d = upgrade({ ...newData(), ...JSON.parse(r.data) }); return { id: Number(r.id), name: r.name, xp: Number(r.xp), rating: Number(r.rating), kills: Number(r.kills), wins: Number(r.wins), d }; }
  create(name: string, pass: string, salt: string): User | null { const l = name.toLowerCase(); if (this.db.all('SELECT id FROM users WHERE lname=?', l).length) return null; this.db.run('INSERT INTO users(name,lname,pass,salt,data,created) VALUES(?,?,?,?,?,?)', name, l, pass, salt, JSON.stringify(newData()), Date.now()); return this.byName(name); }
  byName(name: string): User | null { const r = this.db.all('SELECT * FROM users WHERE lname=?', name.toLowerCase()); return r[0] ? this.row(r[0]) : null; }
  byId(id: number): User | null { const r = this.db.all('SELECT * FROM users WHERE id=?', id); return r[0] ? this.row(r[0]) : null; }
  secret(name: string): { id: number; pass: string; salt: string } | null { const r = this.db.all('SELECT id,pass,salt FROM users WHERE lname=?', name.toLowerCase()); return r[0] ? { id: Number(r[0].id), pass: r[0].pass, salt: r[0].salt } : null; }
  save(u: User) { this.db.run('UPDATE users SET xp=?,rating=?,kills=?,wins=?,data=? WHERE id=?', Math.round(u.xp), Math.round(u.rating), u.kills, u.wins, JSON.stringify(u.d), u.id); u.dirty = false; }
  addToken(hash: string, uid: number) { this.db.run('DELETE FROM sessions WHERE exp<?', Date.now()); this.db.run('INSERT INTO sessions(hash,uid,exp) VALUES(?,?,?)', hash, uid, Date.now() + 90 * 864e5); }
  token(hash: string): number | null { const r = this.db.all('SELECT uid FROM sessions WHERE hash=? AND exp>?', hash, Date.now()); return r[0] ? Number(r[0].uid) : null; }
  dropToken(hash: string) { this.db.run('DELETE FROM sessions WHERE hash=?', hash); }
  friends(id: number): { id: number; name: string; ok: boolean; mine: boolean; rating: number }[] { return this.db.all('SELECT u.id,u.name,u.rating,f.ok,(f.a=?) AS mine FROM friends f JOIN users u ON u.id=CASE WHEN f.a=? THEN f.b ELSE f.a END WHERE f.a=? OR f.b=?', id, id, id, id).map(r => ({ id: Number(r.id), name: r.name, ok: !!Number(r.ok), mine: !!Number(r.mine), rating: Number(r.rating) })); }
  befriend(a: number, b: number) { const r = this.db.all('SELECT a,ok FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)', a, b, b, a)[0]; if (!r) this.db.run('INSERT INTO friends(a,b,ok) VALUES(?,?,0)', a, b); else if (Number(r.a) === b) this.db.run('UPDATE friends SET ok=1 WHERE a=? AND b=?', b, a); }
  unfriend(a: number, b: number) { this.db.run('DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)', a, b, b, a); }
  addMatch(mode: string, data: any, uids: number[]) { this.db.run('INSERT INTO matches(at,mode,data) VALUES(?,?,?)', Date.now(), mode, JSON.stringify(data)); const id = Number(this.db.all('SELECT MAX(id) AS m FROM matches')[0].m); for (const u of uids) this.db.run('INSERT INTO match_players(mid,uid) VALUES(?,?)', id, u); }
  history(uid: number) { return this.db.all('SELECT m.at,m.mode,m.data FROM match_players p JOIN matches m ON m.id=p.mid WHERE p.uid=? ORDER BY m.id DESC LIMIT 20', uid).map(r => ({ at: Number(r.at), mode: r.mode, ...JSON.parse(r.data) })); }
  board(by: 'rating' | 'kills' | 'xp' | 'wins') { return this.db.all(`SELECT name,rating,kills,wins,xp FROM users ORDER BY ${by} DESC, id LIMIT 30`).map(r => ({ name: r.name, rating: Number(r.rating), kills: Number(r.kills), wins: Number(r.wins), xp: Number(r.xp) })); }
}
