/** Game modes: rules that sit on top of the Room simulation. Add a class here to add a mode. */
import { MISSIONS, NPCS, type MissionDef } from '../shared/data/npcs.ts';
import { WEAPON_LIST, type WeaponItem, WMODS_BY, slotsFor, RAR_SOCKETS } from '../shared/data/weapons.ts';
import { DEFAULT_BUILD, Z } from '../shared/build.ts';
import { TICK } from '../shared/move.ts';
import { clamp, dist2, lerp } from '../shared/math.ts';
import { HUB, SECRETS, WATER_Y, terrainY } from '../shared/world/gen.ts';
import { rampY } from '../shared/world/collide.ts';
import type { Pickup, Room } from './room.ts';
import type { Unit } from './unit.ts';

export abstract class Mode {
  room!: Room; abstract kind: string; zone: { x: number; z: number; r: number } | null = null;
  init() {} join(_u: Unit) {} leave(_u: Unit) {} sync(_u: Unit) {} tick(_dt: number) {} kill(_v: Unit, _k: Unit | null) {} use(_u: Unit) {} pickup(_u: Unit, _p: Pickup) {}
  info(): any { return {}; } hostile(a: Unit, b: Unit) { return a.team !== b.team; } safeAt(_x: number, _z: number) { return false; } canDown(_u: Unit) { return false; }
  /** Rewards for destroying an NPC go to everyone who damaged it. */
  npcReward(v: Unit, k: Unit | null) { const d = NPCS[v.def]; if (!d) return; for (const [id, at] of v.lastBy) { const u = this.room.units.get(id); if (!u?.ses || this.room.sec - at > 40) continue; const f = u === k ? 1 : 0.7; u.ses.reward({ xp: d.xp * f, cr: d.cr * f, al: d.al * f, cy: d.boss ? 4 : 0 }, 'npc'); u.ses.count('npc', 1); if (d.boss) { u.ses.count('bosses', 1); u.ses.drop(randomWeapon(3 + (Math.random() < 0.35 ? 1 : 0))); } else if (Math.random() < 0.05 + d.skill * 0.03) u.ses.drop(randomWeapon(Math.min(3, d.skill + (Math.random() < 0.3 ? 1 : 0)))); } }
}
let wid = 0;
export function randomWeapon(rar: number): WeaponItem {
  const lv = 3 + rar * 3, pool = WEAPON_LIST.filter(w => w.lvl <= lv), b = pool[Math.floor(Math.random() * pool.length)], mods: any = {}; const sl = slotsFor(b).slice().sort(() => Math.random() - 0.5).slice(0, Math.min(rar + 1, RAR_SOCKETS[rar])); for (const s of sl) { const o = WMODS_BY[s]; mods[s] = o[Math.floor(Math.random() * o.length)].id; }
  return { uid: 'l' + Date.now().toString(36) + (wid++).toString(36), base: b.id, rar, mods };
}

