/** Static + destructible collision queries shared by the authoritative server and client prediction. */
import { CELL, HALF, PROP, WATER_Y, cellKey, getWorld, terrainY, type Solid, type World } from './gen.ts';
import { clamp } from '../math.ts';

export const rampY = (b: Solid, x: number, z: number) => {
  const t = b.ramp === 1 ? (x - b.x0) / (b.x1 - b.x0) : b.ramp === 2 ? (b.x1 - x) / (b.x1 - b.x0) : b.ramp === 3 ? (z - b.z0) / (b.z1 - b.z0) : (b.z1 - z) / (b.z1 - b.z0);
  return b.y0 + (b.y1 - b.y0) * clamp(t, 0, 1);
};
export interface RayHit { t: number; kind: 0 | 1 | 2 | 3; id: number; nx: number; ny: number; nz: number } // 0 none 1 solid 2 terrain 3 prop

export class Collider {
  w: World = getWorld();
  /** 1 = destroyed prop */
  down = new Uint8Array(this.w.props.length);
  private seen = new Uint32Array(this.w.solids.length); private tick = 1;

  solidsNear(x: number, z: number, r: number, f: (b: Solid, i: number) => void) {
    const t = ++this.tick;
    for (let cx = Math.floor((x - r) / CELL); cx <= Math.floor((x + r) / CELL); cx++) for (let cz = Math.floor((z - r) / CELL); cz <= Math.floor((z + r) / CELL); cz++) {
      const a = this.w.grid.get(cellKey(cx, cz)); if (!a) continue;
      for (const i of a) { if (this.seen[i] === t) continue; this.seen[i] = t; f(this.w.solids[i], i); }
    }
  }
  propsNear(x: number, z: number, r: number, f: (i: number) => void) {
    for (let cx = Math.floor((x - r) / CELL); cx <= Math.floor((x + r) / CELL); cx++) for (let cz = Math.floor((z - r) / CELL); cz <= Math.floor((z + r) / CELL); cz++) {
      const a = this.w.propGrid.get(cellKey(cx, cz)); if (a) for (const i of a) if (!this.down[i]) { const p = this.w.props[i]; if (Math.abs(p.x - x) < r + 4 && Math.abs(p.z - z) < r + 4) f(i); }
    }
  }
  /** Highest walkable surface at or below y+step. */
  floor(x: number, z: number, y: number, step: number, r = 0.6): number {
    const lim = y + step; let h = terrainY(x, z);
    this.solidsNear(x, z, r, b => {
      if (b.ramp) { if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) { const q = rampY(b, x, z); if (q <= lim && q > h) h = q; } return; }
      if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && b.y1 <= lim && b.y1 > h) h = b.y1;
    });
    return h;
  }
  ceiling(x: number, z: number, y: number): number {
    let c = 1e9; this.solidsNear(x, z, 1, b => { if (!b.ramp && x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1 && b.y0 >= y && b.y0 < c) c = b.y0; }); return c;
  }
  /** Is a body of radius r and height h standing at (x,y,z) obstructed? Returns the prop index+2 when a prop blocks. */
  blocked(x: number, z: number, y: number, r: number, h: number, step: number): number {
    if (Math.abs(x) > HALF || Math.abs(z) > HALF) return 1;
    if (terrainY(x, z) > y + step + 0.4) return 1;
    let hit = 0; const lo = y + step, hi = y + h;
    this.solidsNear(x, z, r, b => {
      if (hit) return;
      if (b.ramp) { if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) { const q = rampY(b, x, z); if (q > lo && q - 2 < hi && y > b.y0 - 6) hit = 1; } return; }
      if (b.y1 > lo && b.y0 < hi) { const dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1); if (dx * dx + dz * dz < r * r) hit = 1; }
    });
    if (hit) return hit;
    this.propsNear(x, z, r, i => { if (hit) return; const p = this.w.props[i], d = PROP[p.k]; if (d.r < 0.8) return; if (p.y + d.h > lo && p.y < hi && Math.hypot(p.x - x, p.z - z) < r + d.r * 0.8) hit = i + 2; });
    return hit;
  }
  /** Nearest place around (x, z) where a body of this size fits, or null. Only asked when somebody is inside something. */
  free(x: number, z: number, y: number, r: number, h: number, step: number): [number, number] | null {
    for (let d = 0.25; d < 45; d += d < 4 ? 0.25 : 1) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, nx = x + Math.sin(a) * d, nz = z + Math.cos(a) * d; if (!this.blocked(nx, nz, y, r, h, step)) return [nx, nz]; } return null;
  }
  /** Ray against solids, terrain and props. Direction must be normalised. */
  ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, props = true): RayHit {
    const H: RayHit = { t: max, kind: 0, id: -1, nx: 0, ny: 1, nz: 0 };
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9), tk = ++this.tick;
    let cx = Math.floor(ox / CELL), cz = Math.floor(oz / CELL); const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    /* a ray exactly along an axis never crosses the other axis' cell borders */ let tx = Math.abs(dx) < 1e-9 ? 1e18 : ((cx + (dx > 0 ? 1 : 0)) * CELL - ox) * ix, tz = Math.abs(dz) < 1e-9 ? 1e18 : ((cz + (dz > 0 ? 1 : 0)) * CELL - oz) * iz; const ddx = Math.abs(CELL * ix), ddz = Math.abs(CELL * iz); let tc = 0;
    for (let g = 0; g < 80 && tc <= H.t; g++) {
      const k = cellKey(cx, cz), a = this.w.grid.get(k);
      if (a) for (const i of a) {
        if (this.seen[i] === tk) continue; this.seen[i] = tk; const b = this.w.solids[i];
        if (b.ramp) { // treat as thin slope: march
          const t0 = Math.max(0, Math.min((b.x0 - ox) * ix, (b.x1 - ox) * ix), Math.min((b.z0 - oz) * iz, (b.z1 - oz) * iz)), t1 = Math.min(H.t, Math.max((b.x0 - ox) * ix, (b.x1 - ox) * ix), Math.max((b.z0 - oz) * iz, (b.z1 - oz) * iz));
          if (t1 <= t0) continue; let pd = 0; for (let n = 0; n <= 24; n++) { const t = t0 + (t1 - t0) * n / 24, q = oy + dy * t - rampY(b, ox + dx * t, oz + dz * t); if (n && pd * q < 0) { if (t < H.t) { H.t = t; H.kind = 1; H.id = i; H.nx = 0; H.ny = 1; H.nz = 0; } break; } pd = q; } continue;
        }
        const ax = (b.x0 - ox) * ix, bx = (b.x1 - ox) * ix, ay = (b.y0 - oy) * iy, by = (b.y1 - oy) * iy, az = (b.z0 - oz) * iz, bz = (b.z1 - oz) * iz;
        const nx = Math.min(ax, bx), ny = Math.min(ay, by), nz = Math.min(az, bz), n = Math.max(nx, ny, nz), f = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz));
        if (n > f || f < 0 || n < 0 || n >= H.t) continue;
        H.t = n; H.kind = 1; H.id = i; H.nx = n === nx ? -sx : 0; H.ny = n === ny ? (dy > 0 ? -1 : 1) : 0; H.nz = n === nz ? -sz : 0;
      }
      if (props) { const q = this.w.propGrid.get(k); if (q) for (const i of q) { if (this.down[i]) continue; const p = this.w.props[i], d = PROP[p.k], qx = ox - p.x, qz = oz - p.z, A = dx * dx + dz * dz, B = qx * dx + qz * dz, C = qx * qx + qz * qz - d.r * d.r, D = B * B - A * C; if (D < 0 || A < 1e-6) continue; const t = (-B - Math.sqrt(D)) / A, y = oy + dy * t; if (t > 0 && t < H.t && y > p.y && y < p.y + d.h) { H.t = t; H.kind = 3; H.id = i; const l = 1 / d.r; H.nx = (ox + dx * t - p.x) * l; H.ny = 0; H.nz = (oz + dz * t - p.z) * l; } } }
      if (tx < tz) { tc = tx; tx += ddx; cx += sx; } else { tc = tz; tz += ddz; cz += sz; }
    }
    // terrain march
    let pt = 0; for (let t = 3; ; t += 5) { const e = Math.min(t, H.t); const x = ox + dx * e, z = oz + dz * e, y = oy + dy * e; if (y < terrainY(x, z)) { let a = pt, b = e; for (let n = 0; n < 7; n++) { const m = (a + b) / 2; if (oy + dy * m < terrainY(ox + dx * m, oz + dz * m)) b = m; else a = m; } if (b < H.t - 0.01 || !H.kind) { H.t = b; H.kind = 2; H.id = -1; H.nx = 0; H.ny = 1; H.nz = 0; } break; } pt = e; if (e >= H.t || y > 260 && dy > 0) break; }
    return H;
  }
  los(ax: number, ay: number, az: number, bx: number, by: number, bz: number) { const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1; return this.ray(ax, ay, az, dx / d, dy / d, dz / d, d, false).t >= d - 0.8; }
}
export const underwater = (y: number) => y < WATER_Y - 3;
