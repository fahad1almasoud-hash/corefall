/**
 * Movement simulation. The same function runs on the server (authority) and on the client (prediction + replay),
 * so it may only depend on its arguments.
 */
import { approach, clamp, wrap } from './math.ts';
import type { RStats } from './build.ts';
import type { Collider } from './world/collide.ts';
import { WATER_Y } from './world/gen.ts';

export const TICK = 1 / 30;
/** Button bits */
export const B = { F: 1, Bk: 2, L: 4, R: 8, jump: 16, sprint: 32, fireR: 64, aim: 128, fireL: 256, fireS: 512, melee: 1024, heavy: 2048, block: 4096, morph: 8192, reload: 16384, ability: 32768, use: 65536, dodge: 131072, down: 262144, repair: 524288, super: 1048576, revive: 65536 } as const;
export interface Input { seq: number; b: number; yaw: number; pitch: number; rt: number }

/** Everything prediction needs. Mirrored in the "self" block of each snapshot. */
export interface Body {
  x: number; y: number; z: number; vx: number; vy: number; vz: number; yaw: number;
  tf: number; veh: number; // tf: 0 robot … 1 vehicle, veh: target mode
  energy: number; ground: number; dodge: number; dodgeCd: number; air: number;
  slow: number;   // multiplier set by the server (stagger, leg damage, abilities)
  jets: number;   // 1 = back equipment working
  root: number;   // seconds of forced immobility (stagger / finisher)
  free: number;   // seconds of free jets (Updraft)
  enk: number;    // seconds energy regeneration is paused
  mh: number;     // morph button held (edge detection)
}
export const newBody = (x = 0, y = 0, z = 0, yaw = 0): Body => ({ x, y, z, vx: 0, vy: 0, vz: 0, yaw, tf: 0, veh: 0, energy: 100, ground: 1, dodge: 0, dodgeCd: 0, air: 0, slow: 1, jets: 1, root: 0, free: 0, enk: 0, mh: 0 });
export const RADIUS = 1.9, H_ROBOT = 8.2, H_VEH = 3, GRAV = 34;
export interface MoveOut { jet: boolean; boost: boolean; land: number; bump: number; bumpProp: number; climb: boolean }
const out: MoveOut = { jet: false, boost: false, land: 0, bump: 0, bumpProp: -1, climb: false };

export const flying = (b: Body, s: RStats) => b.veh === 1 && b.tf > 0.6 && (s.veh.kind === 'jet' || s.veh.kind === 'heli') && b.jets > 0;