// ============================================================ free roam
interface Mission { def: MissionDef; st: 'idle' | 'on' | 'cool'; t: number; wave: number; left: number; units: number[]; ally: number; done: number; who: Set<number> }
export class FreeRoam extends Mode {
  kind = 'roam'; ms: Mission[] = MISSIONS.map(def => ({ def, st: 'idle', t: 0, wave: 0, left: 0, units: [], ally: 0, done: 0, who: new Set() })); camps: { units: number[]; at: number }[] = []; event: { id: string; x: number; z: number; until: number; boss: number } | null = null; evT = 150; evN = 0; gid = 1;
  constructor(public coop = false) { super(); }
  init() { const w = this.room.col.w; this.camps = w.camps.map(() => ({ units: [], at: 0 })); for (const n of w.nodes) this.node(n.x, n.y, n.z, n.tier); for (let i = 0; i < 4; i++) this.toy(i); }
  /** Practice robots around the plaza: every attack button does something from the very first second, and hitting them is harmless fun. */
  private toys: number[] = []; private toy(i: number) { const a = i * Math.PI / 2 + Math.PI / 4, [x, z] = this.freeSpot(HUB.x + Math.sin(a) * 33, HUB.z + Math.cos(a) * 33), u = this.room.spawnNpc(['raider', 'scrapper', 'lancer', 'bulwark'][i], x, z, {}); u.kind = 'dummy'; u.brain = null; u.b.yaw = Math.atan2(HUB.x - x, HUB.z - z); u.max = u.max.map(m => m * 0.7); u.hp = [...u.max]; this.toys[i] = u.id; }
  private node(x: number, y: number, z: number, tier: number) { this.room.addPick('node', x, y, z, tier); }
  join(u: Unit) { const a = Math.random() * 6.28; this.room.respawn(u, HUB.x + Math.sin(a) * 22, HUB.z + Math.cos(a) * 22, a); u.invuln = 1; }
  safeAt(x: number, z: number) { return dist2(x, z, HUB.x, HUB.z) < HUB.r; }
  hostile(a: Unit, b: Unit) { const oa = a.owner ? this.room.units.get(a.owner) ?? a : a, ob = b.owner ? this.room.units.get(b.owner) ?? b : b; if (oa === ob) return false; const pa = oa.kind === 'player', pb = ob.kind === 'player'; if (pa && pb) return !this.coop && !oa.peace && !ob.peace && !(oa.ses && ob.ses && oa.ses.party && oa.ses.party === ob.ses.party); if (oa.kind === 'ally' || ob.kind === 'ally') return !(pa || pb) && oa.kind !== ob.kind; return pa !== pb; }
  sync(u: Unit) { u.ses?.send({ t: 'ms', m: this.ms.map(m => this.pub(m)), ev: this.event }); }
  private pub(m: Mission) { const v = m.ally ? this.room.units.get(m.ally) : null; return { id: m.def.id, st: m.st, t: Math.round(m.t), wave: m.wave, left: m.left, done: m.done, nx: m.def.pts && m.def.kind === 'race' ? m.def.pts[Math.min(m.wave, m.def.pts.length - 1)] : null, sp: m.def.kind === 'rescue' ? m.units.map(i => this.room.units.get(i)).filter(u => u && u.kind === 'ally' && u.downed).map(u => [Math.round(u!.b.x), Math.round(u!.b.z)]) : null, ax: v?.b.x, az: v?.b.z, ah: v ? v.hp[6] / v.max[6] : 0 }; }
  private cast(m: Mission) { for (const u of this.room.players()) u.ses?.send({ t: 'ms1', m: this.pub(m) }); }
  use(u: Unit) { if (u.dead) return; for (const m of this.ms) if (m.st === 'idle' && dist2(u.b.x, u.b.z, m.def.x, m.def.z) < 18) { this.start(m, u); return; } }
  /** Fast travel to a mission from the menu or the mission list: starts it, or joins one that is running. */
  go(id: string, u: Unit): number { const m = this.ms.find(x => x.def.id === id); if (!m) return -1; if (m.st === 'cool') return Math.ceil(m.t); const on = m.st === 'on', v = m.ally ? this.room.units.get(m.ally) : null, [x, z] = this.freeSpot(on && v ? v.b.x + 8 : m.def.x + 3, on && v ? v.b.z + 8 : m.def.z), f = m.def.pts?.[0] ?? [m.def.tx ?? m.def.x, m.def.tz ?? m.def.z + 50]; this.room.respawn(u, x, z, Math.atan2(f[0] - x, f[1] - z)); if (on) { m.who.add(u.id); this.cast(m); } else this.start(m, u); return 0; }
  private spawnAround(m: Mission, x: number, z: number, n: number, r: number) { const g = this.gid++, k = 1 + (Math.max(1, m.who.size) - 1) * 0.35; const pool = m.def.kind === 'boss' ? m.def.npcs.slice(1) : m.def.npcs; if (!pool.length) return; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + Math.random(), [px, pz] = this.freeSpot(x + Math.cos(a) * r, z + Math.sin(a) * r); const def = pool[(i + m.wave) % pool.length], u = this.room.spawnNpc(def, px, pz, { lvl: k * (0.75 + m.def.diff * 0.2), leash: 160, group: g }); u.brain!.hx = x; u.brain!.hz = z; m.units.push(u.id); } }
  freeSpot(x: number, z: number): [number, number] { for (let k = 0; k < 24; k++) { const a = k * 2.4, r = k * 2.2, px = clamp(x + Math.cos(a) * r, -940, 940), pz = clamp(z + Math.sin(a) * r, -940, 940), y = this.room.col.floor(px, pz, terrainY(px, pz), 1); if (!this.room.col.blocked(px, pz, y, 2.6, 8, 1.2)) return [px, pz]; } return [x, z]; }
  start(m: Mission, u: Unit) {
    const d = m.def, R = this.room; m.st = 'on'; m.t = d.time; m.wave = 0; m.done = 0; m.units = []; m.ally = 0; m.who = new Set([u.id]); for (const v of R.players()) if (dist2(v.b.x, v.b.z, d.x, d.z) < 150 || (u.ses?.party && v.ses?.party === u.ses.party)) m.who.add(v.id); R.evAll('mi', d.id, 'start', u.name);
    if (d.kind === 'defend') { const t = R.spawnNpc('hauler', d.x, d.z, { team: 1 }); t.kind = 'ally'; t.name = 'Relay'; t.brain = null; m.ally = t.id; m.left = d.n1!; }
    else if (d.kind === 'convoy') { for (let i = 0; i < d.n1!; i++) { const v = R.spawnNpc('hauler', d.x, d.z - i * 26, { veh: true, leash: 9999 }); v.b.yaw = 0; v.brain!.yaw = 0; v.brain!.path = [{ x: d.x, z: 385 }, { x: d.x, z: 495 }, { x: -385, z: 495 }, { x: -385, z: 55 }, { x: -495, z: 55 }, { x: -600, z: 0 }]; v.s.veh.top = 21; m.units.push(v.id); } m.left = d.n1!; this.spawnAround(m, d.x + 12, d.z + 20, 2, 10); }
    else if (d.kind === 'escort') { const t = R.spawnNpc('hauler', d.x, d.z + 6, { team: 1, veh: true }); t.kind = 'ally'; t.name = 'Transport'; t.b.yaw = 0; t.brain!.yaw = 0; t.brain!.path = d.pts ? d.pts.map(([x, z]) => ({ x, z })) : [{ x: 55, z: 400 }, { x: 55, z: 500 }, { x: 40, z: 570 }, { x: d.tx!, z: d.tz! }]; if (d.pts) { t.b.yaw = t.brain!.yaw = Math.PI; } t.s.veh.top = 13; m.ally = t.id; m.left = 1; this.spawnAround(m, d.x, d.z + (d.pts ? -90 : 90), 3, 16); }
    else if (d.kind === 'collect') { m.left = d.n1!; this.spawnAround(m, d.x, d.z - 40, 5, 22); for (let i = 0; i < d.n1!; i++) { const [x, z] = this.freeSpot(d.x + Math.cos(i * 1.7) * 60, d.z - 40 + Math.sin(i * 1.7) * 60); R.addPick('data', x, R.col.floor(x, z, terrainY(x, z), 1), z, 2, d.id); } }
    else if (d.kind === 'hunt') { m.left = d.n1!; this.spawnAround(m, d.x, d.z, 4, 55); }
    else if (d.kind === 'reach') { m.left = 1; const g = d.tx!, h = d.tz!; for (const [x, z, y] of [[-815, 585, -14], [-765, 615, -14], [-812, 616, -14]]) m.units.push(R.spawnNpc(d.npcs[m.units.length % 2], x, z, { y, leash: 45, group: 77 }).id); void g; void h; }
    else if (d.kind === 'race') { m.left = d.pts!.length; }
    else if (d.kind === 'rescue') { m.left = d.n1!; for (let i = 0; i < d.n1!; i++) { const a = i * 1.6 + 0.6, [x, z] = this.freeSpot(d.x + Math.cos(a) * 62, d.z + Math.sin(a) * 62), t = R.spawnNpc('mender', x, z, { team: 1 }); t.kind = 'ally'; t.name = 'Worker'; t.brain = null; t.downed = true; t.bleed = 1e9; t.invuln = 1e9; m.units.push(t.id); } this.spawnAround(m, d.x, d.z, 5, 55); }
    else if (d.kind === 'boss') { m.left = 1; const [bx, bz] = this.freeSpot(d.x + (d.x < -500 ? -60 : 0), d.z + (d.x < -500 ? 0 : d.z < 0 ? -55 : 60)); const b = R.spawnNpc(d.boss!, bx, bz, { lvl: 0.8 + 0.4 * m.who.size, leash: 170, group: 88 }); m.units.push(b.id); this.spawnAround(m, bx, bz, 2, 24); }
    this.cast(m);
  }
  private end(m: Mission, ok: boolean) {
    const d = m.def, R = this.room; m.st = 'cool'; m.t = ok ? 30 : 8; for (const id of m.units) { const v = R.units.get(id); if (v && !v.dead) { v.dead = true; v.gone = 4; } } if (m.ally) { const v = R.units.get(m.ally); if (v) { v.dead = true; v.gone = 3; } } for (const p of [...R.picks.values()]) if (p.k === 'data' && p.item === d.id) R.delPick(p);
    if (ok) for (const id of m.who) { const u = R.units.get(id); if (!u?.ses) continue; u.ses.reward({ xp: d.xp, cr: d.cr, al: d.al, cy: d.cy }, 'mission'); u.ses.count('m_' + d.id, 1); u.ses.count('missions', 1); if (d.kind === 'race') u.ses.count('races', 1); if (d.diff > 1 || Math.random() < 0.4) u.ses.drop(randomWeapon(clamp(d.diff - 1 + (Math.random() < 0.4 ? 1 : 0), 0, 4))); }
    R.evAll('mi', d.id, ok ? 'win' : 'fail', ''); this.cast(m);
  }
  kill(v: Unit, k: Unit | null) {
    if (v.kind === 'npc') { this.npcReward(v, k); if (Math.random() < 0.4) this.room.addPick(Math.random() < 0.6 ? 'repair' : 'alloy', v.b.x, v.b.y, v.b.z, 0); for (const m of this.ms) if (m.st === 'on' && m.units.includes(v.id)) { if (m.def.kind === 'hunt' || (m.def.kind === 'convoy' && v.def === 'hauler') || (m.def.kind === 'boss' && v.def === m.def.boss)) { m.left--; m.done++; this.cast(m); } } if (this.event && this.event.boss === v.id) { this.room.evAll('we', 'end'); this.event = null; } }
    else if (v.kind === 'player') { v.respawn = 5; if (k?.ses && k !== v) { k.ses.reward({ xp: 70, cr: 80, al: 8 }, 'kill'); k.ses.count('kills', 1); } }
  }
  pickup(u: Unit, p: Pickup) {
    const S = u.ses, R = this.room; if (!S) return; if (p.k === 'node') { const al = [8, 16, 30, 60][p.tier]; S.reward({ xp: 10 + p.tier * 8, cr: 12 + p.tier * 14, al, cy: p.tier === 3 ? 1 : 0 }, 'node'); S.count('nodes', 1); R.delPick(p, u.id); this.back.push({ at: R.sec + 100 + p.tier * 60, x: p.x, y: p.y, z: p.z, tier: p.tier }); }
    else if (p.k === 'data') { const m = this.ms.find(m => m.def.id === p.item); R.delPick(p, u.id); if (m && m.st === 'on') { m.who.add(u.id); m.left--; m.done++; this.cast(m); } } else if (p.k === 'repair') { if (u.hp.every((h, i) => h >= u.max[i])) return; for (let i = 0; i < 7; i++) u.hp[i] = Math.min(u.max[i], u.hp[i] + u.max[i] * 0.3); R.delPick(p, u.id); R.ev(u.b.x, u.b.z, 'hl', u.id); } else if (p.k === 'alloy') { S.reward({ xp: 0, cr: 0, al: 12 }, 'node'); R.delPick(p, u.id); }
  }
  private back: { at: number; x: number; y: number; z: number; tier: number }[] = [];
  tick(dt: number) {
    const R = this.room, P = R.players(); for (const u of P) { if (u.dead && (u.respawn -= dt) <= 0) this.join(u); } if (R.n % 120 === 0) this.toys.forEach((id, i) => { if (!R.units.has(id)) this.toy(i); });
    for (const m of this.ms) if (m.st === 'on' && m.def.kind === 'race') for (const u of P) if (m.who.has(u.id) && !u.dead) { const q = m.def.pts![m.wave]; if (q && dist2(u.b.x, u.b.z, q[0], q[1]) < 17) { m.wave++; m.left--; m.done++; R.evAll('rg', m.def.id, m.wave); if (m.left <= 0) { const spare = m.t; this.end(m, true); if (spare > m.def.time * 0.3) for (const id of m.who) R.units.get(id)?.ses?.reward({ xp: 80, cr: 150, al: 20, cy: 0 }, 'fast'); } else this.cast(m); break; } }
    if (R.n % 15) return; const s = dt * 15;
    for (const u of P) if (!u.dead && u.ses) for (const x of SECRETS) if (dist2(u.b.x, u.b.z, x.x, x.z) < x.r && (x.y == null || (x.y > 0 ? u.b.y > x.y : u.b.y < x.y + 4))) u.ses.discover(x.id);
    for (const b of this.back.filter(b => b.at < R.sec)) this.node(b.x, b.y, b.z, b.tier); this.back = this.back.filter(b => b.at >= R.sec);
    for (const p of [...R.picks.values()]) if ((p.k === 'repair' || p.k === 'alloy') && R.t - p.at! > 60000) R.delPick(p);
    // camps
    R.col.w.camps.forEach((c, i) => { const k = this.camps[i]; k.units = k.units.filter(id => { const u = R.units.get(id); return u && !u.dead; }); if (!k.units.length && !k.at) k.at = R.sec + (R.n < 60 ? 0 : 75); if (k.at && R.sec > k.at && !P.some(p => dist2(p.b.x, p.b.z, c.x, c.z) < 70)) { k.at = 0; const g = this.gid++, T = [['scrapper', 'raider', 'scrapper'], [['raider', 'scrapper', 'raider'], ['spider', 'spider', 'hound'], ['hound', 'raider', 'hound']][i % 3], [['raider', 'lancer', 'bulwark', 'wasp'], ['ember', 'sapper', 'hound', 'raider'], ['froster', 'raider', 'mender', 'wasp']][i % 3], [['elite', 'lancer', 'bulwark', 'raider', 'wasp'], ['elite', 'ember', 'froster', 'gunship', 'mender']][i % 2]][c.tier]; for (let q = 0; q < c.n; q++) { const [x, z] = this.freeSpot(c.x + Math.cos(q * 2) * 16, c.z + Math.sin(q * 2) * 16); k.units.push(R.spawnNpc(T[q % T.length], x, z, { leash: 60, group: g, lvl: 0.7 + c.tier * 0.12 }).id); } } });
    // missions
    for (const m of this.ms) {
      if (m.st === 'idle') continue; m.t -= s; const d = m.def; if (m.st === 'cool') { if (m.t <= 0) { m.st = 'idle'; this.cast(m); } continue; }
      const alive = m.units.filter(id => { const u = R.units.get(id); return u && !u.dead; }).length, near = P.filter(u => m.who.has(u.id) && !u.dead); if (!P.some(u => m.who.has(u.id))) { this.end(m, false); continue; }
      const ally = m.ally ? R.units.get(m.ally) : null; if (m.ally && (!ally || ally.dead)) { this.end(m, false); continue; }
      if (d.kind === 'defend') { if (!alive) { if (m.wave >= d.n1!) { this.end(m, true); continue; } m.wave++; if (ally) { for (let k = 0; k < 7; k++) ally.hp[k] = Math.min(ally.max[k], ally.hp[k] + ally.max[k] * 0.25); } m.left = d.n1! - m.wave + 1; this.spawnAround(m, d.x, d.z, 2 + m.wave + m.who.size, 60); for (const id of m.units) { const u = R.units.get(id); if (u?.brain) { u.brain.threat.set(m.ally, 60); u.brain.guard = m.ally; } } } }
      else if (d.kind === 'convoy') { const esc = m.units.some(id => { const u = R.units.get(id); return u && !u.dead && u.brain?.path && u.brain.pi >= u.brain.path.length; }); if (m.left <= 0) { this.end(m, true); continue; } if (esc) { this.end(m, false); continue; } }
      else if (d.kind === 'escort') { if (ally && dist2(ally.b.x, ally.b.z, d.tx!, d.tz!) < 18) { this.end(m, true); continue; } if (alive < 2 && m.wave < 4) { m.wave++; this.spawnAround(m, ally!.b.x, ally!.b.z + 60, 3, 14); for (const id of m.units) { const u = R.units.get(id); if (u?.brain) u.brain.guard = m.ally; } } }
      else if (d.kind === 'hunt') { if (m.left <= 0) { this.end(m, true); continue; } if (alive < Math.min(4, m.left)) this.spawnAround(m, d.x, d.z, Math.min(3, m.left - alive), 50); }
      else if (d.kind === 'race') { /* handled every tick */ }
      else if (d.kind === 'rescue') { for (const id of m.units) { const v = R.units.get(id); if (!v || v.kind !== 'ally' || !v.downed) continue; const h = near.find(u => dist2(u.b.x, u.b.z, v.b.x, v.b.z) < 10); if (!h) { v.revive = 0; continue; } v.revive += s / 2.4; if (v.revive >= 1) { v.downed = false; v.gone = 0; m.left--; m.done++; R.ev(v.b.x, v.b.z, 'hl', v.id); R.evAll('rq', v.id, h.id); for (const q of m.who) R.units.get(q)?.ses?.count('rescued', 1); this.cast(m); } } if (m.left <= 0) { this.end(m, true); continue; } }
      else if (d.kind === 'reach') { if (near.some(u => dist2(u.b.x, u.b.z, d.tx!, d.tz!) < 14 && u.b.y < -8) && !alive) { this.end(m, true); continue; } }
      else if (m.left <= 0) { this.end(m, true); continue; }
      if (m.t <= 0) this.end(m, false); else if (R.n % 60 === 0) this.cast(m);
    }
    // city-wide event: an elite patrol lands somewhere visible
    this.evT -= s; if (this.evT <= 0 && P.length) { this.evT = 360; const c = [[-165, 55], [165, 275], [-275, -275], [275, 55], [55, -165], [-55, 385]][Math.floor(Math.random() * 6)], kind = ['warden', 'meteor', 'pack'][this.evN++ % 3]; let boss = 0; if (kind === 'meteor') { for (let k = 0; k < 9; k++) { const a = k * 0.7, [x, z] = this.freeSpot(c[0] + Math.cos(a) * (8 + k * 3), c[1] + Math.sin(a) * (8 + k * 3)); R.later.push({ at: R.t + 4000 + k * 700, f: () => { const y = R.col.floor(x, z, 200, 1); R.ev(x, z, 'x', 0, x, y + 0.5, z, 8, 'fire'); this.node(x, y, z, k % 3 === 0 ? 3 : 2); } }); } }
      else { const L = kind === 'warden' ? ['elite', 'raider', 'raider'] : ['hound', 'hound', 'hound', 'hound', 'spider', 'spider']; L.forEach((d, k) => { const [x, z] = this.freeSpot(c[0] + Math.cos(k) * 10, c[1] + Math.sin(k) * 10), v = R.spawnNpc(d, x, z, { lvl: k ? 1 : kind === 'warden' ? 1.6 + P.length * 0.3 : 1.2, leash: 90, group: 99 }); if (!k) { boss = v.id; if (kind === 'warden') v.scale = 1.3; } }); } this.event = { id: kind, x: c[0], z: c[1], until: R.sec + 240, boss }; R.evAll('we', kind, c[0], c[1]); } if (this.event && R.sec > this.event.until) { const v = R.units.get(this.event.boss); if (v) { v.dead = true; v.gone = 5; } this.event = null; R.evAll('we', 'end'); }
  }
}

