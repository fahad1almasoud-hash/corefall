/** Time of day, weather and civilian traffic as pure functions of world time: zero bandwidth, always in sync. */
import { hash2, smooth } from '../math.ts';
import { CITY, SPACING, blockType, roadLine, terrainY } from './gen.ts';
export const DAY = 1200, WX = 210;
export const worldTime = (ms: number) => (ms / 1000) % 864000;
/** 0 midnight, .5 noon. Daylight takes 70% of each cycle. */
export const dayPhase = (t: number) => { const r = ((t / DAY) + 0.34) % 1; return r < 0.15 ? r / 0.15 * 0.25 : r < 0.85 ? 0.25 + (r - 0.15) / 0.7 * 0.5 : 0.75 + (r - 0.85) / 0.15 * 0.25; };
export type Weather = 'clear' | 'rain' | 'fog' | 'dust';
export function weather(t: number): { kind: Weather; k: number } {
  const i = Math.floor(t / WX), f = (t / WX) - i, h = hash2(i, 77, 4);
  const kind: Weather = h < 0.5 ? 'clear' : h < 0.7 ? 'rain' : h < 0.82 ? 'fog' : 'dust';
  return { kind, k: kind === 'clear' ? 0 : smooth(0, 0.12, f) * (1 - smooth(0.88, 1, f)) };
}
export const TRAFFIC_V = 11, PERIOD = SPACING / TRAFFIC_V, SLOTS_PER = 9;
export interface Car { id: number; x: number; y: number; z: number; yaw: number }
export const TRAFFIC: { line: number; ax: 0 | 1; dir: 1 | -1; slot: number; off: number; lane: number }[] = [];
for (let l = 0; l < 10; l++) for (const ax of [0, 1] as const) for (const dir of [1, -1] as const) for (let s = 0; s < SLOTS_PER; s++) {
  const h = hash2(l * 40 + s, ax * 2 + (dir > 0 ? 1 : 0), 31); if (h > 0.34 || (ax === 0 && l === 3)) continue;
  TRAFFIC.push({ line: l, ax, dir, slot: s, off: (h * 60) % 14 - 7, lane: h * 100 % 1 < 0.5 ? 3.6 : 7 });
}
export function trafficPos(i: number, t: number, out: Car): Car {
  const c = TRAFFIC[i], L = SPACING * SLOTS_PER, ph = c.ax ? 0.5 : 0;
  let s = ((c.slot + t / PERIOD + ph) * SPACING + c.off) % L; if (s < 0) s += L;
  const a = c.dir > 0 ? s - CITY : CITY - s, b = roadLine(c.line);
  if (c.ax === 0) { out.x = a; out.z = b + c.lane * c.dir; out.yaw = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2; } else { out.z = a; out.x = b - c.lane * c.dir; out.yaw = c.dir > 0 ? 0 : Math.PI; }
  out.y = terrainY(out.x, out.z); out.id = i; return out;
}
/** Monorail: two trains share a square loop. s = metres along the loop. */
export const RAIL = { half: 275, y: 25.4, v: 21, cars: 5, gap: 12.6 };
export function trainPos(train: number, carN: number, t: number, out: Car): Car {
  const H = RAIL.half, P = H * 8; let s = (t * RAIL.v + train * P / 2 - carN * RAIL.gap) % P; if (s < 0) s += P; const side = Math.floor(s / (2 * H)), f = s - side * 2 * H - H, r = 14; const A = [[f, -H, Math.PI / 2], [H, f, 0], [-f, H, -Math.PI / 2], [-H, -f, Math.PI]][side]; out.x = A[0]; out.z = A[1]; out.yaw = A[2];
  const e = H - Math.abs(f); if (e < r) { const k = (1 - e / r) * 0.5 * (f > 0 ? 1 : -1); out.yaw -= k * Math.PI / 2; const q = (1 - e / r) * (1 - e / r) * r * 0.29; const c = [[f > 0 ? -1 : 1, 1], [-1, f > 0 ? -1 : 1], [f > 0 ? 1 : -1, -1], [1, f > 0 ? 1 : -1]][side]; out.x += c[0] * q; out.z += c[1] * q; } out.y = RAIL.y; out.id = train * 10 + carN; return out;
}
export const nearRoad = (x: number, z: number) => blockType(Math.floor((x + CITY) / SPACING), Math.floor((z + CITY) / SPACING)) !== '-';
