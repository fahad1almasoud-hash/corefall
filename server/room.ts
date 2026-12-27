/** Authoritative simulation of one world instance: movement, weapons, damage, projectiles, destruction, replication. */
import { PARTS } from '../shared/data/parts.ts';
import type { WStats } from '../shared/data/weapons.ts';
import { NPCS, npcLook } from '../shared/data/npcs.ts';
import { resist, Z, type Look } from '../shared/build.ts';
import { angLerp, clamp, dist2, wrap } from '../shared/math.ts';
import { B, RADIUS, TICK, flying, stepBody, type Input } from '../shared/move.ts';
import { dirOf, muzzle, pivot, rayUnit, zoneOut } from '../shared/aim.ts';
import { FL, SNAP_EVERY, encodeSnap, type EntSnap } from '../shared/protocol.ts';
import { Collider } from '../shared/world/collide.ts';
import { HUB, PROP, terrainY } from '../shared/world/gen.ts';
import { TRAFFIC, trafficPos, worldTime, type Car } from '../shared/world/env.ts';
import { Unit } from './unit.ts'; import { castSuper, meleeMul, onBoom, onMelee, onShot, onSwing, preHit, stepPools, type Pool } from './supers.ts';
import { Brain, think } from './ai.ts';
import type { Hub, Session } from './hub.ts';
import type { Mode } from './modes.ts';

export interface Proj { id: number; own: number; team: number; m: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; dmg: number; splash: number; pen: number; crit: number; home: number; tgt: number; fx: string; grav: number; w: string; rt: number; st?: Hit['st']; bn?: number }
export interface Pickup { id: number; k: 'weapon' | 'repair' | 'energy' | 'shield' | 'data' | 'alloy' | 'crate' | 'node'; x: number; y: number; z: number; tier: number; item?: any; at?: number }
export interface Hit { crit?: boolean; melee?: boolean; splash?: boolean; w?: string; stag?: number; ram?: boolean; pierce?: boolean; st?: 'burn' | 'chill' | 'shock' }
const car: Car = { id: 0, x: 0, y: 0, z: 0, yaw: 0 }, pose = [0, 0, 0, 0, 0];
const NOIN: Input = { seq: 0, b: 0, yaw: 0, pitch: 0, rt: 0 };

export class Room {
  units = new Map<number, Unit>(); col = new Collider(); projs: Proj[] = []; picks = new Map<number, Pickup>(); t: number; n = 0; private nid = 1; private pid = 1;
  propHp = new Map<number, number>(); propUp = new Map<number, number>(); traf = new Map<number, number>(); boom: { at: number; x: number; y: number; z: number; r: number; d: number; own: number }[] = [];
  pools: Pool[] = []; pets: { id: number; own: number; until: number }[] = []; evq: { x: number; z: number; e: any[]; to?: number }[] = []; over = false; idle = 0; perf = 0;
  constructor(public hub: Hub, public id: string, public mode: Mode, now = Date.now()) { this.t = now; mode.room = this; mode.init(); }
  get sec() { return this.t / 1000; }
  nextId() { do { this.nid = (this.nid % 65000) + 1; } while (this.units.has(this.nid) || this.picks.has(this.nid)); return this.nid; }
  ev(x: number, z: number, ...e: any[]) { this.evq.push({ x, z, e }); }
  evAll(...e: any[]) { this.evq.push({ x: NaN, z: 0, e }); }
  evTo(id: number, ...e: any[]) { this.evq.push({ x: 0, z: 0, e, to: id }); }
  players() { return [...this.units.values()].filter(u => u.kind === 'player'); }

  add(ses: Session): Unit {
    const u = new Unit(this.nextId(), 'player', ses.user!.name, ses.look()); u.ses = ses; u.peace = !ses.user!.d.pvp; u.takeMul = ses.user!.d.easy ? 0.6 : 1; ses.unit = u; ses.room = this; ses.known = new Map(); this.units.set(u.id, u); this.mode.join(u);
    ses.send({ t: 'room', id: this.id, me: u.id, mode: this.mode.kind, info: this.mode.info(), now: this.t, down: [...this.propUp.keys()], traf: [...this.traf], picks: [...this.picks.values()] });
    this.mode.sync(u); return u;
  }
  spawnNpc(def: string, x: number, z: number, o: { team?: number; lvl?: number; leash?: number; group?: number; veh?: boolean; y?: number } = {}): Unit {
    const d = NPCS[def], u = new Unit(this.nextId(), 'npc', d.n[0], npcLook(d), d.hp * (o.lvl ?? 1)); u.def = def; u.team = o.team ?? 9; u.dmgMul = d.dmg; u.scale = d.scale; if (d.boss) { u.s.stealth = -1; }
    const y = o.y ?? this.col.floor(x, z, terrainY(x, z), 2); Object.assign(u.b, { x, y, z, yaw: Math.random() * 6 }); if (o.veh || d.beast) { u.b.veh = 1; u.b.tf = 1; }
    u.brain = new Brain(d, x, z, o.leash ?? 90, o.group ?? 0); this.units.set(u.id, u); return u;
  }
  remove(u: Unit) { this.units.delete(u.id); this.evAll('rm', u.id); if (u.ses) { u.ses.unit = null; u.ses.room = null; } this.mode.leave(u); }

  // ------------------------------------------------------------------ main tick
  step() {
    this.t += 1000 * TICK; this.n++; const P = this.players();
    for (const u of [...this.units.values()]) {
      if (u.kind === 'player') this.stepPlayer(u);
      else { let near = u.brain?.path != null; for (const p of P) if (dist2(p.b.x, p.b.z, u.b.x, u.b.z) < 340) { near = true; break; } if (!near) { u.quiet++; if (u.quiet > 300 && !u.dead) u.heal(); continue; } u.quiet = 0; this.simulate(u, u.dead ? NOIN : u.brain && (u.kind === 'npc' || u.kind === 'ally') ? think(this, u) : u.kind === 'turret' ? this.turret(u) : { ...NOIN, yaw: u.b.yaw }); }
      if (u.dead && u.kind !== 'player' && (u.gone += TICK) > 6) this.units.delete(u.id), this.evAll('rm', u.id);
      u.record(this.t);
    }
    this.stepProjectiles(); this.stepWorld(P); this.mode.tick(TICK);
    if (this.n % SNAP_EVERY === 0) this.replicate();
  }
  private stepPlayer(u: Unit) {
    u.budget = Math.min(10, u.budget + 1); const q = u.queue; let n = q.length > 6 ? 4 : q.length > 3 ? 2 : 1;
    if (!q.length) { u.starve++; if (u.ses && !u.ses.conn && u.starve === 12) u.invuln = Math.max(u.invuln, 8); if (u.starve > 9) this.simulate(u, { ...NOIN, seq: u.ack, yaw: u.b.yaw, rt: this.t }); return; }
    u.starve = 0; while (n-- > 0 && q.length && u.budget >= 1) { u.budget--; const i = q.shift()!; u.ack = i.seq; this.simulate(u, i); }
  }