// ============================================================ arena modes
export const ARENAS = [{ id: 'canyon', n: ['Downtown Crossing', 'تقاطع وسط المدينة'], x: 55, z: -55, r: 95 }, { id: 'port', n: ['Container Yard', 'ساحة الحاويات'], x: 440, z: -55, r: 90 }, { id: 'desert', n: ['Desert Bowl', 'حوض الصحراء'], x: -640, z: 330, r: 100 }, { id: 'fort', n: ['Fort Halden', 'قاعدة هالدن'], x: -730, z: 0, r: 115 }, { id: 'field', n: ['Airfield', 'المطار'], x: 0, z: 640, r: 110 }, { id: 'stadium', n: ['Sadim Stadium', 'استاد سديم'], x: 0, z: 330, r: 58 }, { id: 'fair', n: ['Sadim Funfair', 'مدينة الألعاب'], x: 165, z: 220, r: 85 }, { id: 'outpost', n: ['Outpost Nine', 'الموقع التاسع'], x: 130, z: -715, r: 95 }];
abstract class Match extends Mode {
  phase: 'wait' | 'count' | 'live' | 'end' = 'wait'; time = 4; results: any = null; roster = new Map<number, Unit>();
  protected bcast(o: any) { for (const u of this.room.players()) u.ses?.send(o); }
  protected finish(win: number | null, extra: any = {}) {
    if (this.phase === 'end') return; this.phase = 'end'; this.time = 14; const rows = [...this.roster.values()].map(u => ({ id: u.id, name: u.name, team: u.team, win: win != null && u.team === win, ...u.st, dmg: Math.round(u.st.dmg), taken: Math.round(u.st.taken), time: Math.round(u.st.time), acc: u.st.shots ? u.st.hits / u.st.shots : 0 })); rows.sort((a, b) => (b.win ? 1 : 0) - (a.win ? 1 : 0) || (a.place || 99) - (b.place || 99) || b.dmg - a.dmg);
    this.results = { t: 'end', mode: this.kind, win, rows, ...extra }; this.room.hub.recordMatch(this.kind, [...this.roster.values()], win, rows, !!extra.ranked); this.bcast(this.results);
  }
}
export class Arena extends Match {
  kind = 'duel'; a = ARENAS[0]; limit = 240;
  constructor(public teams: number, arena: number, public ranked = false, public expect = 2) { super(); this.a = ARENAS[arena] ?? ARENAS[Math.floor(Math.random() * ARENAS.length)]; if (teams > 2) this.kind = 'ffa'; }
  init() { this.zone = { x: this.a.x, z: this.a.z, r: this.a.r }; }
  info() { return { arena: this.a, phase: this.phase, time: this.time, ranked: this.ranked, zone: this.zone }; }
  join(u: Unit) { if (this.phase === 'live' || this.phase === 'end') { u.dead = true; u.respawn = 1e9; return; } const cnt = new Map<number, number>(); for (const v of this.roster.values()) cnt.set(v.team, (cnt.get(v.team) ?? 0) + 1); let t = u.ses?.wantTeam ?? 0; if (!t) { t = 1; for (let k = 1; k <= this.teams; k++) if ((cnt.get(k) ?? 0) < (cnt.get(t) ?? 0)) t = k; } u.team = t; u.peace = false; this.roster.set(u.id, u); this.place(u); if (this.roster.size >= this.expect) { this.phase = 'count'; this.time = 5; } this.push(); }
  private place(u: Unit) { const a = (u.team - 1) / this.teams * 6.28 + Math.random() * 0.25, [x, z] = new FreeSpot(this.room).find(this.a.x + Math.cos(a) * this.a.r * 0.6, this.a.z + Math.sin(a) * this.a.r * 0.6); this.room.respawn(u, x, z, Math.atan2(this.a.x - x, this.a.z - z)); u.invuln = 999; }
  private push() { this.bcast({ t: 'mst', phase: this.phase, time: this.time, teams: [...this.roster.values()].map(u => ({ id: u.id, n: u.name, t: u.team, d: u.dead, r: u.s.rating })) }); }
  leave(u: Unit) { if (this.phase === 'live') { u.dead = true; this.check(); } else if (this.phase !== 'end') this.roster.delete(u.id); }
  kill(v: Unit, k: Unit | null) { if (k?.ses && v.kind === 'player') k.ses.count('kills', 1); this.push(); this.check(); }
  private check() { if (this.phase !== 'live') return; const alive = new Set([...this.roster.values()].filter(u => !u.dead && this.room.units.has(u.id)).map(u => u.team)); if (alive.size <= 1) this.finish([...alive][0] ?? null, { ranked: this.ranked, arena: this.a.id }); }
  tick(dt: number) {
    this.time -= dt; const R = this.room;
    if (this.phase === 'count') { for (const u of this.roster.values()) { u.b.root = 0.2; u.heal(); } if (this.time <= 0) { this.phase = 'live'; this.time = this.limit; for (const u of this.roster.values()) { u.invuln = 0; u.st.time = 0; } this.push(); } }
    else if (this.phase === 'live') { if (R.n % 15 === 0) for (const u of R.players()) if (!u.dead && dist2(u.b.x, u.b.z, this.a.x, this.a.z) > this.a.r) { R.damage(u, 24, 0.9, Z.torso, null, { w: 'zone' }); } if (this.time < 45 && this.zone) this.zone.r = Math.max(28, this.zone.r - dt * 1.5), this.a = { ...this.a, r: this.zone.r }, R.n % 30 === 0 && this.bcast({ t: 'zone', z: this.zone, n: null, dps: 48 }); if (this.time <= 0) { const h = new Map<number, number>(); for (const u of this.roster.values()) if (!u.dead) h.set(u.team, (h.get(u.team) ?? 0) + u.hp[6] / u.max[6]); this.finish([...h].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null, { ranked: this.ranked, arena: this.a.id }); } else if (R.n % 60 === 0) this.push(); }
    else if (this.phase === 'end' && this.time <= 0) R.over = true;
  }
}
class FreeSpot { constructor(private R: Room) {} find(x: number, z: number): [number, number] { return FreeRoam.prototype.freeSpot.call({ room: this.R } as any, x, z); } }

