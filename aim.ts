/** Aiming geometry shared by client (camera, tracers) and server (hit validation). */
import type { Body } from './move.ts';
export type V3 = [number, number, number];
export const dirOf = (yaw: number, pitch: number): V3 => { const c = Math.cos(pitch); return [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c]; };
/** The crosshair ray starts here: a point beside the robot's head that the camera always looks through. */
export function pivot(b: Pick<Body, 'x' | 'y' | 'z' | 'tf'>, yaw: number, scale = 1, rig: Rig = RIG): V3 {
  const r = (1 - b.tf) * 2.6 * rig.r * scale, h = (rig.y + (4.2 - rig.y) * b.tf) * scale; return [b.x - Math.cos(yaw) * r, b.y + h, b.z + Math.sin(yaw) * r];
}
const R: V3[] = [[-1.75, 5.1, 2.6], [1.75, 5.1, 2.6], [-1.55, 7.5, 0.9], [1.55, 7.5, 0.9]], V: V3[] = [[-1.0, 2.0, 3.2], [1.0, 2.0, 3.2], [-0.7, 3.1, 0.6], [0.7, 3.1, 0.6]];
export function muzzle(b: Pick<Body, 'x' | 'y' | 'z' | 'tf'>, yaw: number, mount: number, scale = 1, rig: Rig = RIG): V3 {
  const a = R[mount], v = V[mount], t = b.tf, ax = a[0] * rig.r, ay = a[1] * rig.m, x = (ax + (v[0] - ax) * t) * scale, y = (ay + (v[1] - ay) * t) * scale, z = (a[2] + (v[2] - a[2]) * t) * scale, s = Math.sin(yaw), c = Math.cos(yaw);
  return [b.x + x * c + z * s, b.y + y, b.z - x * s + z * c];
}
/** zone boxes: [zone, cx,cy,cz, hx,hy,hz] in robot space (x = left, z = forward) */
export const HITBOX: number[][] = [[0, 0, 7.45, 0.1, 0.75, 0.75, 0.8], [5, 0, 5.8, -1.45, 1.1, 1.2, 0.55], [1, 0, 5.4, 0, 1.4, 1.35, 1.0], [2, -2.05, 5, 0.4, 0.65, 1.75, 1.0], [3, 2.05, 5, 0.4, 0.65, 1.75, 1.0], [4, 0, 2.1, 0, 1.3, 2.15, 1.0]];
/** What body proportions change for aiming: hit boxes, camera side offset and height, barrel height, top of the head. */
export interface Rig { box: number[][]; r: number; y: number; m: number; top: number }
export const RIG: Rig = { box: HITBOX, r: 1, y: 7.4, m: 1, top: 8.2 }; const rigs = new WeakMap<number[], Rig>();
/** Per-part factors used by BOTH the drawn skeleton and the hit boxes, so what you see is what can be hit. */
export function factors(z: number[]) { const [h, w, hd, sh, ar, lg] = z.map(v => v / 100), W = h * w, D = h * (1 + (w - 1) * 0.8), arm = h * ar, armW = arm * (1 + (w - 1) * 0.5), legY = h * lg, legW = h * (1 + (w - 1) * 0.6) * (1 + (lg - 1) * 0.3), foot = h * (1 + (w - 1) * 0.5), head = h * hd, back = h * (1 + (w - 1) * 0.5); return { h, W, D, sh, arm, armW, legY, legW, foot, head, back, hip: 0.4 * foot + 3.5 * legY + 0.15 * h }; }
export function rigOf(z?: number[]): Rig {
  if (!z) return RIG; let q = rigs.get(z); if (q) return q; const f = factors(z), Y = (y: number) => f.hip + (y - 4.05) * f.h, top = Y(6.75), hc = Y(6.9) + 0.55 * f.head, ax = 2.05 * f.W * f.sh, lt = f.hip + 0.2 * f.h;
  q = { box: [[0, 0, hc, 0.1, 0.75 * f.head, 0.75 * f.head, 0.8 * f.head], [5, 0, Y(5.8), -1.45 * f.D, 1.1 * f.back, 1.2 * f.back, 0.55 * f.back], [1, 0, Y(5.4), 0, 1.4 * f.W, 1.35 * f.h, f.D], [2, -ax, top - 1.75 * f.arm, 0.4, 0.65 * f.armW, 1.75 * f.arm, f.armW], [3, ax, top - 1.75 * f.arm, 0.4, 0.65 * f.armW, 1.75 * f.arm, f.armW], [4, 0, lt / 2, 0, 1.3 * f.legW, lt / 2 + 0.05, f.legW]], r: Math.min(1.6, Math.max(0.9, (ax + 0.65 * f.armW) / 2.7)), y: Math.max(Y(6.9) + 0.5 * f.head, top + 0.35), m: Y(5.1) / 5.1, top: hc + 0.75 * f.head };
  rigs.set(z, q); return q;
}
export const VEHBOX = [0, 1.45, 0, 1.75, 1.4, 4.2];
/** Ray vs one robot. Returns distance or -1; zone written to `zoneOut.z`. */
export const zoneOut = { z: 1 };
export function rayUnit(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, px: number, py: number, pz: number, yaw: number, tf: number, scale: number, pad = 0, rig: Rig = RIG): number {
  const rx = ox - px, ry = oy - py - 4 * scale, rz = oz - pz, b0 = rx * dx + ry * dy + rz * dz, rad = (rig === RIG ? 6.2 : 8) * scale + pad; if (rx * rx + ry * ry + rz * rz - b0 * b0 > rad * rad || b0 > rad) return -1;
  const s = Math.sin(yaw), c = Math.cos(yaw), ax = ox - px, az = oz - pz, k = 1 / scale;
  const lx = (ax * c - az * s) * k, ly = (oy - py) * k, lz = (ax * s + az * c) * k, ex = dx * c - dz * s, ez = dx * s + dz * c; let best = -1;
  const slab = (cx: number, cy: number, cz: number, hx: number, hy: number, hz: number) => {
    const p = pad * k; hx += p; hy += p; hz += p; let a = -1e9, b = 1e9; const f = (o: number, d: number, m: number, h: number) => { if (Math.abs(d) < 1e-8) { if (Math.abs(o - m) > h) b = -1e9; return; } const u = (m - h - o) / d, v = (m + h - o) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); };
    f(lx, ex, cx, hx); f(ly, dy, cy, hy); f(lz, ez, cz, hz); return a <= b && b > 0 ? Math.max(0, a) : -1;
  };
  if (tf > 0.5) { const t = slab(VEHBOX[0], VEHBOX[1], VEHBOX[2], VEHBOX[3], VEHBOX[4], VEHBOX[5]); if (t >= 0) { const hx = lx + ex * t, hy = ly + dy * t, hz = lz + ez * t; zoneOut.z = hy > 2.5 ? 5 : hz > 1.6 ? 1 : hz < -1.6 ? 4 : hx < 0 ? 2 : 3; best = t; } }
  else for (const h of rig.box) { const t = slab(h[1], h[2], h[3], h[4], h[5], h[6]); if (t >= 0 && (best < 0 || t < best)) { best = t; zoneOut.z = h[0]; } }
  return best >= 0 && best * scale <= max ? best * scale : -1;
}