export function stepBody(b: Body, i: Input, s: RStats, c: Collider, dt = TICK): MoveOut {
  out.jet = out.boost = out.climb = false; out.land = out.bump = 0; out.bumpProp = -1;
  const has = (k: number) => (i.b & k) !== 0;
  b.dodge = Math.max(0, b.dodge - dt); b.dodgeCd = Math.max(0, b.dodgeCd - dt); b.root = Math.max(0, b.root - dt); b.free = Math.max(0, b.free - dt); b.enk = Math.max(0, b.enk - dt);
  // transformation: toggled on the button edge once the previous one has finished
  if (has(B.morph)) { if (!b.mh && b.tf === b.veh && b.root <= 0) b.veh = 1 - b.veh; b.mh = 1; } else b.mh = 0;
  const target = b.veh; if (b.tf !== target) b.tf = approach(b.tf, target, dt / Math.max(0.3, s.tf));
  const beast = s.veh.kind === 'beast' && b.tf >= 0.5, robot = b.tf < 0.5, wet = b.y < WATER_Y - 2, step = robot || beast ? 1.7 : s.veh.rough ? 1.3 : 0.9, h = robot ? H_ROBOT : beast ? 4.4 : H_VEH;
  let slow = b.slow * (b.tf > 0 && b.tf < 1 ? 0.7 : 1) * (wet && s.veh.kind !== 'hover' ? 0.6 : 1);
  const canAct = b.root <= 0, sn = Math.sin(i.yaw), cs = Math.cos(i.yaw);
  let mf = (has(B.F) ? 1 : 0) - (has(B.Bk) ? 1 : 0), mr = (has(B.R) ? 1 : 0) - (has(B.L) ? 1 : 0); if (!canAct) mf = mr = 0;
  const spend = (v: number) => { if (b.free > 0) return true; if (b.energy < v) return false; b.energy -= v; b.enk = 0.6; return true; };
  let g = GRAV;

  if (robot) {
    const l = Math.hypot(mf, mr) || 1; let wx = (sn * mf - cs * mr) / l, wz = (cs * mf + sn * mr) / l, moving = mf || mr;
    let sp = s.spd * slow * (mf < 0 ? 0.8 : 1) * (has(B.aim) ? 0.62 : 1) * (has(B.block) ? 0.5 : 1);
    if (has(B.sprint) && moving && mf >= 0 && !has(B.aim) && spend(7 * dt)) { sp *= 1.45; out.boost = true; }
    if (has(B.dodge) && canAct && b.dodgeCd <= 0 && b.energy > 16) { b.energy -= 16; b.enk = 0.6; b.dodge = 0.26; b.dodgeCd = 0.85; if (!moving) { wx = -sn; wz = -cs; } b.vx = wx * 40 * slow; b.vz = wz * 40 * slow; if (b.ground) b.vy = 3; }
    if (b.dodge <= 0) { const a = (b.ground ? s.acc * 2.4 : s.acc * 0.9) * dt; if (!moving) { wx = wz = 0; } b.vx = approach(b.vx, wx * sp, a * Math.max(0.35, Math.abs(wx * sp - b.vx) / 12)); b.vz = approach(b.vz, wz * sp, a * Math.max(0.35, Math.abs(wz * sp - b.vz) / 12)); }
    if (has(B.jump) && canAct) {
      if (b.ground) { b.vy = s.jump * (slow < 0.6 ? 0.6 : 1); b.ground = 0; b.air = 0.001; }
      else if (b.air > 0.22 && s.jet > 0 && b.jets > 0 && spend((s.fly ? 13 : 24) * dt)) { b.vy = Math.min(b.vy + (s.jet + GRAV * 0.55) * dt, s.fly ? 17 : 13); out.jet = true; }
    } else if (s.fly && !b.ground && b.jets > 0 && has(B.sprint) && spend(9 * dt)) { b.vy = approach(b.vy, -1, 60 * dt); out.jet = true; g = 0; }
    b.yaw = i.yaw;
  } else if (beast) { // four-legged running: go where the stick points, body turns after it, jump becomes a leap
    const l = Math.hypot(mf, mr) || 1, moving = !!(mf || mr), wx = (sn * mf - cs * mr) / l, wz = (cs * mf + sn * mr) / l, boost = has(B.sprint) && moving && spend(8 * dt); out.boost = boost; const sp = s.veh.top * slow * (boost ? 1.32 : 1);
    if (moving) { const d = wrap(Math.atan2(wx, wz) - b.yaw); b.yaw = wrap(b.yaw + clamp(d, -s.veh.turn * dt, s.veh.turn * dt)); }
    if (has(B.dodge) && canAct && b.dodgeCd <= 0 && b.energy > 14) { b.energy -= 14; b.enk = 0.6; b.dodge = 0.3; b.dodgeCd = 0.9; b.vx = Math.sin(b.yaw) * 52 * slow; b.vz = Math.cos(b.yaw) * 52 * slow; if (b.ground) { b.vy = 9; b.ground = 0; } }
    if (b.dodge <= 0) { const a = s.veh.acc * (b.ground ? 1 : 0.35) * dt; b.vx = approach(b.vx, moving ? wx * sp : 0, a * Math.max(0.4, Math.abs((moving ? wx * sp : 0) - b.vx) / 14)); b.vz = approach(b.vz, moving ? wz * sp : 0, a * Math.max(0.4, Math.abs((moving ? wz * sp : 0) - b.vz) / 14)); }
    if (has(B.jump) && canAct && b.ground) { b.vy = 21; b.ground = 0; b.air = 0.001; }
  } else {
    const v = s.veh, fly = flying(b, s), boost = has(B.sprint) && mf > 0 && spend(13 * dt); out.boost = boost;
    if (fly) {
      const p = clamp(i.pitch, -1.1, 1.1), top = v.top * slow * (boost ? 1.35 : 1); g = 0;
      const dy = wrap(i.yaw - b.yaw); b.yaw = wrap(b.yaw + clamp(dy, -v.turn * dt, v.turn * dt));
      const fs = Math.sin(b.yaw), fc = Math.cos(b.yaw); let tx: number, ty: number, tz: number;
      if (v.kind === 'jet') { const t = mf > 0 ? top : mf < 0 ? top * 0.12 : top * 0.5; tx = fs * Math.cos(p) * t - fc * mr * top * 0.18; tz = fc * Math.cos(p) * t + fs * mr * top * 0.18; ty = Math.sin(p) * t; }
      else { tx = (fs * mf - fc * mr) * top; tz = (fc * mf + fs * mr) * top; ty = mf > 0 ? Math.sin(p) * top * 0.7 : 0; }
      if (has(B.jump)) ty += 20; if (has(B.down)) ty -= 20;
      if (!spend((v.kind === 'jet' ? 3.4 : 2.6) * dt)) ty = -14;
      if (b.y > 240) ty = Math.min(ty, 0);
      const a = v.acc * dt; b.vx = approach(b.vx, tx, a * 1.4); b.vz = approach(b.vz, tz, a * 1.4); b.vy = approach(b.vy, ty, a * 1.8); out.jet = true;
    } else {
      const fs = Math.sin(b.yaw), fc = Math.cos(b.yaw); let f = b.vx * fs + b.vz * fc, l = b.vx * -fc + b.vz * fs;
      const air = v.kind === 'jet' || v.kind === 'heli' ? 0.45 : 1, top = v.top * air * slow * (boost ? 1.3 : 1), drift = has(B.jump);
      if (b.ground || v.kind === 'hover') {
        if (mf > 0) f = approach(f, top, (f < 0 ? v.acc * 2.5 : v.acc * (1.15 - 0.75 * clamp(f / top, 0, 1)) * (boost ? 1.8 : 1)) * dt); else if (mf < 0) f = approach(f, -top * 0.35, (f > 0 ? v.acc * 2.6 : v.acc) * dt); else f = approach(f, 0, v.acc * 0.35 * dt);
        if (f > top) f = approach(f, top, v.acc * 0.8 * dt);
        l *= Math.exp(-(drift ? v.grip * 0.18 : v.grip) * dt);
        const st = v.turn * clamp(Math.abs(f) / 9, 0, 1) * (1 - 0.55 * clamp(Math.abs(f) / 80, 0, 1)) * (drift ? 1.5 : 1) * Math.sign(f || 1);
        b.yaw = wrap(b.yaw - mr * st * dt);
      }
      const ns = Math.sin(b.yaw), nc = Math.cos(b.yaw); // momentum keeps its old lateral part: that is the drift
      const k = b.ground ? clamp(v.grip * dt * 0.9 * (drift ? 0.25 : 1), 0, 1) : 0; const ox = fs * f - fc * l, oz = fc * f + fs * l; const nx = ns * f - nc * l, nz = nc * f + ns * l; b.vx = ox + (nx - ox) * k; b.vz = oz + (nz - oz) * k;
      if (v.kind === 'hover' && b.y < WATER_Y + 1.5) { b.vy = approach(b.vy, (WATER_Y + 1.4 - b.y) * 5, 90 * dt); g = 0; }
    }
  }
  if (wet) g *= 0.45;
  b.vy = Math.max(b.vy - g * dt, -70);

  // Inside something already (slid down along a wall, stood up under a low roof, dropped beside a ledge)? Every step would be refused and the robot would never move again: slide it out to the nearest free place.
  if (c.blocked(b.x, b.z, b.y, RADIUS, h, step)) { const q = c.free(b.x, b.z, b.y, RADIUS, h, step); if (q) { const dx = q[0] - b.x, dz = q[1] - b.z, l = Math.hypot(dx, dz), k = l < 0.3 ? 1 : Math.min(1, 18 * dt / l); b.x += dx * k; b.z += dz * k; } else { b.y = Math.max(b.y, c.floor(b.x, b.z, 400, 0)); b.vy = 0; } }
  // integrate horizontally in substeps so fast vehicles cannot tunnel through walls
  const dist = Math.hypot(b.vx, b.vz) * dt, n = Math.max(1, Math.ceil(dist / 1.1)); const px = b.x, pz = b.z;
  for (let k = 0; k < n; k++) {
    const nx = b.x + b.vx * dt / n, nz = b.z + b.vz * dt / n;
    let q = c.blocked(nx, b.z, b.y, RADIUS, h, step); if (!q) b.x = nx; else { out.bump = Math.max(out.bump, Math.abs(b.vx)); if (q > 1) out.bumpProp = q - 2; b.vx = robot || beast ? 0 : b.vx * -0.12; }
    q = c.blocked(b.x, nz, b.y, RADIUS, h, step); if (!q) b.z = nz; else { out.bump = Math.max(out.bump, Math.abs(b.vz)); if (q > 1) out.bumpProp = q - 2; b.vz = robot || beast ? 0 : b.vz * -0.12; }
    if (b.ground && b.vy <= 0) { const f = c.floor(b.x, b.z, b.y, step); if (b.y - f < 1.4) b.y = Math.max(f, b.y - 1.4); else if (f > b.y) b.y = f; }
  }
  // climbing: push into a wall while holding jump
  if (robot && s.climb && out.bump > 0 && has(B.jump) && has(B.F) && canAct && spend(9 * dt)) { b.vy = Math.max(b.vy, 10.5); out.climb = true; }
  // vertical
  let ny = b.y + b.vy * dt; if (b.vy > 0) { const ce = c.ceiling(b.x, b.z, b.y + 1); if (ny + h > ce) { ny = Math.max(b.y, ce - h); b.vy = 0; } }
  const fl = c.floor(b.x, b.z, b.y, step);
  if (ny <= fl && b.vy <= 0.01) { if (!b.ground) out.land = -b.vy; ny = fl; b.vy = 0; b.ground = 1; b.air = 0; } else if (b.ground && b.vy <= 0 && ny - fl < 1.2 && !flying(b, s)) { ny = fl; b.vy = 0; } else { b.ground = 0; b.air += dt; }
  b.y = ny;
  // when switching to robot under a low roof, do not get stuck: allowed, height only matters for new motion
  void px; void pz;
  const regen = b.enk > 0 ? 0.25 : 1; b.energy = clamp(b.energy + s.reg * regen * dt, 0, s.en);
  return out;
}