const BO = ['colossus', 'titan', 'glacier', 'tyrant', 'wyrm'];
/** Co-operative survival: every player on one side, escalating Choir waves on the other. */
export class Waves extends Match {
  kind = 'waves'; a = ARENAS[3]; wave = 0; ids: number[] = [];
  constructor(arena: number, public expect = 1) { super(); this.a = ARENAS[arena] ?? ARENAS[3]; } init() { this.zone = { x: this.a.x, z: this.a.z, r: this.a.r }; this.phase = 'count'; this.time = 8; }
  info() { return { arena: this.a, phase: this.phase, time: this.time, zone: this.zone, wave: this.wave }; } canDown(u: Unit) { return u.kind === 'player' && this.room.players().some(v => v !== u && !v.dead && !v.downed); }
  hostile(a: Unit, b: Unit) { const p = (u: Unit) => u.kind === 'player' || u.owner > 0; return p(a) !== p(b); }
  join(u: Unit) { u.team = 1; this.roster.set(u.id, u); const [x, z] = new FreeSpot(this.room).find(this.a.x + Math.random() * 16 - 8, this.a.z + Math.random() * 16 - 8); this.room.respawn(u, x, z); this.push(); }
  private push() { this.bcast({ t: 'mst', phase: this.phase, time: this.time, wave: this.wave, left: this.ids.length, teams: [...this.roster.values()].map(u => ({ id: u.id, n: u.name, t: 1, d: u.dead, r: u.s.rating })) }); }
  kill(v: Unit, k: Unit | null) { if (v.kind === 'npc') { this.npcReward(v, k); if (Math.random() < 0.35) this.room.addPick('repair', v.b.x, v.b.y, v.b.z); this.ids = this.ids.filter(i => i !== v.id); this.push(); } else if (!this.room.players().some(u => !u.dead && !u.downed)) this.finish(null, { wave: this.wave }); }
  pickup(u: Unit, p: Pickup) { for (let i = 0; i < 7; i++) u.hp[i] = Math.min(u.max[i], u.hp[i] + u.max[i] * 0.3); this.room.delPick(p, u.id); }
  tick(dt: number) {
    const R = this.room; this.time -= dt; if (this.phase === 'end') { if (this.time <= 0) R.over = true; return; }
    if (R.n % 15 === 0) for (const u of R.players()) if (!u.dead && dist2(u.b.x, u.b.z, this.a.x, this.a.z) > this.a.r + 10) R.damage(u, 14, 0.9, Z.torso, null, { w: 'zone' });
    if (!this.ids.length && this.phase === 'live') { for (const u of R.players()) { if (u.dead) this.join(u); u.downed = false; u.ses?.reward({ xp: 40 + this.wave * 15, cr: 50 + this.wave * 25, al: 6 + this.wave * 3 }, 'wave'); } if (this.wave >= 10) { for (const u of R.players()) u.ses?.drop(randomWeapon(4)); this.finish(1, { wave: this.wave }); return; } this.phase = 'count'; this.time = 9; this.push(); }
    if (this.phase === 'count' && this.time <= 0) { this.wave++; this.phase = 'live'; const n = Math.max(1, R.players().length), T = this.wave % 5 === 0 ? [BO[Math.floor(Math.random() * BO.length)], 'raider', 'hound'] : ['scrapper', 'raider', 'spider', 'hound', 'wasp', 'sapper', 'lancer', 'ember', 'froster', 'bulwark', 'gunship', 'mender', 'elite'].slice(Math.max(0, this.wave - 5), 3 + this.wave), c = this.wave % 5 === 0 ? 2 + n : 2 + this.wave + n; for (let i = 0; i < c; i++) { const a = i / c * 6.28, [x, z] = new FreeSpot(R).find(this.a.x + Math.cos(a) * this.a.r * 0.8, this.a.z + Math.sin(a) * this.a.r * 0.8), d = T[i % T.length], u = R.spawnNpc(d, x, z, { leash: 400, group: 5, lvl: (BO.includes(d) ? 0.4 + n * 0.25 : 0.6) + this.wave * 0.05 }); this.ids.push(u.id); for (const p of R.players()) u.brain!.threat.set(p.id, 8); } this.push(); }
    if (R.n % 60 === 0) { this.ids = this.ids.filter(i => { const u = R.units.get(i); return u && !u.dead; }); this.push(); }
  }
}

