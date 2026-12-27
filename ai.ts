/** NPC decision making. An NPC is an ordinary Unit whose Input comes from here instead of the network. */
import type { NpcDef } from '../shared/data/npcs.ts';
import { Z } from '../shared/build.ts';
import { clamp, dist2, wrap } from '../shared/math.ts';
import { pivot } from '../shared/aim.ts';
import { B, H_ROBOT, H_VEH, RADIUS, TICK, type Input } from '../shared/move.ts';
import { terrainY } from '../shared/world/gen.ts';
import type { Room } from './room.ts';
import type { Unit } from './unit.ts';

export class Brain {
  st: 'patrol' | 'fight' | 'cover' | 'retreat' | 'return' = 'patrol'; tgt = 0; t = 0; strafe = 1; gx: number; gz: number; yaw = Math.random() * 6; pitch = 0; see = false; seen = 0; stuck = 0; lx = 0; lz = 0; burst = 0; side = 0; sideT = 0; threat = new Map<number, number>();
  path: { x: number; z: number }[] | null = null; pi = 0; guard: number | null = null;
  constructor(public def: NpcDef, public hx: number, public hz: number, public leash: number, public group: number) { this.gx = hx; this.gz = hz; }
  alert(id: number, amt: number) { this.threat.set(id, (this.threat.get(id) ?? 0) + amt); if (!this.tgt) this.t = 0; }
}
export function think(R: Room, u: Unit): Input {
  const br = u.brain!, b = u.b, d = br.def; let btn = 0; br.t -= TICK; br.sideT -= TICK;
  const range = d.role === 'sniper' ? 120 : d.role === 'rush' ? 3.5 : d.role === 'tank' ? 24 : d.role === 'air' ? 45 : 48;
  if (br.t <= 0) decide(R, u, br, range);
  const v = br.tgt ? R.units.get(br.tgt) : undefined; let wantYaw = br.yaw, wantPitch = 0, dist = 999;
  if (v && !v.dead) {
    dist = dist2(v.b.x, v.b.z, b.x, b.z); const p = pivot(b, u.b.yaw, u.scale), sp = 90, lead = d.w[0]?.includes('plasma') || d.w[0]?.includes('rocket') ? clamp(dist / sp, 0, 1) : 0, n = (3 - d.skill) * 0.9 + 0.5, k = R.sec * 1.7 + u.id;
    const tx = v.b.x + v.b.vx * lead + Math.sin(k) * n, ty = v.b.y + (v.b.tf > 0.5 ? 1.5 : 4.8) * v.scale + Math.cos(k * 1.3) * n * 0.6, tz = v.b.z + v.b.vz * lead + Math.cos(k * 0.8) * n;
    wantYaw = Math.atan2(tx - p[0], tz - p[2]); wantPitch = Math.atan2(ty - p[1], Math.hypot(tx - p[0], tz - p[2]));
  }
  const beast = !!d.beast;
  // movement goal
  let gx = br.gx, gz = br.gz;
  if (br.path) { const q = br.path[br.pi]; if (q) { gx = q.x; gz = q.z; if (dist2(gx, gz, b.x, b.z) < 14) br.pi++; } }
  const dx = gx - b.x, dz = gz - b.z, gd = Math.hypot(dx, dz), move = gd > (br.st === 'fight' ? 2.5 : 5) && (br.path ? br.pi < br.path.length : true); let mYaw = Math.atan2(dx, dz);
  if (move) { // whisker steering around obstacles
    const h = b.tf > 0.5 ? H_VEH : H_ROBOT, ahead = b.tf > 0.5 ? 14 : 7, free = (a: number, l = ahead) => !R.col.blocked(b.x + Math.sin(a) * l, b.z + Math.cos(a) * l, b.y, RADIUS + 0.6, h, 1.4) && !R.col.blocked(b.x + Math.sin(a) * l * 0.5, b.z + Math.cos(a) * l * 0.5, b.y, RADIUS + 0.4, h, 1.4) && Math.abs(R.col.floor(b.x + Math.sin(a) * l, b.z + Math.cos(a) * l, b.y, 6) - b.y) < 6;
    if (br.sideT > 0) mYaw += br.side; else if (!free(mYaw)) { for (const o of [0.6, -0.6, 1.1, -1.1, 1.7, -1.7, 2.4, -2.4]) if (free(mYaw + o)) { br.side = o; br.sideT = 0.5 + Math.random() * 0.4; mYaw += o; break; } }
    br.stuck = dist2(b.x, b.z, br.lx, br.lz) < 0.02 ? br.stuck + TICK : 0; br.lx = b.x; br.lz = b.z; if (br.stuck > 0.7) { btn |= B.jump; if (br.stuck > 2.2) { br.side = Math.random() * 6; br.sideT = 1; br.stuck = 0; } }
  }
  const fighting = v && !v.dead && br.see; if (!fighting) wantYaw = move ? mYaw : br.yaw;
  const turn = (2.2 + d.skill * 1.3) * TICK; br.yaw = wrap(br.yaw + clamp(wrap(wantYaw - br.yaw), -turn, turn)); br.pitch += clamp(wantPitch - br.pitch, -turn, turn);
  if (move) {
    if (b.tf > 0.5 && !beast) { const e = wrap(mYaw - b.yaw); btn |= Math.abs(e) > 2 ? B.Bk : B.F; if (e > 0.08) btn |= B.L; else if (e < -0.08) btn |= B.R; }
    else { const e = wrap(mYaw - br.yaw); if (Math.cos(e) > 0.38) btn |= B.F; else if (Math.cos(e) < -0.38) btn |= B.Bk; if (Math.sin(e) > 0.38) btn |= B.L; else if (Math.sin(e) < -0.38) btn |= B.R; if (gd > 30 && br.st !== 'patrol') btn |= B.sprint; }
  }
  if (d.role === 'air' && b.tf < 0.5) { const want = (v ? v.b.y : terrainY(b.x, b.z)) + 16; if (b.y < want && b.energy > 12) btn |= B.jump; else if (b.y > want - 3 && !b.ground) btn |= B.sprint; }
  if (fighting && (b.tf < 0.1 || beast)) {
    const err = Math.abs(wrap(wantYaw - br.yaw)) + Math.abs(wantPitch - br.pitch); br.burst -= TICK; if (br.burst < -(1.5 - d.skill * 0.35)) br.burst = 0.7 + Math.random() * (0.6 + d.skill * 0.3);
    const w0 = u.s.weapons[0], w1 = u.s.weapons[1]; if (err < 0.16 && br.burst > 0) { if (w0 && w0.kind !== 'melee' && dist < w0.range) btn |= B.fireR; if (w1 && w1.kind !== 'melee' && w1.kind !== 'shield' && dist < w1.range) btn |= B.fireL; if (R.n % 90 < 30 && (d.skill > 1 || d.role === 'haul')) btn |= B.fireS; }
    if (dist < 7.9 * Math.max(beast ? 0.88 : 0, u.scale) && err < (beast ? 1 : 0.7)) btn |= v!.stagT > 0 || (d.skill > 1 && R.n % 150 < 4) ? B.heavy : R.n % (32 - d.skill * 6) < 6 ? B.melee : 0;
    if (d.skill >= 2 && u.s.weapons.some(w => w?.kind === 'shield') && dist < 40 && br.burst <= 0) btn |= B.block; if (d.skill >= 2 && v!.mel && dist < 9 && R.n % 7 === 0) btn |= Math.random() < 0.4 ? B.block : B.dodge;
    if (d.skill >= 3 && u.cd <= 0) btn |= B.ability;
  } else if (d.role === 'haul' && v && br.see && dist < 130) btn |= B.fireS;
  if (br.st === 'retreat' && !br.see) btn |= B.repair;
  if (br.path && b.veh === 0) btn |= R.n % 20 === 0 ? B.morph : 0; if (!br.path && !beast && b.veh === 1 && R.n % 20 === 0) btn |= B.morph; if (d.id === 'mender' && R.n % 120 === 0) for (const o of R.units.values()) if (o.brain && o.brain.group === br.group && !o.dead && dist2(o.b.x, o.b.z, b.x, b.z) < 36) { for (let k = 0; k < 7; k++) o.hp[k] = Math.min(o.max[k], o.hp[k] + o.max[k] * 0.14); R.ev(o.b.x, o.b.z, 'hl', o.id); }
  return { seq: 0, b: btn, yaw: br.yaw, pitch: clamp(br.pitch, -1.2, 1.2), rt: 0 };
}
function decide(R: Room, u: Unit, br: Brain, range: number) {
  const b = u.b, d = br.def; br.t = 0.3 + Math.random() * 0.2; let best = 0, bs = -1e9; const sight = d.boss ? 200 : d.role === 'sniper' ? 150 : 105;
  for (const [k, a] of br.threat) br.threat.set(k, a * 0.97);
  for (const v of R.units.values()) {
    if (v.dead || v.safe || v.kind === 'dummy' || !R.hostile(u, v) || (v.cloak && v.reveal <= 0)) continue; const di = dist2(v.b.x, v.b.z, b.x, b.z); const th = br.threat.get(v.id) ?? 0; if (di > sight * (1 - clamp(v.s.stealth, 0, 0.6)) && th < 5) continue; if (di > 260) continue;
    // prioritise: threat, closeness, wounded, already chosen by the squad
    let s = th * 0.5 - di + (1 - v.hp[Z.core] / v.max[Z.core]) * 40 + (v.id === br.tgt ? 25 : 0) + (v.downed ? -80 : 0) + (br.guard === v.id ? 60 : 0); if (br.group) for (const o of R.units.values()) if (o !== u && o.brain?.group === br.group && o.brain.tgt === v.id) s += 12; if (s > bs) { bs = s; best = v.id; }
  }
  const was = br.tgt; br.tgt = best; const v = best ? R.units.get(best)! : null;
  if (v) { br.see = R.col.los(b.x, b.y + 6 * u.scale, b.z, v.b.x, v.b.y + (v.b.tf > 0.5 ? 2 : 6), v.b.z); if (br.see) br.seen = R.sec; if (!was && br.group) for (const o of R.units.values()) if (o.brain && o.brain.group === br.group && !o.brain.tgt) { o.brain.tgt = best; o.brain.threat.set(best, 10); } } else br.see = false;
  const out = dist2(b.x, b.z, br.hx, br.hz); if (!br.path && out > br.leash * 1.8 && !br.guard) { br.st = 'return'; br.gx = br.hx; br.gz = br.hz; br.tgt = 0; br.threat.clear(); return; }
  if (!v || br.path) { if (br.st !== 'patrol' || dist2(b.x, b.z, br.gx, br.gz) < 6) { br.st = 'patrol'; const a = Math.random() * 6.28, r = Math.random() * br.leash * 0.35; br.gx = br.hx + Math.cos(a) * r; br.gz = br.hz + Math.sin(a) * r; br.t = br.path ? 0.3 : 1 + Math.random() * 2; } return; }
  const dx = b.x - v.b.x, dz = b.z - v.b.z, di = Math.hypot(dx, dz) || 1, core = u.hp[Z.core] / u.max[Z.core];
  if (d.skill >= 1 && !d.boss && core < 0.35 && R.sec - u.hurtAt < 6) { br.st = 'retreat'; br.gx = b.x + dx / di * 40; br.gz = b.z + dz / di * 40; return; }
  if (d.skill >= 2 && !d.boss && u.s.shield > 0 && u.shield <= 0 && br.st !== 'cover') { for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, r = 12 + (k % 3) * 6, x = b.x + Math.cos(a) * r, z = b.z + Math.sin(a) * r; if (!R.col.blocked(x, z, b.y, RADIUS, H_ROBOT, 1.5) && !R.col.los(x, b.y + 5, z, v.b.x, v.b.y + 6, v.b.z)) { br.st = 'cover'; br.gx = x; br.gz = z; br.t = 3; return; } } }
  br.st = 'fight'; if (Math.random() < 0.25) br.strafe *= -1; const flank = br.group ? ((u.id % 3) - 1) * 0.5 : 0, a = Math.atan2(dx, dz) + br.strafe * (range < 10 ? 0.15 : 0.35) + flank, blind = br.see ? 0 : R.sec - br.seen, r = br.see ? range : blind > 2 ? 3 + Math.random() * 9 : Math.min(range, 14); if (blind > 3) { const q = Math.random() * 6.28; br.gx = v.b.x + Math.sin(q) * r; br.gz = v.b.z + Math.cos(q) * r; br.t = 1; return; } br.gx = v.b.x + Math.sin(a) * r; br.gz = v.b.z + Math.cos(a) * r;
}