  simulate(u: Unit, i: Input) {
    const dt = TICK, b = u.b, s = u.s; u.clock += dt; u.st.time += dt; const edge = (k: number) => (i.b & k) !== 0 && (u.prev & k) === 0, on = (k: number) => (i.b & k) !== 0;
    u.cd = Math.max(0, u.cd - dt); u.stone = Math.max(0, u.stone - dt); if (u.kind === 'player' && !u.dead) u.sup = Math.min(1, u.sup + dt / (u.ses?.user?.d.easy ? 22 : 36)); u.invuln = Math.max(0, u.invuln - dt); u.reveal = Math.max(0, u.reveal - dt); u.comboT = Math.max(0, u.comboT - dt); if (u.act > 0 && (u.act -= dt) <= 0) { u.cloak = false; } u.chill = Math.max(0, u.chill - dt); u.shock = Math.max(0, u.shock - dt); u.off = Math.max(0, u.off - dt); u.dome = Math.max(0, u.dome - dt); if (u.burn > 0 && !u.dead) { u.burn = Math.max(0, u.burn - dt); if ((u.slot++ % 15) === 0) this.damage(u, 9, 0.6, Z.torso, this.units.get(u.burnBy) ?? null, { w: 'burn' }); }
    if (u.dead) { u.prev = i.b; return; }
    // server-owned modifiers that prediction consumes
    const legs = u.hp[Z.legs] <= 0; let slow = legs ? 0.5 : 0.8 + 0.2 * Math.min(1, u.hp[Z.legs] / u.max[Z.legs] * 2); if (u.act > 0 && s.ability === 'bastion') slow *= 0.65; if (u.downed) slow = 0.22; if (u.repairing) slow *= 0.35; if (u.chill > 0) slow *= 0.6; if (u.act > 0 && s.ability === 'rage') slow *= 1.2; if (u.shock > 0) u.b.energy = Math.max(0, u.b.energy - 16 * dt); if (u.mel) slow *= 0.7; b.slow = slow; b.jets = u.hp[Z.back] > 0 ? 1 : 0;
    if (u.downed) { i = { ...i, b: i.b & (B.F | B.Bk | B.L | B.R) }; if ((u.bleed -= dt) <= 0) this.kill(u, null, 'bleed'); }
    const wasVeh = b.veh; if (u.mel) i = { ...i, b: i.b & ~B.morph };
    const o = stepBody(b, i, s, this.col); u.jet = o.jet; u.climb = o.climb; u.aimYaw = i.yaw; u.pitch = i.pitch; u.btn = i.b;
    if (b.veh !== wasVeh) { this.ev(b.x, b.z, 'tf', u.id, b.veh); u.ses?.count('morphs', 1); u.repairing = false; }
    const sp = Math.hypot(b.vx, b.vz); if (b.tf > 0.9 && u.ses) { u.km += sp * dt / 1000; if (u.km > 0.25) { u.ses.count('km', u.km); u.km = 0; } }
    if (o.bump > 14 && o.bumpProp >= 0) this.hurtProp(o.bumpProp, o.bump * 9, u.id);
    if (o.bump > 32 && b.tf > 0.5) this.damage(u, (o.bump - 28) * 1.3, 0.3, Z.torso, null, { ram: true }); if (o.land > 42) this.damage(u, (o.land - 38) * 2.2, 0.5, Z.legs, null, { ram: true }); if (o.land > 16) this.ev(b.x, b.z, 'ld', u.id, Math.round(o.land));
    if (b.tf > 0.8 && sp > 15) this.ram(u, sp);
    u.safe = this.mode.safeAt(b.x, b.z); if (u.safe && u.ses && this.n % 6 === 0 && u.hp.some((h, k) => h < u.max[k])) { for (let k = 0; k < 7; k++) u.hp[k] = Math.min(u.max[k], u.hp[k] + u.max[k] * 0.06); }
    // shield, repair, heat, stagger
    const since = this.sec - u.hurtAt; if (since > 4.2 && u.shock <= 0 && u.off <= 0 && u.shield < s.shield) u.shield = Math.min(s.shield, u.shield + s.shreg * dt * (u.kind === 'npc' ? 0.6 : 1));
    const rep = on(B.repair) && !u.downed && since > 2.5 && b.tf === 0 && sp < 8 && b.energy > 1; u.repairing = rep; if (rep) { b.energy -= 11 * dt; b.enk = 0.3; for (let k = 0; k < 7; k++) if (u.hp[k] < u.max[k] * 0.75) u.hp[k] = Math.min(u.max[k] * 0.75, u.hp[k] + u.max[k] * 0.055 * s.repair * dt); }
    u.stag = Math.max(0, u.stag - 16 * dt); u.stagT = Math.max(0, u.stagT - dt);
    for (let m = 0; m < 4; m++) { const w = u.w[m], ws = s.weapons[m]; if (!ws) continue; w.heat = Math.max(0, w.heat - (6 + s.cool * 0.62) / 70 * dt); if (w.hot && w.heat < 0.3) w.hot = false; if (w.rel > 0 && (w.rel -= dt) <= 0) { w.rel = 0; w.ammo = ws.mag; } }
    const beast = s.veh.kind === 'beast' && b.tf === 1, busy = b.root > 0 || (b.tf > 0.12 && b.tf < 0.88) || u.downed || rep;
    // block & parry
    const canBlock = on(B.block) && !busy && b.tf === 0 && !u.mel; if (canBlock && !u.blocking) u.blockT = u.clock; u.blocking = canBlock;
    // melee
    if (u.mel) { const m = u.mel; m.t += dt; if (!m.done && m.t >= m.at) { m.done = true; this.meleeHit(u, m.k); } if (m.t >= m.dur) { u.mel = null; u.comboT = 0.55; } }
    if (!busy && (b.tf === 0 || beast) && !u.mel && !u.blocking && (on(B.melee) || edge(B.heavy))) this.startMelee(u, edge(B.heavy) ? 4 : on(B.sprint) && sp > s.spd * 1.1 ? 6 : 0);
    // weapons
    if (on(B.reload) && !u.downed) for (let m = 0; m < 4; m++) { const ws = s.weapons[m], w = u.w[m]; if (ws && ws.mag && w.ammo < ws.mag && w.rel <= 0 && ws.kind !== 'beam') w.rel = ws.reload; }
    if (!busy && !u.blocking && u.off <= 0 && !(u.mel && !u.mel.done)) { if (on(B.fireR)) this.fire(u, 0, i); if (on(B.fireL)) this.fire(u, 1, i); if (on(B.fireS)) { this.fire(u, 2, i); this.fire(u, 3, i); } }
    if (edge(B.super) && u.kind === 'player' && u.sup >= 0.999 && !u.downed && b.root <= 0) { u.sup = 0; castSuper(this, u, i); u.ses?.count('supers', 1); }
    if (edge(B.ability) && u.cd <= 0 && !busy) this.ability(u, i);
    if (edge(B.use)) this.mode.use(u); if (on(B.use)) this.reviving(u, dt);
    u.prev = i.b;
  }