// ============================================================ battle royale
const PH = [[75, 45, 430, 4], [55, 38, 230, 7], [45, 32, 115, 11], [35, 28, 48, 16], [25, 30, 0, 24]]; // wait, shrink, radius, dps
export class BattleRoyale extends Match {
  kind = 'br'; ph = 0; next = { x: 0, z: 0, r: 760 }; from = { x: 0, z: 0, r: 760 }; shrinking = false; drops: number[] = [];
  constructor(public size: number, public expect: number) { super(); }
  init() {
    this.zone = { x: 0, z: 0, r: 760 }; this.phase = 'count'; this.time = 12; const R = this.room;
    for (const s of R.col.w.loot) { const n = s.tier >= 2 ? 3 : 2; for (let i = 0; i < n; i++) { const y = s.y, x = s.x + Math.cos(i * 2.1) * 2.6 * i, z = s.z + Math.sin(i * 2.1) * 2.6 * i; this.lootAt(x, y, z, s.tier, i === 0); } }
    R.col.w.camps.forEach((c, i) => { if (i % 2 === 0) for (let k = 0; k < 2; k++) { const [x, z] = new FreeSpot(R).find(c.x + k * 12, c.z); R.spawnNpc(['raider', 'bulwark'][k], x, z, { leash: 50, group: 200 + i, lvl: 0.8 }); } });
  }
  lootAt(x: number, y: number, z: number, tier: number, weapon: boolean) { const R = this.room; if (weapon || Math.random() < 0.35) { const w = randomWeapon(clamp(tier + (Math.random() < 0.3 ? 1 : 0), 0, 5)); R.addPick('weapon', x, y, z, w.rar, w); } else R.addPick((['repair', 'shield', 'energy'] as const)[Math.floor(Math.random() * 3)], x, y, z, tier); }
  info() { return { phase: this.phase, time: this.time, zone: this.zone, next: this.next, size: this.size }; }
  canDown(u: Unit) { return this.size > 1 && u.kind === 'player' && this.room.players().some(v => v !== u && v.team === u.team && !v.dead && !v.downed); }
  hostile(a: Unit, b: Unit) { if (this.phase === 'count') return false; const n = (u: Unit) => u.kind === 'npc'; if (n(a) && n(b)) return false; return a.team !== b.team; }
  join(u: Unit) {
    if (this.phase !== 'count' || this.time < 1) { u.dead = true; u.respawn = 1e9; u.team = 99; return; } const S = u.ses!; let t = 0; if (this.size > 1) { for (const v of this.roster.values()) if (S.party && v.ses?.party === S.party && [...this.roster.values()].filter(q => q.team === v.team).length < this.size) t = v.team; } if (!t) { const used = new Set([...this.roster.values()].map(v => v.team)); t = 10; while (used.has(t)) t++; if (this.size > 1 && !S.party) for (const v of this.roster.values()) if (!v.ses?.party && [...this.roster.values()].filter(q => q.team === v.team).length < this.size) { t = v.team; break; } }
    u.team = t; u.peace = false; this.roster.set(u.id, u); u.setLook({ ...u.look, weapons: [null, null, null, null] }); const a = this.roster.size * 1.05; this.room.respawn(u, Math.cos(a) * 160, Math.sin(a) * 160, a + 3, 175); u.b.ground = 0; u.b.air = 1; u.invuln = 30; this.push();
  }
  private push() { const al = [...this.roster.values()].filter(u => !u.dead); this.bcast({ t: 'mst', phase: this.phase, time: this.time, alive: al.length, sq: new Set(al.map(u => u.team)).size, teams: [...this.roster.values()].map(u => ({ id: u.id, n: u.name, t: u.team, d: u.dead, r: u.s.rating })) }); this.bcast({ t: 'zone', z: this.zone, n: this.next, dps: PH[Math.min(this.ph, PH.length - 1)][3], sh: this.shrinking, time: this.time }); }
  leave(u: Unit) { if (this.phase === 'live') { u.dead = true; this.check(); } else if (this.phase === 'count') this.roster.delete(u.id); }
  pickup(u: Unit, p: Pickup) {
    const R = this.room, b = u.b; if (u.downed || !this.roster.has(u.id)) return; const S = u.s;
    if (p.k === 'weapon') { const w = p.item as WeaponItem, base = WEAPON_LIST.find(x => x.id === w.base)!, sl = base.mount === 'shoulder' ? [2, 3] : base.mount === 'arm' ? [0, 1] : [2, 3, 0, 1]; const m = sl.find(m => !u.look.weapons[m]); if (m == null) { if (!(u.btn & 65536)) return; } const mm = m ?? sl[0], old = u.look.weapons[mm]; if (R.sec - u.swapT < 0.8) return; u.swapT = R.sec; const ws = [...u.look.weapons]; ws[mm] = w; const keep = u.w.map(x => ({ ...x })); u.setLook({ ...u.look, weapons: ws }); u.w = u.w.map((x, i) => (i === mm ? x : keep[i])); R.delPick(p, u.id); if (old) R.addPick('weapon', b.x - Math.sin(b.yaw) * 7, b.y, b.z - Math.cos(b.yaw) * 7, old.rar, old); R.evTo(u.id, 'gw+', w.base, w.rar, mm); return; }
    if (p.k === 'repair') { if (u.hp.every((h, i) => h >= u.max[i])) return; for (let i = 0; i < 7; i++) u.hp[i] = Math.min(u.max[i], u.hp[i] + u.max[i] * (0.25 + p.tier * 0.1)); } else if (p.k === 'shield') { if (u.shield >= S.shield) return; u.shield = S.shield; } else if (p.k === 'energy') { b.energy = S.en; for (let m = 0; m < 4; m++) { u.w[m].heat = 0; u.w[m].hot = false; u.w[m].ammo = S.weapons[m]?.mag ?? 0; } } else return; R.delPick(p, u.id); R.evTo(u.id, 'pk', p.k);
  }
  kill(v: Unit, k: Unit | null) { if (v.kind === 'npc') { this.npcReward(v, k); this.lootAt(v.b.x, v.b.y, v.b.z, 2, true); return; } v.st.place = new Set([...this.roster.values()].filter(u => !u.dead).map(u => u.team)).size + 1; if (k?.ses) k.ses.count('kills', 1); for (const w of v.look.weapons) if (w) this.room.addPick('weapon', v.b.x + Math.random() * 8 - 4, v.b.y, v.b.z + Math.random() * 8 - 4, w.rar, w); v.respawn = 1e9; this.push(); this.check(); }
  private check() { if (this.phase !== 'live') return; const T = new Set([...this.roster.values()].filter(u => !u.dead && this.room.units.has(u.id)).map(u => u.team)); if (T.size <= 1) { for (const u of this.roster.values()) if (T.has(u.team)) u.st.place = 1; this.finish([...T][0] ?? null, {}); } }
  tick(dt: number) {
    const R = this.room; this.time -= dt; if (this.phase === 'end') { if (this.time <= 0) R.over = true; return; }
    if (this.phase === 'count') { for (const u of this.roster.values()) { u.b.root = 0.2; u.b.vy = 0; u.b.y = 175; u.b.free = 0; } if (this.time <= 0) { if (new Set([...this.roster.values()].map(u => u.team)).size < 2) { this.bcast({ t: 'note', c: 'br_few' }); R.over = true; return; } this.phase = 'live'; this.time = PH[0][0]; this.pickNext(); for (const u of this.roster.values()) { u.invuln = 6; u.b.free = 14; u.st.time = 0; } this.push(); } return; }
    const z = this.zone!, p = PH[Math.min(this.ph, PH.length - 1)]; if (this.shrinking) { const f = clamp(1 - this.time / p[1], 0, 1); z.x = lerp(this.from.x, this.next.x, f); z.z = lerp(this.from.z, this.next.z, f); z.r = lerp(this.from.r, this.next.r, f); }
    if (this.time <= 0) { if (this.shrinking) { this.shrinking = false; this.ph++; if (this.ph < PH.length) { this.time = PH[this.ph][0]; this.pickNext(); } else this.time = 9999; } else if (this.ph < PH.length) { this.shrinking = true; this.from = { ...z }; this.time = p[1]; } this.push(); }
    if (R.n % 30 === 0) { for (const u of [...R.units.values()]) if (!u.dead && dist2(u.b.x, u.b.z, z.x, z.z) > z.r) R.damage(u, p[3] * 1.6, 0.95, Z.core, null, { w: 'zone' }); if (R.n % 60 === 0) this.push(); }
  }
  private pickNext() { const r = PH[this.ph][2], z = this.zone!, k = Math.max(0, z.r - r) * Math.sqrt(Math.random()) * 0.75, a = Math.random() * 6.28; this.next = { x: clamp(z.x + Math.cos(a) * k, -620, 540), z: clamp(z.z + Math.sin(a) * k, -620, 700), r }; }
}

