/** Deterministic math helpers. Everything here must give identical results on server and client. */
export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wrap = (a: number) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const angLerp = (a: number, b: number, t: number) => a + wrap(b - a) * t;
export const approach = (v: number, to: number, d: number) => (v < to ? Math.min(v + d, to) : Math.max(v - d, to));
export const dist2 = (ax: number, az: number, bx: number, bz: number) => Math.hypot(ax - bx, az - bz);

/** mulberry32 */
export function rng(seed: number) {
  let s = seed >>> 0;
  const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Object.assign(f, {
    range: (a: number, b: number) => a + (b - a) * f(),
    int: (a: number, b: number) => a + Math.floor(f() * (b - a + 1)),
    pick: <T>(arr: readonly T[]): T => arr[Math.floor(f() * arr.length)],
    chance: (p: number) => f() < p,
  });
}
export type Rng = ReturnType<typeof rng>;
export function hash2(x: number, z: number, seed = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 144665);
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function vnoise(x: number, z: number, seed = 0) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return lerp(lerp(hash2(xi, zi, seed), hash2(xi + 1, zi, seed), u), lerp(hash2(xi, zi + 1, seed), hash2(xi + 1, zi + 1, seed), u), v);
}
export function fbm(x: number, z: number, oct = 4, seed = 0) {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x, z, seed + i * 17); n += a; a *= 0.5; x *= 2.03; z *= 2.03; }
  return s / n;
}