  // ------------------------------------------------------------------ weapons
  aimAt(u: Unit, i: Input, max: number) { const p = this.aimPoint(u, i, max, 0); return [p[0], p[1], p[2]] as [number, number, number]; }
  private aimPoint(u: Unit, i: Input, max: number, rt: number): [number, number, number, Unit | null] {
    const d = dirOf(i.yaw, i.pitch), p = pivot(u.b, i.yaw, u.scale, u.rig), g = this.col.ray(p[0], p[1], p[2], d[0], d[1], d[2], max); const h = this.rayUnits(u, p[0], p[1], p[2], d[0], d[1], d[2], g.t, rt); const t = h ? h.t : g.t; return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t, h?.u ?? null];
  }
  rayUnits(src: Unit | null, x: number, y: number, z: number, dx: number, dy: number, dz: number, max: number, rt: number, pad = 0): { u: Unit; t: number; zone: number } | null {
    let best: Unit | null = null, bt = max, bz = 1;
    for (const v of this.units.values()) { if (v === src || v.dead || (src && !this.hostile(src, v))) continue; if (rt && rt < this.t) v.at(rt, pose); else { pose[0] = v.b.x; pose[1] = v.b.y; pose[2] = v.b.z; pose[3] = v.b.yaw; pose[4] = v.b.tf; } const t = rayUnit(x, y, z, dx, dy, dz, bt, pose[0], pose[1], pose[2], pose[3], pose[4], v.scale, pad, v.rig); if (t >= 0 && t < bt) { bt = t; best = v; bz = zoneOut.z; } }
    return best ? { u: best, t: bt, zone: bz } : null;
  }
  /** May `u` push, freeze or hurt `v`? Nobody in the plaza can, and nobody can from inside it, except the practice robots. */
  fair(u: Unit, v: Unit) { return v.kind === 'dummy' || !u.safe && !v.safe; }
  hostile(a: Unit, b: Unit): boolean { if (a === b || b.owner === a.id || a.owner === b.id) return false; return this.mode.hostile(a, b); }
  private fire(u: Unit, m: number, i: Input) {
    const ws = u.s.weapons[m], r = u.w[m]; if (!ws || ws.kind === 'melee') { return; } if (ws.kind === 'shield') return;
    const zone = m === 0 ? Z.armR : m === 1 ? Z.armL : Z.back; if (u.hp[zone] <= u.max[zone] * jam(ws) || u.clock < r.next || r.rel > 0 || r.hot) return;
    if (u.b.energy < ws.en) return; if (ws.kind !== 'beam' && r.ammo <= 0) { r.rel = ws.reload; return; }
    const over = u.act > 0 && u.s.ability === 'overdrive' ? 1.35 : 1; r.next = Math.max(r.next, u.clock - TICK) + 60 / ws.rpm / over; u.b.energy -= ws.en; if (ws.kind !== 'beam' && --r.ammo <= 0) r.rel = ws.reload; r.heat += ws.heat / 70; if (r.heat >= 1) { r.heat = 1; r.hot = true; }
    if (u.cloak) { u.cloak = false; u.act = 0; } u.invuln = 0; u.st.shots++;
    const rt = u.ses ? clamp(i.rt, this.t - 420, this.t) : 0, a = this.aimPoint(u, i, ws.range, rt), o = muzzle(u.b, u.b.tf > 0.5 ? u.b.yaw : i.yaw, m, u.scale, u.rig); let dx = a[0] - o[0], dy = a[1] - o[1], dz = a[2] - o[2]; let l = Math.hypot(dx, dy, dz); if (l < 4) { [dx, dy, dz] = dirOf(i.yaw, i.pitch); l = 1; } dx /= l; dy /= l; dz /= l;
    const sp = Math.hypot(u.b.vx, u.b.vz), focus = u.act > 0 && u.s.ability === 'focus'; const spread = focus ? 0 : ws.spread * (1 + clamp(sp / 30, 0, 1) * 0.5) * (u.b.ground ? 1 : 1.4) * (i.b & B.aim ? 0.5 : 1) * (1 - clamp(u.s.aim, 0, 0.5)) * (u.hp[Z.head] <= 0 ? 2.4 : 1) * (1 + r.heat * 0.6) * Math.PI / 180;
    const pen = Math.min(0.92, ws.pen + (focus ? 0.25 : 0)), dmg = ws.dmg * u.dmgMul * (u.b.tf > 0.5 ? 0.85 : 1), crit = ws.crit + u.s.crit; let anyHit = false;
    for (let p = 0; p < ws.pellets; p++) {
      const jx = (Math.random() - 0.5 + Math.random() - 0.5) * spread, jy = (Math.random() - 0.5 + Math.random() - 0.5) * spread; let ex = dx + dz * jx, ey = dy + jy, ez = dz - dx * jx; const q = Math.hypot(ex, ey, ez); ex /= q; ey /= q; ez /= q;
      if (ws.kind === 'proj') { const tgt = ws.homing ? this.lockTarget(u, ex, ey, ez, ws.range)?.id ?? 0 : 0; this.launch(u, m, o, [ex * ws.vel, ey * ws.vel + (ws.grav ? ws.grav * l / ws.vel * 0.5 : 0), ez * ws.vel], ws, dmg, pen, crit, tgt); continue; }
      const g = this.col.ray(o[0], o[1], o[2], ex, ey, ez, ws.range), h = this.rayUnits(u, o[0], o[1], o[2], ex, ey, ez, g.t, rt), t = h ? h.t : g.t, hx = o[0] + ex * t, hy = o[1] + ey * t, hz = o[2] + ez * t;
      if (h) { anyHit = true; const pl = u.kind === 'player', fall = (1 - 0.55 * clamp((t / ws.range - 0.5) / 0.5, 0, 1)) * (pl ? preHit(u, m, ws, h.u, u.clock) : 1); if (pl && this.fair(u, h.u)) { onShot(this, u, m, ws, h.u, dmg, hx, hy, hz, ex, ez); if (ws.id === 'w_sniper' || ws.id === 'w_rail') this.pierce(u, h.u, [hx, hy, hz], [ex, ey, ez], ws, dmg * 0.8, pen, g.t - t); } this.damage(h.u, dmg * fall, pen, h.zone, u, { crit: Math.random() < crit, w: ws.id, st: ws.st }); if (ws.arc) { const v = [...this.units.values()].find(v => v !== h.u && !v.dead && this.hostile(u, v) && dist2(v.b.x, v.b.z, h.u.b.x, h.u.b.z) < 16); if (v) { this.damage(v, dmg * 0.6, pen, Z.torso, u, { w: ws.id, st: ws.st }); this.ev(v.b.x, v.b.z, 's', h.u.id, 9, r1(v.b.x), r1(v.b.y + 5), r1(v.b.z), 2, 'arc'); } } }
      else if (g.kind === 3) this.hurtProp(g.id, dmg, u.id); else this.hitTraffic(o, [ex, ey, ez], t, dmg, u.id);
      this.ev(o[0], o[2], 's', u.id, m, r1(hx), r1(hy), r1(hz), h ? 2 : g.kind ? 1 : 0, ws.fx);
    }
    if (anyHit) u.st.hits++;
  }
  /** Rail shots carry on through bodies; the railgun also bursts where it finally stops. */
  private pierce(u: Unit, first: Unit, o: number[], d: number[], ws: WStats, dmg: number, pen: number, left: number) { let n = 0; for (const v of this.units.values()) { if (v === first || v.dead || !this.hostile(u, v) || n >= (ws.id === 'w_rail' ? 6 : 2)) continue; const t = rayUnit(o[0], o[1], o[2], d[0], d[1], d[2], left, v.b.x, v.b.y, v.b.z, v.b.yaw, v.b.tf, v.scale, 0.3, v.rig); if (t < 0) continue; n++; this.damage(v, dmg, pen, zoneOut.z, u, { w: ws.id }); } const e = [o[0] + d[0] * left, o[1] + d[1] * left, o[2] + d[2] * left]; this.ev(o[0], o[2], 'sp', u.id, '', 'thru', r1(o[0]), r1(o[1]), r1(o[2]), r1(e[0]), r1(e[1]), r1(e[2])); if (ws.id === 'w_rail') { this.ev(e[0], e[2], 'x', 0, r1(e[0]), r1(e[1]), r1(e[2]), 6, 'rail'); this.explode(e[0], e[1], e[2], 6, dmg * 0.4, u, 'rail', ws.id); } }
  lockTarget(u: Unit, dx: number, dy: number, dz: number, range: number): Unit | null { let best: Unit | null = null, bs = 0.9; for (const v of this.units.values()) { if (v.dead || v.cloak || !this.hostile(u, v)) continue; const x = v.b.x - u.b.x, y = v.b.y - u.b.y, z = v.b.z - u.b.z, d = Math.hypot(x, y, z); if (d > range) continue; const c = (x * dx + y * dy + z * dz) / (d || 1); if (c > bs) { bs = c; best = v; } } return best; }
  launch(u: Unit, m: number, o: number[], v: number[], ws: Pick<WStats, 'splash' | 'fx' | 'id'> & Partial<WStats>, dmg: number, pen: number, crit: number, tgt: number) {
    const p: Proj = { id: this.pid = (this.pid % 60000) + 1, own: u.id, team: u.team, m, x: o[0], y: o[1], z: o[2], vx: v[0], vy: v[1], vz: v[2], life: 7, dmg, splash: ws.splash, pen, crit, home: tgt ? ws.homing ?? 2.4 : 0, tgt, fx: ws.fx, grav: ws.grav ?? 0, w: ws.id, rt: 0, st: ws.st }; this.projs.push(p);
    this.ev(o[0], o[2], 'p', p.id, u.id, m, r1(p.x), r1(p.y), r1(p.z), r1(p.vx), r1(p.vy), r1(p.vz), p.fx, p.grav, tgt, p.home);
  }
  private stepProjectiles() {
    const dt = TICK, keep: Proj[] = [];
    for (const p of this.projs) {
      const own = this.units.get(p.own) ?? null; if (p.tgt) { const v = this.units.get(p.tgt); if (v && !v.dead && !v.cloak) { const dx = v.b.x - p.x, dy = v.b.y + (v.b.tf > 0.5 ? 1.6 : 5) * v.scale - p.y, dz = v.b.z - p.z, l = Math.hypot(dx, dy, dz) || 1, sp = Math.hypot(p.vx, p.vy, p.vz), k = clamp(p.home * dt, 0, 1); p.vx += (dx / l * sp - p.vx) * k; p.vy += (dy / l * sp - p.vy) * k; p.vz += (dz / l * sp - p.vz) * k; } }
      p.vy -= p.grav * dt; const l = Math.hypot(p.vx, p.vy, p.vz) || 1, d = l * dt, ex = p.vx / l, ey = p.vy / l, ez = p.vz / l, g = this.col.ray(p.x, p.y, p.z, ex, ey, ez, d), h = this.rayUnits(own, p.x, p.y, p.z, ex, ey, ez, g.t, 0, 0.5);
      if (g.kind === 1 && !h && p.w === 'w_grenade' && own && (p.bn ?? 0) < 2) { // bounces
        const x = p.x + ex * Math.max(0, g.t - 0.3), y = p.y + ey * Math.max(0, g.t - 0.3), z = p.z + ez * Math.max(0, g.t - 0.3), q = p.vx * g.nx + p.vy * g.ny + p.vz * g.nz; this.ev(x, z, 'x', p.id, r1(x), r1(y), r1(z), 0, 'shell'); p.id = this.pid = (this.pid % 60000) + 1; p.bn = (p.bn ?? 0) + 1; p.vx = (p.vx - 2 * q * g.nx) * 0.72; p.vy = (p.vy - 2 * q * g.ny) * 0.62; p.vz = (p.vz - 2 * q * g.nz) * 0.72; p.x = x; p.y = y; p.z = z; this.ev(x, z, 'p', p.id, own.id, -1, r1(x), r1(y), r1(z), r1(p.vx), r1(p.vy), r1(p.vz), p.fx, p.grav, 0, 0); keep.push(p); continue;
      }
      if (h || g.kind || (p.life -= dt) <= 0) {
        const t = h ? h.t : g.t, x = p.x + ex * t, y = p.y + ey * t, z = p.z + ez * t; const cr = Math.random() < p.crit;
        if (h) { this.damage(h.u, p.dmg * (p.splash > 2 ? 0.7 : 1), p.pen, h.zone, own, { crit: cr, w: p.w, st: p.st, stag: p.fx === 'sonic' ? 30 : 0 }); if (own) own.st.hits++; } if (g.kind === 3 && !h) this.hurtProp(g.id, p.dmg, p.own);
        if (p.splash > 0.5) this.explode(x, y, z, p.splash, p.dmg * (p.splash > 2 ? 0.55 : 0.2), own, p.fx, p.w, h?.u); if (own?.kind === 'player') onBoom(this, p, x, y, z, own, h?.u ?? null); if (p.fx === 'void') this.wells.push({ x, y, z, t: 1.6, own: p.own, r: 24 }); this.ev(x, z, 'x', p.id, r1(x), r1(y), r1(z), p.splash, p.fx); continue;
      }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; keep.push(p);
    }
    this.projs = keep;
  }
  wells: { x: number; y: number; z: number; t: number; own: number; r: number }[] = [];
  explode(x: number, y: number, z: number, r: number, dmg: number, own: Unit | null, fx: string, w: string, skip?: Unit) {
    for (const v of this.units.values()) { if (v.dead || (own && v !== own && !this.hostile(own, v))) continue; const d = Math.hypot(v.b.x - x, v.b.y + (v.b.tf > 0.5 ? 1.5 : 4) - y, v.b.z - z) - 2.2; if (d > r) continue; const f = 1 - 0.65 * clamp(d / r, 0, 1); this.damage(v, dmg * f * (v === own ? 0.35 : 1), 0.1, y - v.b.y < 2.5 ? Z.legs : Z.torso, own, { splash: true, w, stag: dmg * f * 0.25 }); if (v !== skip && (!own || v === own || this.fair(own, v))) { const l = Math.hypot(v.b.x - x, v.b.z - z) || 1; v.b.vx += (v.b.x - x) / l * f * dmg * 0.09; v.b.vz += (v.b.z - z) / l * f * dmg * 0.09; } }
    this.col.propsNear(x, z, r, i => { const p = this.col.w.props[i]; if (Math.hypot(p.x - x, p.z - z) < r + PROP[p.k].r && Math.abs(p.y + 2 - y) < r + 6) this.hurtProp(i, dmg * 1.2, own?.id ?? 0); });
    for (let i = 0; i < TRAFFIC.length; i++) { if (this.traf.has(i)) continue; trafficPos(i, worldTime(this.t), car); if (Math.hypot(car.x - x, car.y - y, car.z - z) < r + 2) this.wreck(i, own?.id ?? 0); }
  }
  hurtProp(i: number, dmg: number, own: number) {
    if (this.col.down[i]) return; const p = this.col.w.props[i], d = PROP[p.k], h = (this.propHp.get(i) ?? d.hp) - dmg; if (h > 0) { this.propHp.set(i, h); return; }
    this.propHp.delete(i); this.col.down[i] = 1; this.propUp.set(i, this.t + 90000); this.ev(p.x, p.z, 'pd', i); this.evAll('pD', i); if (d.boom) this.boom.push({ at: this.t + 130, x: p.x, y: p.y + 1.5, z: p.z, r: d.br, d: d.boom, own });
  }
  private wreck(i: number, own: number) { trafficPos(i, worldTime(this.t), car); this.traf.set(i, this.t + 60000); this.evAll('tc', i, this.t + 60000, r1(car.x), r1(car.y), r1(car.z)); this.boom.push({ at: this.t + 90, x: car.x, y: car.y + 1, z: car.z, r: 7, d: 45, own }); }
  private hitTraffic(o: number[], d: number[], t: number, dmg: number, own: number) { const T = worldTime(this.t); for (let i = 0; i < TRAFFIC.length; i++) { if (this.traf.has(i)) continue; trafficPos(i, T, car); const x = car.x - o[0], y = car.y + 1 - o[1], z = car.z - o[2], q = x * d[0] + y * d[1] + z * d[2]; if (q > 0 && q < t && Math.hypot(x - d[0] * q, y - d[1] * q, z - d[2] * q) < 2) { const h = (this.propHp.get(-1 - i) ?? 60) - dmg; if (h <= 0) { this.propHp.delete(-1 - i); this.wreck(i, own); } else this.propHp.set(-1 - i, h); return; } } }

  // ------------------------------------------------------------------ melee, ramming, abilities
  private meleeWeapon(u: Unit): [WStats | null, number] { for (const m of [0, 1]) { const w = u.s.weapons[m]; if (w && (w.kind === 'melee' || w.kind === 'shield') && u.hp[m === 0 ? Z.armR : Z.armL] > 0) return [w, m]; } return [null, u.hp[Z.armR] > 0 ? 0 : 1]; }
  private startMelee(u: Unit, k: number) { const bst = u.b.tf === 1;
    if (u.hp[Z.armR] <= 0 && u.hp[Z.armL] <= 0 && u.kind !== 'player') return; const [w, m] = this.meleeWeapon(u), rate = 60 / (bst ? 100 : w?.rpm ?? 105) * (u.act > 0 && u.s.ability === 'overdrive' ? 0.75 : 1); if (w && u.b.energy < w.en && u.kind !== 'player') return; if (w) u.b.energy = Math.max(0, u.b.energy - w.en);
    if (k === 0) { u.combo = u.comboT > 0 ? (u.combo % 3) + 1 : 1; k = u.combo; } if (k === 4 && this.finisher(u)) k = 5;
    const dur = rate * (k === 4 ? 1.75 : k === 5 ? 1.9 : k === 6 ? 1.3 : k === 3 ? 1.2 : 1); u.mel = { k, t: 0, dur, at: dur * (k === 4 ? 0.55 : 0.4), done: false, w: m }; if (u.cloak) { u.cloak = false; u.act = 0; } u.invuln = 0; const f = k === 6 ? 24 : k === 4 ? 10 : 7; u.b.vx += Math.sin(u.b.yaw) * f; u.b.vz += Math.cos(u.b.yaw) * f; this.ev(u.b.x, u.b.z, 'm', u.id, k, Math.round(dur * 1000), w?.fx ?? 'fist', m);
  }
  private inReach(u: Unit, v: Unit, reach: number) { const dx = v.b.x - u.b.x, dz = v.b.z - u.b.z, d = Math.hypot(dx, dz); return d < reach + 1.2 + (v.scale - 1) * 2 && Math.abs(v.b.y - u.b.y) < 7 * v.scale && Math.abs(wrap(Math.atan2(dx, dz) - u.b.yaw)) < 1.15 + (d < 3.5 ? 1 : 0); }
  private finisher(u: Unit) { for (const v of this.units.values()) if (!v.dead && !v.downed && v.stagT > 0 && v.hp[Z.core] < v.max[Z.core] * 0.4 && this.hostile(u, v) && this.inReach(u, v, 8)) return v; return null; }
  private meleeHit(u: Unit, k: number) {
    const [w] = this.meleeWeapon(u), bite = u.b.tf === 1, base = (bite ? 62 + u.s.str * 1.9 : w ? w.dmg * (0.75 + u.s.str / 90) : 45 + u.s.str * 1.1) * u.dmgMul * (u.act > 0 && u.s.ability === 'rage' ? 1.6 : 1) * (u.hp[Z.armR] <= 0 && u.hp[Z.armL] <= 0 ? 0.5 : 1) /* no arms left: a shove */, reach = (bite ? 7.4 : w?.reach ?? 5.6) * (bite ? Math.max(0.9, u.scale) : u.scale), mul = [1, 1, 1.1, 1.45, 2, 5, 1.7][k]; let hit = false; const pl = u.kind === 'player'; if (pl) onSwing(this, u, k, w);
    for (const v of [...this.units.values()]) {
      if (v.dead || !this.hostile(u, v) || !this.inReach(u, v, reach) || !this.fair(u, v)) continue; hit = true;
      const zone = k === 5 ? Z.core : u.pitch > 0.3 ? Z.head : u.pitch < -0.38 ? Z.legs : [Z.torso, Z.armL, Z.armR, Z.torso][k & 3]; const l = Math.hypot(v.b.x - u.b.x, v.b.z - u.b.z) || 1, kb = k === 4 || k === 6 ? 17 : k === 3 ? 11 : 4; v.b.vx += (v.b.x - u.b.x) / l * kb / v.scale; v.b.vz += (v.b.z - u.b.z) / l * kb / v.scale;
      if (pl) onMelee(this, u, v, w, base); this.damage(v, base * mul * (pl ? meleeMul(u, v, w) : 1), w?.pen ?? 0.05, zone, u, { melee: true, crit: Math.random() < (w?.crit ?? 0.03) + u.s.crit, w: w?.id ?? 'fist', st: w?.st, stag: (bite ? 20 : w?.stagger ?? 14) * (k === 4 ? 2.2 : k === 3 || k === 6 ? 1.5 : 1), pierce: k === 4 || k === 5 });
      if (w?.splash) this.explode(v.b.x, v.b.y + 1, v.b.z, w.splash + 3, base * 0.25, u, 'shock', w.id, v);
    }
    if (hit && bite) this.ev(u.b.x, u.b.z, 'bt', u.id); if (hit) { u.ses?.count('melee', 1); u.st.hits++; } u.st.shots++;
    const fx = u.b.x + Math.sin(u.b.yaw) * 4, fz = u.b.z + Math.cos(u.b.yaw) * 4; this.col.propsNear(fx, fz, 5, i => { const p = this.col.w.props[i]; if (Math.hypot(p.x - fx, p.z - fz) < 5.5 && Math.abs(p.y - u.b.y) < 7) this.hurtProp(i, base * mul, u.id); });
  }
  private ram(u: Unit, sp: number) {
    const T = worldTime(this.t); if (this.n % 2 === 0) for (let i = 0; i < TRAFFIC.length; i++) { if (this.traf.has(i)) continue; trafficPos(i, T, car); if (Math.abs(car.x - u.b.x) < 5 && Math.abs(car.z - u.b.z) < 5 && Math.abs(car.y - u.b.y) < 3) this.wreck(i, u.id); }
    if (u.safe) return; for (const v of this.units.values()) { if (v.dead || !this.hostile(u, v)) continue; const d = dist2(v.b.x, v.b.z, u.b.x, u.b.z); if (d > 4.6 * v.scale || Math.abs(v.b.y - u.b.y) > 5) continue; const k = 'r' + v.id, last = (u as any)[k] ?? -9; if (this.sec - last < 0.8) continue; (u as any)[k] = this.sec; const f = clamp(u.s.mass / 18, 0.6, 1.8); this.damage(v, sp * 2.6 * f * u.dmgMul, 0.15, Z.legs, u, { ram: true, stag: sp * 1.1 * f, w: 'ram' }); v.b.vx += u.b.vx * 0.5 * f / v.scale; v.b.vz += u.b.vz * 0.5 * f / v.scale; v.b.vy = Math.max(v.b.vy, 6); v.b.ground = 0; u.b.vx *= 0.55; u.b.vz *= 0.55; }
  }
  private ability(u: Unit, i: Input) {
    const s = u.s, b = u.b, a = s.ability; u.cd = s.abCd; u.act = s.abDur; this.ev(b.x, b.z, 'ab', u.id, a);
    if (a === 'pulse') { for (const v of this.units.values()) if (this.hostile(u, v) && dist2(v.b.x, v.b.z, b.x, b.z) < 260) { v.reveal = s.abDur; v.cloak = false; } }
    else if (a === 'mend') { for (const v of this.units.values()) if (!v.dead && !this.hostile(u, v) && dist2(v.b.x, v.b.z, b.x, b.z) < 32) { for (let k = 0; k < 7; k++) v.hp[k] = Math.min(v.max[k], v.hp[k] + v.max[k] * 0.28 * Math.min(1.5, s.repair)); v.shield = Math.min(v.s.shield, v.shield + 90); this.ev(v.b.x, v.b.z, 'hl', v.id); } }
    else if (a === 'barrage') { const d = dirOf(i.yaw, i.pitch), t = this.lockTarget(u, d[0], d[1], d[2], 320); for (let k = 0; k < 6; k++) { const o = muzzle(b, i.yaw, 2 + (k & 1), u.scale, u.rig); this.launch(u, 2 + (k & 1), o, [d[0] * 55 + (Math.random() - 0.5) * 26, d[1] * 55 + 14 + Math.random() * 12, d[2] * 55 + (Math.random() - 0.5) * 26], { splash: 5, fx: 'rocket', id: 'barrage', homing: 2.8 }, 46 * u.dmgMul, 0.12, 0.04, t?.id ?? 0); } }
    else if (a === 'turret') { for (const v of this.units.values()) if (v.kind === 'turret' && v.owner === u.id) { v.dead = true; v.gone = 9; } const t = this.spawnNpc('raider', b.x + Math.sin(b.yaw) * 5, b.z + Math.cos(b.yaw) * 5, { team: u.team, y: b.y }); t.kind = 'turret'; t.owner = u.id; t.name = 'Sentry'; t.brain = null; t.bleed = s.abDur; t.dmgMul = 0.55; t.s.weapons[0] = { ...t.s.weapons[0]!, spread: 1.2 }; }
    else if (a === 'firestorm') { b.vy = Math.max(b.vy, 4); }
    else if (a === 'frost') { this.ev(b.x, b.z, 'nv', u.id, 'frost', 24); for (const v of this.foes(u, 24)) { this.damage(v, 48 * u.dmgMul, 0.3, Z.legs, u, { w: 'frost', st: 'chill' }); if (!v.brain?.def.boss) v.b.root = Math.max(v.b.root, 1.3); } }
    else if (a === 'slam') { b.vy = 15; b.ground = 0; this.later.push({ at: this.t + 520, f: () => { if (u.dead) return; this.ev(b.x, b.z, 'nv', u.id, 'slam', 18); this.ev(b.x, b.z, 'x', 0, r1(b.x), r1(b.y + 0.5), r1(b.z), 9, 'shock'); for (const v of this.foes(u, 18)) { this.damage(v, 115 * u.dmgMul * (1 + u.s.str / 120), 0.25, Z.legs, u, { w: 'slam', stag: 100 }); v.b.vy = Math.max(v.b.vy, 10); v.b.ground = 0; } this.col.propsNear(b.x, b.z, 14, q => { const p = this.col.w.props[q]; if (Math.hypot(p.x - b.x, p.z - b.z) < 14) this.hurtProp(q, 140, u.id); }); } }); }
    else if (a === 'blink') { const sn = Math.sin(i.yaw), cs = Math.cos(i.yaw), x0 = b.x, z0 = b.z; let n = 0; while (n < 26 && !this.col.blocked(x0 + sn * (n + 1), z0 + cs * (n + 1), b.y, RADIUS, b.tf > 0.5 ? 3 : 8, 1.7)) n++; b.x = x0 + sn * n; b.z = z0 + cs * n; b.y = Math.max(b.y, this.col.floor(b.x, b.z, b.y, 2)); u.invuln = Math.max(u.invuln, 0.5); this.ev(x0, z0, 'bk', u.id, r1(x0), r1(b.y), r1(z0), r1(b.x), r1(b.z)); }
    else if (a === 'drones') { for (const v of this.units.values()) if (v.kind === 'turret' && v.owner === u.id) { v.dead = true; v.gone = 9; } for (const q of [0, 1]) { const t = this.spawnNpc('dronelet', b.x, b.z, { team: u.team, y: b.y + 9 }); t.kind = 'turret'; t.owner = u.id; t.name = 'Drone'; t.brain = null; t.bleed = s.abDur; t.dmgMul = 0.5; t.slot = q; t.b.veh = 1; t.b.tf = 1; t.def = 'dronelet'; } }
    else if (a === 'airstrike') { const p = this.aimPoint(u, i, 220, 0); this.ev(p[0], p[2], 'as', r1(p[0]), r1(p[1]), r1(p[2])); for (let k = 0; k < 9; k++) { const x = p[0] + (Math.random() - 0.5) * 24, z = p[2] + (Math.random() - 0.5) * 24; this.launch(u, 2, [x, p[1] + 95 + k * 20, z], [0, -95, 0], { splash: 8, fx: 'rocket', id: 'airstrike' }, 105 * u.dmgMul, 0.2, 0.05, 0); } }
    else if (a === 'emp') { this.ev(b.x, b.z, 'nv', u.id, 'emp', 32); for (const v of this.foes(u, 32)) { v.shield = 0; v.off = v.brain?.def.boss ? 1.2 : 3.5; v.shock = 3.5; v.cloak = false; this.damage(v, 24 * u.dmgMul, 0.8, Z.torso, u, { w: 'emp' }); } for (const p of this.projs) if (p.own !== u.id && Math.hypot(p.x - b.x, p.z - b.z) < 32) p.life = 0; }
    else if (a === 'dome') u.dome = s.abDur;
    else if (a === 'updraft') { b.vy = 26; b.ground = 0; b.air = 0.3; b.free = s.abDur; }
    else if (a === 'cloak') u.cloak = true;
    else if (a === 'well') { const p = this.aimPoint(u, i, 120, 0); this.wells.push({ x: p[0], y: p[1], z: p[2], t: s.abDur, own: u.id, r: 26 }); this.ev(p[0], p[2], 'gw', r1(p[0]), r1(p[1]), r1(p[2]), s.abDur); }
  }
  foes(u: Unit, r: number) { return [...this.units.values()].filter(v => !v.dead && this.hostile(u, v) && this.fair(u, v) && Math.hypot(v.b.x - u.b.x, v.b.z - u.b.z) < r + 2 && Math.abs(v.b.y - u.b.y) < 14); }
  later: { at: number; f: () => void }[] = [];
  private turret(u: Unit): Input { if (u.def === 'dronelet') { const o = this.units.get(u.owner); if (!o || o.dead) u.bleed = 0; else { const a = this.sec * 1.5 + u.slot * Math.PI; u.b.x += (o.b.x + Math.cos(a) * 6 - u.b.x) * 0.2; u.b.z += (o.b.z + Math.sin(a) * 6 - u.b.z) * 0.2; u.b.y += (o.b.y + 10 + Math.sin(a * 2) - u.b.y) * 0.2; u.b.vx = u.b.vy = u.b.vz = 0; u.b.energy = 99; } } if ((u.bleed -= TICK) <= 0) { u.dead = true; u.gone = 5; return NOIN; } let best: Unit | null = null, bd = 130; for (const v of this.units.values()) { if (v.dead || v.cloak || !this.hostile(u, v) || v.owner === u.owner && u.owner) continue; const d = dist2(v.b.x, v.b.z, u.b.x, u.b.z); if (d < bd && this.col.los(u.b.x, u.b.y + 6, u.b.z, v.b.x, v.b.y + 4, v.b.z)) { bd = d; best = v; } } if (!best) return { ...NOIN, yaw: u.b.yaw }; const p = pivot(u.b, u.b.yaw, 1, u.rig), dx = best.b.x - p[0], dy = best.b.y + 4.5 * (best.b.tf > 0.5 ? 0.35 : 1) - p[1], dz = best.b.z - p[2]; return { seq: 0, b: B.fireR, yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), rt: 0 }; }

  // ------------------------------------------------------------------ damage model
  damage(v: Unit, amt: number, pen: number, zone: number, src: Unit | null, o: Hit) {
    const toy = v.kind === 'dummy'; if (v.dead || v.invuln > 0 || (v.safe && !toy) || (src && src !== v && !this.hostile(src, v))) return;
    if (src && src.safe && !toy) return; /* the plaza is safe: weapons work there, but only the practice robots feel them */ let fl = 0; if (o.crit) { amt *= 1.65; fl |= 1; } if (zone === Z.head) amt *= 1.35; amt *= v.takeMul; if (v.stone > 0) { if (src && src !== v && !src.stone) { const q = Math.min(120, amt * 0.5); amt = 0; this.damage(src, q, 0.5, Z.torso, v, { w: 'super' }); } return; } if (v.act > 0 && v.s.ability === 'bastion') amt *= 0.45; if (src && !o.melee) for (const g of this.units.values()) if (g.dome > 0 && !this.hostile(g, v) && dist2(g.b.x, g.b.z, v.b.x, v.b.z) < 13) { if (dist2(g.b.x, g.b.z, src.b.x, src.b.z) > 13) { amt *= 0.2; fl |= 8; } break; }
    if (o.st === 'burn') { v.burn = 4; v.burnBy = src?.id ?? 0; v.chill = 0; } else if (o.st === 'chill') { v.chill = 2.6; v.burn = 0; } else if (o.st === 'shock') v.shock = 2;
    if (v.blocking && src) { const a = Math.abs(wrap(Math.atan2(src.b.x - v.b.x, src.b.z - v.b.z) - v.b.yaw)); if (a < 1.2) { if (o.melee && v.clock - v.blockT < 0.28 && !src.brain?.def.boss) { src.stagT = 1.3; src.b.root = 1.3; src.stag = 0; this.ev(v.b.x, v.b.z, 'pr', v.id, src.id); return; } const hasS = v.s.weapons.some(w => w?.kind === 'shield'); let red = (o.melee ? 0.7 : 0.25) + (hasS ? 0.3 : 0) + v.s.block; if (o.pierce) red *= 0.5; amt *= 1 - Math.min(0.92, red); v.b.energy = Math.max(0, v.b.energy - amt * 0.08); fl |= 8; } }
    v.hurtAt = this.sec; v.repairing = false; if (v.cloak) { v.reveal = 1; }
    let left = amt; if (v.shield > 0) { const e = /w_(erifle|laser|plasma|arc|dual)/.test(o.w ?? '') ? 1.15 : 1, q = Math.min(v.shield, left * e); v.shield -= q; left -= q / e; fl |= 2; }
    if (left > 0) {
      const veh = v.b.tf > 0.5 ? v.s.veh.armor : 0; left *= 1 - resist(v.s.armor + veh) * (1 - pen); let core = 0;
      if (zone === Z.core) core = left; else { const was = v.hp[zone], take = Math.min(was, left); v.hp[zone] = was - take; core = (left - take) * 0.65 + (zone === Z.torso ? take * 0.35 : take * 0.08); if (was > 0 && v.hp[zone] <= 0) { this.ev(v.b.x, v.b.z, 'zb', v.id, zone); if (src && src !== v) { src.st.parts++; src.ses?.count('parts', 1); } if (zone === Z.back && flying(v.b, v.s)) v.b.vy = -10; } }
      v.hp[Z.core] -= core; if (o.stag) { v.stag += o.stag / v.scale / v.scale; if (v.stag >= 100 && v.stagT <= 0) { v.stagT = 1.4; v.b.root = 1.4; v.stag = 0; v.mel = null; this.ev(v.b.x, v.b.z, 'sg', v.id); } }
    }
    v.st.taken += amt; if (src && src !== v) { const h = src.owner ? this.units.get(src.owner) : src; if (h && h.act > 0 && h.s.ability === 'leech' && !h.dead) { let g = amt * 0.3; for (let k = 6; k >= 0 && g > 0; k--) { const q = Math.min(g, h.max[k] - h.hp[k]); if (q > 0) { h.hp[k] += q; g -= q; } } } const s = src.owner ? this.units.get(src.owner) ?? src : src; s.st.dmg += amt; if (s.kind === 'player' && o.w !== 'super') s.sup = Math.min(1, s.sup + amt / 2600); const w = o.w ?? '?'; s.st.byW[w] = (s.st.byW[w] ?? 0) + amt; v.lastBy.set(s.id, this.sec); this.evTo(s.id, 'h', v.id, Math.round(amt), zone, fl | (v.hp[Z.core] <= 0 ? 4 : 0), r1(v.b.x), r1(v.b.y + 5 * v.scale * (v.b.tf > 0.5 ? 0.5 : 1)), r1(v.b.z)); if (v.brain) v.brain.alert(s.id, amt); }
    if (v.ses) this.evTo(v.id, 'd', Math.round(amt), src ? r1(src.b.x) : 0, src ? r1(src.b.z) : 0, zone, src ? 1 : 0);
    if (v.hp[Z.core] <= 0) { if (!v.downed && this.mode.canDown(v)) { v.downed = true; v.hp[Z.core] = v.max[Z.core] * 0.3; v.bleed = 30; v.revive = 0; v.invuln = 1; v.b.veh = 0; v.mel = null; this.evAll('dn', v.id, src?.id ?? 0); } else this.kill(v, src, o.w ?? ''); }
  }
  kill(v: Unit, src: Unit | null, w: string) {
    if (v.dead) return; v.dead = true; v.downed = false; v.gone = 0; v.hp[Z.core] = 0; v.mel = null; v.cloak = false; v.act = 0; v.st.deaths++; if (src?.owner) src = this.units.get(src.owner) ?? src; if (src === v) src = null;
    if (!src) { let best = 8; for (const [id, at] of v.lastBy) if (this.sec - at < best) { best = this.sec - at; src = this.units.get(id) ?? null; } } if (src) src.st.kills++;
    this.evAll('k', src?.id ?? 0, v.id, w, src ? src.name : '', v.name, src?.def ?? '', v.def); v.ses?.count('deaths', 1); this.mode.kill(v, src);
  }
  private reviving(u: Unit, dt: number) { for (const v of this.units.values()) if (v.downed && !v.dead && v !== u && !this.hostile(u, v) && dist2(v.b.x, v.b.z, u.b.x, u.b.z) < 9) { v.revive += dt * u.s.repair / 3.5; v.bleed += dt; if (v.revive >= 1) { v.downed = false; v.revive = 0; v.hp[Z.core] = v.max[Z.core] * 0.5; for (let k = 0; k < 6; k++) v.hp[k] = Math.max(v.hp[k], v.max[k] * 0.35); v.invuln = 1.5; this.evAll('rv', v.id, u.id); } return; } }
  respawn(u: Unit, x: number, z: number, yaw = 0, y?: number) { u.dead = u.downed = false; u.heal(); const f = y ?? this.col.floor(x, z, terrainY(x, z), 2); Object.assign(u.b, { x, y: f, z, vx: 0, vy: 0, vz: 0, yaw, veh: 0, tf: 0, root: 0, free: 0, ground: 1 }); u.invuln = 3; u.safe = this.mode.safeAt(x, z); u.lastBy.clear(); u.cd = 0; u.hist.fill(0); this.evAll('rs', u.id, x, z); }

  // ------------------------------------------------------------------ world state
  private stepWorld(P: Unit[]) {
    if (this.later.length) { const L = this.later.filter(l => l.at <= this.t); this.later = this.later.filter(l => l.at > this.t); for (const l of L) l.f(); }
    if (this.n % 15 === 0) for (const u of this.units.values()) if (u.act > 0 && !u.dead && u.s.ability === 'firestorm') { this.ev(u.b.x, u.b.z, 'nv', u.id, 'fire', 15); for (const v of this.foes(u, 15)) this.damage(v, 24 * u.dmgMul, 0.3, Z.torso, u, { w: 'firestorm', st: 'burn' }); }
    stepPools(this, TICK); if (this.pets.length) { this.pets = this.pets.filter(p => { const v = this.units.get(p.id), o = this.units.get(p.own); if (!v || v.dead) return false; if (this.t > p.until || !o || o.dead) { v.dead = true; v.gone = 4; this.ev(v.b.x, v.b.z, 'sp', p.own, 'dheeb', 'wolf', r1(v.b.x), r1(v.b.y), r1(v.b.z), 5, 0); return false; } if (v.brain) { v.brain.hx = o.b.x; v.brain.hz = o.b.z; } return true; }); }
    if (this.boom.length) { const now = this.boom.filter(b => b.at <= this.t); this.boom = this.boom.filter(b => b.at > this.t); for (const b of now) { this.ev(b.x, b.z, 'x', 0, r1(b.x), r1(b.y), r1(b.z), b.r, 'fuel'); this.explode(b.x, b.y, b.z, b.r, b.d, this.units.get(b.own) ?? null, 'fuel', 'fuel'); } }
    for (const w of this.wells) { w.t -= TICK; const o = this.units.get(w.own); for (const v of this.units.values()) { if (v.dead || (o && !this.hostile(o, v))) continue; const dx = w.x - v.b.x, dz = w.z - v.b.z, d = Math.hypot(dx, dz); if (d < w.r && d > 1) { const k = 60 * TICK / v.scale; v.b.vx += dx / d * k; v.b.vz += dz / d * k; if (this.n % 10 === 0) this.damage(v, 9, 0.5, Z.legs, o ?? null, { w: 'well' }); } } } this.wells = this.wells.filter(w => w.t > 0);
    if (this.n % 30 === 0) {
      for (const [i, at] of this.propUp) if (at < this.t && !P.some(p => dist2(p.b.x, p.b.z, this.col.w.props[i].x, this.col.w.props[i].z) < 30)) { this.propUp.delete(i); this.col.down[i] = 0; this.evAll('pu', i); } for (const [i, at] of this.traf) if (at < this.t) this.traf.delete(i);
      // robots gently separate so they do not stand inside each other
      const L = [...this.units.values()].filter(u => !u.dead); for (const a of L) for (const b of L) if (a.id < b.id && a.kind !== 'player' && b.kind !== 'player') { const d = dist2(a.b.x, a.b.z, b.b.x, b.b.z); if (d < RADIUS * 2 && d > 0.01) { a.b.vx += (a.b.x - b.b.x) / d * 6; a.b.vz += (a.b.z - b.b.z) / d * 6; } }
    }
    for (const u of P) if (!u.dead) for (const p of this.picks.values()) if (dist2(p.x, p.z, u.b.x, u.b.z) < 4.5 && Math.abs(p.y - u.b.y) < 6) this.mode.pickup(u, p);
  }
  addPick(k: Pickup['k'], x: number, y: number, z: number, tier = 0, item?: any): Pickup { const p: Pickup = { id: this.nextId(), k, x: r1(x), y: r1(y), z: r1(z), tier, item, at: this.t }; this.picks.set(p.id, p); this.evAll('P+', p); return p; }
  delPick(p: Pickup, by = 0) { if (this.picks.delete(p.id)) this.evAll('P-', p.id, by); }

  // ------------------------------------------------------------------ replication (interest-managed)
  snap(u: Unit): EntSnap {
    const b = u.b; let f = 0; if (b.ground) f |= FL.ground; if (u.jet) f |= FL.jet; if ((u.btn & B.sprint) && Math.hypot(b.vx, b.vz) > 4) f |= FL.boost; if (u.blocking) f |= FL.block; if (u.cloak) f |= FL.cloak; if (u.dead) f |= FL.dead; if (u.downed) f |= FL.down; if (u.btn & (B.aim | B.fireR | B.fireL | B.fireS)) f |= FL.aim; if (u.stagT > 0) f |= FL.stag; if (u.reveal > 0) f |= FL.reveal; if (u.climb) f |= FL.climb; if (u.act > 0) f |= FL.buff; if (u.safe) f |= FL.safe; if (u.repairing) f |= FL.repair; if (u.invuln > 0) f |= FL.invuln; if (u.burn > 0) f |= FL.burn; if (u.chill > 0) f |= FL.chill; if (u.shock > 0) f |= FL.shock; if (u.dome > 0) f |= FL.dome; if (u.off > 0) f |= FL.off;
    return { id: u.id, x: b.x, y: b.y, z: b.z, yaw: b.yaw, aim: u.aimYaw, pitch: u.pitch, tf: b.tf, veh: b.veh, fl: f, hp: u.hp.map((h, i) => h / u.max[i]), shield: u.s.shield ? u.shield / u.s.shield : 0, an: u.mel?.k ?? 0, ap: u.mel ? u.mel.t / u.mel.dur : 0 };
  }
  private replicate() {
    const snaps = new Map<number, EntSnap>(); for (const u of this.units.values()) snaps.set(u.id, this.snap(u)); const evq = this.evq; this.evq = [];
    for (const u of this.units.values()) {
      const S = u.ses; if (!S || !S.conn) continue; const stale = u.starve > 90 && this.n % 30 !== 0; const cam = u.dead && u.spec ? this.units.get(u.spec) ?? u : u, cx = cam.b.x, cz = cam.b.z, vis: [number, Unit][] = [];
      for (const v of this.units.values()) { if (v === u) continue; const d = dist2(v.b.x, v.b.z, cx, cz), foe = this.hostile(u, v); if (foe && v.cloak && v.reveal <= 0 && d > 16) continue; if (foe && d > 620) continue; vis.push([foe ? d : d * 0.2, v]); }
      vis.sort((a, b) => a[0] - b[0]); vis.length = Math.min(vis.length, 40); const fresh: any[] = []; for (const [, v] of [[0, u] as [number, Unit], ...vis]) if (S.known.get(v.id) !== v.look) { S.known.set(v.id, v.look); fresh.push({ id: v.id, k: v.kind, n: v.name, hero: v.look.hero, look: v.look, team: v.team, sc: v.scale, def: v.def, own: v.owner, lv: v.ses?.level() ?? 0, r: v.s.rating }); }
      if (fresh.length) S.send({ t: 'u', u: fresh });
      const E: any[] = []; for (const e of evq) if (e.to ? e.to === u.id : Number.isNaN(e.x) || dist2(e.x, e.z, cx, cz) < 480) E.push(e.e); if (E.length) S.send({ t: 'e', e: E });
      if (!stale) S.conn.send(encodeSnap(this.t, { body: u.b, ack: u.ack, w: u.w.map((w, k) => ({ ammo: w.ammo, heat: w.hot ? 1 : Math.min(0.99, w.heat), rel: w.rel > 0 ? clamp(w.rel / (u.s.weapons[k]?.reload || 1), 0.01, 1) : 0 })), cd: u.cd / u.s.abCd, act: u.act / (u.s.abDur || 1), stag: u.stag / 100, sup: u.sup }, [snaps.get(u.id)!, ...vis.map(v => snaps.get(v[1].id)!)]));
    }
  }
}
/** Durability: a fragile weapon stops working while its mount still has some integrity left. */
export const jam = (w: { dur: number }) => Math.max(0, Math.min(0.35, 13 / w.dur - 0.05));
export const r1 = (v: number) => Math.round(v * 10) / 10;
void angLerp; void HUB; void PARTS; export type { Look };