/** Shooting range with dummies; nothing here affects anyone else. */
export class Training extends Mode {
  kind = 'train'; zone = null; ids: number[] = [];
  join(u: Unit) { u.team = 1; this.room.respawn(u, 0, 615, 0); }
  hostile(a: Unit, b: Unit) { const p = (u: Unit) => u.kind === 'player' || u.owner > 0; return p(a) !== p(b); }
  init() { for (let i = 0; i < 5; i++) this.dummy(i); }
  private dummy(i: number) { const u = this.room.spawnNpc(['raider', 'bulwark', 'scrapper', 'elite', 'lancer'][i], -50 + i * 25, 660 + (i % 2) * 40, {}); u.kind = 'dummy'; u.brain = null; u.b.yaw = Math.PI; u.max = u.max.map(m => m * 1.6); u.hp = [...u.max]; this.ids[i] = u.id; }
  use(_u: Unit) { const R = this.room, n = [...R.units.values()].filter(u => u.kind === 'npc' && !u.dead).length; if (n < 3) R.spawnNpc(['raider', 'scrapper', 'lancer'][n], 40 + n * 10, 690, { leash: 300 }); }
  kill(v: Unit, k: Unit | null) { if (v.kind === 'player') v.respawn = 3; else if (v.kind === 'npc') this.npcReward(v, k); }
  tick(dt: number) { const R = this.room; for (const u of R.players()) if (u.dead && (u.respawn -= dt) <= 0) this.join(u); if (R.n % 90 === 0) this.ids.forEach((id, i) => { const u = R.units.get(id); if (!u) this.dummy(i); }); }
}
void DEFAULT_BUILD; void WATER_Y; void rampY; void TICK;
