/**
 * The city of Sadim and its surroundings, generated deterministically from a seed so that the server
 * and every client hold the identical world without sending a single byte of geometry.
 */
import { clamp, dist2, fbm, hash2, rng, smooth, type Rng } from '../math.ts';
import type { T2 } from '../data/parts.ts';

export const SEED = 90210, HALF = 980, SPACING = 110, ROAD_HALF = 12, CITY = 495, ROADS = 10;
export const roadLine = (i: number) => -CITY + SPACING * i;
export const HUB = { x: 0, z: 110, r: 46 };
export const WATER_Y = -5;
export const MAT = { glass: 0, office: 1, plaster: 2, metal: 3, container: 4, concrete: 5, military: 6, steel: 7, hangar: 8, deck: 9, sand: 10, hub: 11 };
export interface Solid { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; m: number; s: number; ramp?: 1 | 2 | 3 | 4 }
export interface Cyl { x: number; z: number; r: number; y0: number; y1: number; m: number; s: number; cone?: number }
export interface PropDef { k: number; x: number; y: number; z: number; yaw: number }
export interface Spot { x: number; y: number; z: number; tier: number }
export interface Place { id: string; n: T2; x: number; z: number; r: number; y?: number }
/** Destructible object kinds. */
export const PROP = [
  { id: 'barrel', hp: 40, r: 1.1, h: 2.6, boom: 90, br: 11 }, { id: 'crate', hp: 60, r: 1.6, h: 3, boom: 0, br: 0 },
  { id: 'tank', hp: 220, r: 3.4, h: 7, boom: 220, br: 20 }, { id: 'lamp', hp: 30, r: 0.3, h: 9, boom: 0, br: 0 },
  { id: 'barrier', hp: 160, r: 1.9, h: 2.6, boom: 0, br: 0 }, { id: 'billboard', hp: 200, r: 1, h: 14, boom: 0, br: 0 },
  { id: 'generator', hp: 150, r: 2.2, h: 3.6, boom: 80, br: 12 }, { id: 'car', hp: 70, r: 2, h: 1.9, boom: 70, br: 9 },
  { id: 'palm', hp: 50, r: 0.5, h: 9, boom: 0, br: 0 }, { id: 'wall', hp: 260, r: 2.6, h: 6, boom: 0, br: 0 },
  { id: 'tree', hp: 45, r: 0.55, h: 8, boom: 0, br: 0 }, { id: 'bench', hp: 25, r: 0.7, h: 1.2, boom: 0, br: 0 }, { id: 'kiosk', hp: 120, r: 2, h: 3.6, boom: 0, br: 0 }, { id: 'signal', hp: 35, r: 0.3, h: 7, boom: 0, br: 0 },
  { id: 'planter', hp: 60, r: 0.7, h: 1.6, boom: 0, br: 0 }, { id: 'solar', hp: 50, r: 0.7, h: 2.6, boom: 0, br: 0 }, { id: 'flag', hp: 30, r: 0.3, h: 13, boom: 0, br: 0 }, { id: 'hydrant', hp: 15, r: 0.4, h: 1.2, boom: 0, br: 0 },
  { id: 'cart', hp: 40, r: 0.75, h: 2.6, boom: 0, br: 0 }, { id: 'arcade', hp: 60, r: 0.75, h: 3, boom: 0, br: 0 }];

const MAP = ['IIIIRRCPP', 'IIICCRCPP', 'IICDDDCCP', 'RCDDDDDCP', 'RCDDDDDCP', 'RCCDHDCCP', 'RRCCGWRCP', 'RRRRSRRIP', 'RRRCCRIII'];
export const blockType = (bx: number, bz: number) => (bx < 0 || bz < 0 || bx > 8 || bz > 8 ? '-' : MAP[bz][bx]);
export const blockAt = (x: number, z: number) => blockType(Math.floor((x + CITY) / SPACING), Math.floor((z + CITY) / SPACING));
export const DISTRICT: Record<string, T2> = { D: ['Downtown', 'وسط المدينة'], C: ['Commercial', 'الحي التجاري'], R: ['Residential', 'الحي السكني'], I: ['Industrial', 'المنطقة الصناعية'], P: ['Port', 'الميناء'], H: ['Foundry Plaza', 'ساحة المصهر'], G: ['Core Park', 'حديقة النواة'], W: ['Sadim Funfair', 'مدينة ألعاب سديم'], S: ['Sadim Stadium', 'استاد سديم'], '-': ['Sadim Desert', 'صحراء سديم'] };
export const PLACES: Place[] = [
  { id: 'hub', n: ['Foundry Plaza', 'ساحة المصهر'], x: 0, z: 110, r: 46 }, { id: 'airport', n: ['Sadim Airfield', 'مطار سديم'], x: 0, z: 680, r: 190 },
  { id: 'base', n: ['Fort Halden', 'قاعدة هالدن'], x: -730, z: 0, r: 130 }, { id: 'lab', n: ['Null Laboratory', 'مختبر العدم'], x: -745, z: 605, r: 70 },
  { id: 'island', n: ['Drowned Relay', 'محطة الجزيرة الغارقة'], x: 860, z: 275, r: 85 }, { id: 'ruin', n: ['Outpost Nine (abandoned)', 'الموقع التاسع المهجور'], x: 130, z: -740, r: 90 },
  { id: 'peak', n: ['Observatory Ridge', 'مرصد القمة'], x: -640, z: -690, r: 60 }];
export const placeName = (x: number, z: number): T2 => { for (const p of PLACES) if (dist2(x, z, p.x, p.z) < p.r) return p.n; if (x > 560 && Math.abs(z) < 760) return ['Sadim Gulf', 'خليج سديم']; return DISTRICT[blockAt(x, z)]; };
export const SECRETS: Place[] = [
  { id: 'x_lab', n: ['Null Laboratory core', 'قلب مختبر العدم'], x: -790, z: 600, r: 16 }, { id: 'x_relay', n: ['Drowned Relay beacon', 'منارة الجزيرة الغارقة'], x: 860, z: 275, r: 14 },
  { id: 'x_peak', n: ['Observatory summit', 'قمة المرصد'], x: -640, z: -690, r: 14 }, { id: 'x_tunnel', n: ['Undercity junction', 'ملتقى الأنفاق'], x: 0, z: 165, r: 12, y: -13 },
  { id: 'x_crown', n: ['Tallest rooftop', 'أعلى سطح في المدينة'], x: 0, z: 0, r: 24, y: 120 }, { id: 'x_wreck', n: ['Sunken freighter', 'السفينة الغارقة'], x: 690, z: -190, r: 22 }, { id: 'x_nine', n: ['Outpost Nine vault', 'قبو الموقع التاسع'], x: 130, z: -760, r: 12 }];

/** Underpass and lab: rectangular cuts in the terrain with a ramp at one or both ends (all along X). */
export const CUTS = [
  { x0: -182, x1: 182, z0: 157, z1: 173, d: 13, ra: 68, rb: 68 },
  { x0: -830, x1: -750, z0: 575, z1: 625, d: 14, ra: 0, rb: 70, rz0: 592, rz1: 608 }];
const PADS = [[-300, 580, 300, 780, 60], [-860, -130, -600, 130, 60], [-850, 555, -660, 655, 40], [50, -810, 210, -670, 40]];
function cutDepth(x: number, z: number) {
  for (const c of CUTS) {
    if (x >= c.x0 && x <= c.x1) { if (z > c.z0 && z < c.z1) return c.d; continue; }
    const a = c.rz0 ?? c.z0, b = c.rz1 ?? c.z1; if (z <= a || z >= b) continue;
    if (x > c.x1 && x < c.x1 + c.rb) return c.d * (1 - (x - c.x1) / c.rb);
    if (x < c.x0 && x > c.x0 - c.ra) return c.d * (1 - (c.x0 - x) / c.ra);
  }
  return 0;
}
/** Terrain height. Zero inside the city; dunes, mountains, sea and an island outside it. */
export function terrainY(x: number, z: number): number {
  const ax = Math.abs(x), az = Math.abs(z), m = ax > az ? ax : az;
  if (m < 545) return -cutDepth(x, z);
  let h = 0; const out = smooth(545, 660, m);
  let pad = 1; for (const p of PADS) { const dx = Math.max(p[0] - x, 0, x - p[2]), dz = Math.max(p[1] - z, 0, z - p[3]); const d = Math.hypot(dx, dz); if (d < p[4]) pad = Math.min(pad, smooth(0, p[4], d)); }
  const east = smooth(560, 640, x) * (1 - smooth(620, 780, az));
  const land = 1 - east;
  if (out > 0) {
    h = (fbm(x / 90, z / 90, 3, 5) - 0.35) * 16 * out;
    const mt = smooth(740, 960, m) * land; if (mt > 0) { const r = 1 - Math.abs(fbm(x / 210, z / 210, 4, 9) * 2 - 1); h += mt * (30 + r * r * 150); }
    h = h * land * pad;
    if (east > 0) h = h - 17 * east;
    const di = dist2(x, z, 860, 275); if (di < 130) h = h + (2.5 - h) * (1 - smooth(70, 125, di));
    const dp = dist2(x, z, -640, -690); if (dp < 150) h = h + (66 - h) * (1 - smooth(20, 150, dp));
  }
  return h - cutDepth(x, z);
}

/** Purely visual shapes; their collision lives in `solids` with m = -1. */
export interface Shape { k: 'round' | 'twist' | 'oct' | 'blade' | 'wheel' | 'lake' | 'gazebo' | 'mast' | 'carousel' | 'station' | 'refinery' | 'light'; x: number; z: number; w: number; d: number; h: number; m: number; s: number; y?: number }
export interface World { shapes: Shape[];
  solids: Solid[]; cyls: Cyl[]; props: PropDef[]; loot: Spot[]; nodes: Spot[]; camps: { x: number; z: number; tier: number; n: number }[]; roofs: Spot[]; grid: Map<number, number[]>; propGrid: Map<number, number[]>;
}
export const CELL = 40;
export const cellKey = (cx: number, cz: number) => (cx + 64) * 256 + (cz + 64);

let cached: World | null = null;
export function getWorld(): World { return (cached ??= generate(SEED)); }

function generate(seed: number): World {
  const R = rng(seed), W: World = { shapes: [], solids: [], cyls: [], props: [], loot: [], nodes: [], camps: [], roofs: [], grid: new Map(), propGrid: new Map() };
  const box = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, m: number, ramp?: Solid['ramp']) => { W.solids.push({ x0, y0, z0, x1, y1, z1, m, s: Math.floor(R() * 1e6), ramp }); };
  const cbox = (cx: number, cz: number, w: number, d: number, y0: number, y1: number, m: number) => box(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, y0, y1, m);
  const cyl = (x: number, z: number, r: number, y0: number, y1: number, m: number, cone?: number) => { W.cyls.push({ x, z, r, y0, y1, m, s: R(), cone }); };
  const prop = (k: number, x: number, z: number, yaw = 0, y?: number) => W.props.push({ k, x, y: y ?? terrainY(x, z), z, yaw });
  const loot = (x: number, z: number, y: number, tier: number) => W.loot.push({ x, y, z, tier });

  const shape = (k: Shape['k'], x: number, z: number, w: number, d: number, h: number, m: number, y = 0) => W.shapes.push({ k, x, z, w, d, h, m, s: Math.floor(R() * 997), y });
  const hid = (cx: number, cz: number, w: number, d: number, y0: number, y1: number) => W.solids.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, y0, y1, m: -1, s: 0 });
  /** Curved towers: smooth on screen, boxes for collision. */
  const curved = (k: 'round' | 'twist' | 'oct' | 'blade', cx: number, cz: number, w: number, h: number, m: number) => { shape(k, cx, cz, w, w, h, m); const f = k === 'twist' ? [0.8, 0.66, 0.5] : k === 'blade' ? [0.9, 0.74, 0.5] : [0.84, 0.84, 0.66]; hid(cx, cz, w * f[0], w * f[0], 0, h * 0.4); hid(cx, cz, w * f[1], w * f[1], h * 0.4, h * 0.75); hid(cx, cz, w * f[2], w * f[2], h * 0.75, h); W.roofs.push({ x: cx, y: h, z: cz, tier: 3 }); };
  /** Portal tower: two legs joined at the top, drivable underneath. */
  const gate = (cx: number, cz: number, w: number, d: number, h: number, m: number) => { cbox(cx - w * 0.36, cz, w * 0.28, d, 0, h * 0.8, m); cbox(cx + w * 0.36, cz, w * 0.28, d, 0, h * 0.8, m); cbox(cx, cz, w, d, h * 0.8, h, m); W.roofs.push({ x: cx, y: h, z: cz, tier: 3 }); };
  const tower = (cx: number, cz: number, w: number, d: number, h: number, m: number) => {
    if (h > 55) { cbox(cx, cz, w, d, 0, h * 0.5, m); cbox(cx, cz, w * 0.8, d * 0.8, h * 0.5, h * 0.84, m); cbox(cx, cz, w * 0.55, d * 0.55, h * 0.84, h, m); W.roofs.push({ x: cx + w * 0.33, y: h * 0.84, z: cz + d * 0.33, tier: 2 }); }
    else { cbox(cx, cz, w, d, 0, h, m); W.roofs.push({ x: cx, y: h, z: cz, tier: 1 }); }
  };
  /** Hollow building with two vehicle-sized doors; players and robots can fight inside. */
  const shed = (cx: number, cz: number, w: number, d: number, h: number, m: number, alongX: boolean, tier: number) => {
    const t = 1.6, dw = 9, dh = 12, X0 = cx - w / 2, X1 = cx + w / 2, Z0 = cz - d / 2, Z1 = cz + d / 2;
    box(X0, Z0, X1, Z1, h - 1.2, h, m);
    if (alongX) { box(X0, Z0, X1, Z0 + t, 0, h - 1.2, m); box(X0, Z1 - t, X1, Z1, 0, h - 1.2, m); for (const x of [X0, X1 - t]) { box(x, Z0 + t, x + t, cz - dw, 0, h - 1.2, m); box(x, cz + dw, x + t, Z1 - t, 0, h - 1.2, m); box(x, cz - dw, x + t, cz + dw, dh, h - 1.2, m); } }
    else { box(X0, Z0, X0 + t, Z1, 0, h - 1.2, m); box(X1 - t, Z0, X1, Z1, 0, h - 1.2, m); for (const z of [Z0, Z1 - t]) { box(X0 + t, z, cx - dw, z + t, 0, h - 1.2, m); box(cx + dw, z, X1 - t, z + t, 0, h - 1.2, m); box(cx - dw, z, cx + dw, z + t, dh, h - 1.2, m); } }
    const ix = w / 2 - 6, iz = d / 2 - 6;
    for (const [sx, sz] of [[1, 1], [-1, -1], [1, -1]]) { const px = cx + sx * ix, pz = cz + sz * iz; if (R.chance(0.7)) prop(R.chance(0.35) ? 0 : 1, px, pz, R() * 3, 0); }
    loot(cx - ix * 0.8, cz + iz * 0.8, 0, tier); W.nodes.push({ x: cx + ix * 0.5, y: 0, z: cz - iz * 0.5, tier: 1 });
  };
  const parking = (cx: number, cz: number) => {
    const w = 66, d = 50, lv = 11, X0 = cx - w / 2, X1 = cx + w / 2, Z0 = cz - d / 2, Z1 = cz + d / 2;
    for (let l = 1; l <= 3; l++) { // slab with an opening on alternating sides for the ramp
      const y = l * lv, side = l % 2 === 1;
      box(X0, Z0 + 14, X1, Z1 - 14, y - 1, y, MAT.concrete); box(X0, side ? Z1 - 14 : Z0, X1, side ? Z1 : Z0 + 14, y - 1, y, MAT.concrete);
      box(X0, side ? Z0 : Z1 - 14, X0 + 12, side ? Z0 + 14 : Z1, y - 1, y, MAT.concrete); box(X1 - 12, side ? Z0 : Z1 - 14, X1, side ? Z0 + 14 : Z1, y - 1, y, MAT.concrete);
      box(X0 + 12, side ? Z0 + 1 : Z1 - 13, X1 - 12, side ? Z0 + 13 : Z1 - 1, y - lv, y, MAT.deck, side ? 1 : 2);
      loot(X0 + 8, cz, y, 1);
    }
    for (const x of [X0 + 1, cx, X1 - 1]) for (const z of [Z0 + 15.5, Z1 - 15.5]) cbox(x, z, 1.8, 1.8, 0, lv * 3 - 1, MAT.concrete);
    W.roofs.push({ x: cx, y: lv * 3, z: cz, tier: 2 });
  };
  const containers = (cx: number, cz: number, nx: number, nz: number) => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (R.chance(0.25)) continue; const x = cx + (i - (nx - 1) / 2) * 17, z = cz + (j - (nz - 1) / 2) * 11, n = R.int(1, 3); for (let k = 0; k < n; k++) cbox(x, z, 13, 3.6, k * 3.8, k * 3.8 + 3.8, MAT.container); if (n === 1 && R.chance(0.3)) loot(x, z, 3.8, 1); }
  };

  let parks = 0;
  for (let bz = 0; bz < 9; bz++) for (let bx = 0; bx < 9; bx++) {
    const t = MAP[bz][bx], cx = roadLine(bx) + 55, cz = roadLine(bz) + 55;
    // the elevated highway and tunnel ramps use road lines, never lots
    if (t === 'D') {
      if (bx === 4 && bz === 4) { curved('twist', cx, cz, 62, 196, MAT.glass); }
      else if (R.chance(0.42)) { const v = R(), h = R.range(95, 165), w = R.range(48, 62); if (v < 0.24) curved('round', cx, cz, w, h, MAT.glass); else if (v < 0.42) curved('oct', cx, cz, w, h, MAT.office); else if (v < 0.62) curved('blade', cx, cz, w, h, MAT.glass); else if (v < 0.82) gate(cx, cz, 66, 34, h * 0.8, MAT.glass); else tower(cx, cz, w, w, h, MAT.office); }
      else for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { if (R.chance(0.12)) { prop(1, cx + i * 20, cz + j * 20); continue; } const w = R.range(24, 32), h = R.range(38, 120); if (R.chance(0.28)) curved(R.pick(['round', 'oct'] as const), cx + i * 20, cz + j * 20, w, h, R.pick([MAT.glass, MAT.office])); else tower(cx + i * 20, cz + j * 20, w, R.range(24, 32), h, R.pick([MAT.glass, MAT.office, MAT.glass])); }
    } else if (t === 'C') {
      if (parks < 3 && R.chance(0.28)) { parks++; parking(cx, cz); }
      else for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const h = R.range(14, 46); if (R.chance(0.16)) shed(cx + i * 20, cz + j * 20, 34, 34, 16, MAT.office, R.chance(0.5), 1); else tower(cx + i * 20, cz + j * 20, R.range(24, 34), R.range(24, 34), h, R.pick([MAT.office, MAT.plaster, MAT.glass])); }
      prop(5, cx + 41, cz + R.range(-20, 20), Math.PI / 2);
    } else if (t === 'R') {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (R.chance(0.22)) { for (let k = 0; k < 3; k++) prop(8, cx + i * 26 + R.range(-8, 8), cz + j * 26 + R.range(-8, 8), R() * 6); continue; } const h = R.chance(0.25) ? R.range(20, 34) : R.range(8, 14), w = R.range(14, 20), d = R.range(14, 20); cbox(cx + i * 26, cz + j * 26, w, d, 0, h, MAT.plaster); if (R.chance(0.4)) cbox(cx + i * 26 + 3, cz + j * 26, w * 0.45, d * 0.5, h, h + 4, MAT.plaster); if (R.chance(0.4)) W.roofs.push({ x: cx + i * 26 - 3, y: h, z: cz + j * 26, tier: 0 }); }
      loot(cx + 13, cz + 13, 0, 0);
    } else if (t === 'I') {
      const v = R();
      if (v < 0.45) { shed(cx - 18, cz, 40, 70, 18, MAT.metal, false, 1); for (let k = 0; k < 3; k++) { const z = cz - 24 + k * 24; cyl(cx + 24, z, 8.5, 0, 15, MAT.steel); W.solids.push({ x0: cx + 24 - 7.6, x1: cx + 24 + 7.6, z0: z - 7.6, z1: z + 7.6, y0: 0, y1: 15, m: -1, s: 0 }); } }
      else if (v < 0.75) { shed(cx, cz - 18, 72, 34, 20, MAT.metal, true, 2); for (let k = 0; k < 2; k++) { const x = cx - 16 + k * 32; cyl(x, cz + 22, 4.5, 0, 46, MAT.concrete, 0.7); W.solids.push({ x0: x - 4, x1: x + 4, z0: cz + 18, z1: cz + 26, y0: 0, y1: 46, m: -1, s: 0 }); } prop(6, cx, cz + 22); }
      else { containers(cx, cz, 4, 5); }
      prop(2, cx + 34, cz + 34); for (let k = 0; k < 4; k++) prop(0, cx + R.range(-36, 36), cz + 36.5, 0); W.nodes.push({ x: cx - 36, y: 0, z: cz + 36, tier: 1 });
    } else if (t === 'P') {
      if (R.chance(0.35)) shed(cx, cz, 70, 46, 18, MAT.metal, true, 1); else containers(cx, cz, 4, 6);
      W.nodes.push({ x: cx + 38, y: 0, z: cz, tier: 1 }); prop(1, cx + 39, cz + 20); prop(1, cx + 39, cz + 23.5);
    } else if (t === 'H') {
      cyl(cx, cz, 9, 0, 1.2, MAT.hub); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, x = cx + Math.cos(a) * 34, z = cz + Math.sin(a) * 34; cbox(x, z, 5, 5, 0, 22, MAT.hub); }
    }
    else if (t === 'G') { // park around a lake
      shape('lake', cx - 6, cz + 4, 44, 34, 0, 0); shape('gazebo', cx + 28, cz - 26, 9, 9, 8, 0); for (let k = 0; k < 34; k++) { const a = R() * 6.283, r = R.range(26, 40), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (Math.hypot(x - cx - 28, z - cz + 26) < 8) continue; prop(R.chance(0.72) ? 10 : 8, x, z, R() * 6); } for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; prop(11, cx - 6 + Math.cos(a) * 25, cz + 4 + Math.sin(a) * 21, -a + Math.PI / 2); prop(14, cx - 6 + Math.cos(a + 0.4) * 25, cz + 4 + Math.sin(a + 0.4) * 21); } loot(cx + 28, cz - 26, 0, 1); W.nodes.push({ x: cx - 36, y: 0, z: cz - 34, tier: 2 }); prop(18, cx + 38, cz + 10); prop(18, cx - 38, cz + 24);
    } else if (t === 'W') { // funfair with the great wheel
      shape('wheel', cx, cz + 8, 52, 6, 56, 0); for (const s of [-1, 1]) { hid(cx + s * 13, cz + 8, 3, 8, 0, 24); } shape('carousel', cx - 26, cz - 24, 18, 18, 9, 0); hid(cx - 26, cz - 24, 13, 13, 0, 1.4); for (let k = 0; k < 7; k++) prop(12, cx - 30 + k * 10, cz - 39, 0); for (let k = 0; k < 6; k++) prop(19, cx + 14 + (k % 3) * 8, cz - 28 + Math.floor(k / 3) * 9, Math.PI); for (let k = 0; k < 5; k++) prop(18, cx - 34 + k * 17, cz + 36, 0); for (let k = 0; k < 6; k++) prop(16, cx - 38 + k * 15, cz - 41, 0); loot(cx + 30, cz - 30, 0, 2); W.nodes.push({ x: cx + 36, y: 0, z: cz + 30, tier: 2 });
    } else if (t === 'S') { // stadium: three tiers of stands around the pitch, four gates
      for (let k = 0; k < 3; k++) { const o = 27 + k * 4.6, y = 3.6 * (k + 1); for (const s of [-1, 1]) for (const q of [-1, 1]) { cbox(cx + q * 18.5, cz + s * (o + 2.3), 25, 4.6, 0, y, MAT.concrete); cbox(cx + s * (o + 2.3), cz + q * 17, 4.6, 20, 0, y, MAT.concrete); } } for (const i of [-1, 1]) for (const j of [-1, 1]) { shape('mast', cx + i * 38.5, cz + j * 38.5, 2, 2, 40, 0); hid(cx + i * 38.5, cz + j * 38.5, 2, 2, 0, 38); prop(16, cx + i * 7, cz + j * 41.5); } loot(cx, cz, 0, 3); loot(cx + 18, cz + 33, 7.2, 2); loot(cx - 18, cz - 33, 7.2, 2);
    }
    // street-level loot so nobody lands empty-handed
    if (!'HGWS'.includes(t)) { loot(cx + 41.5, cz + 30, 0, t === 'D' ? 1 : 0); if (R.chance(0.5)) loot(cx - 30, cz - 41.5, 0, 0); }
    // street furniture
    if (t !== 'H') for (const [sx, sz] of [[-1, -0.5], [1, 0.5], [-0.5, 1], [0.5, -1]]) prop(3, cx + sx * 41, cz + sz * 41, Math.atan2(sx, sz));
    if ('DCRHGWS'.includes(t)) for (let k = 0; k < 6; k++) { const e = -30 + k * 12 + R.range(-2, 2); if (R.chance(t === 'D' ? 0.55 : 0.4)) prop(R.chance(0.6) ? 10 : 8, cx + e, cz + (k % 2 ? 40 : -40), R() * 6); if (R.chance(0.3)) prop(10, cx + (k % 2 ? 40 : -40), cz + e, R() * 6); }
    if ('DC'.includes(t)) { prop(13, cx - 41.5, cz - 41.5, 0); prop(13, cx + 41.5, cz + 41.5, Math.PI); if (R.chance(0.6)) prop(11, cx + R.range(-20, 20), cz + 39, 0); if (R.chance(0.5)) prop(14, cx - 39, cz + R.range(-20, 20)); if (R.chance(0.35)) prop(12, cx + 39, cz + R.range(-24, 24), -Math.PI / 2); if (R.chance(0.6)) prop(17, cx + 42, cz - 20); } if (t === 'R' && R.chance(0.5)) prop(17, cx - 42, cz + 14);
    if ('DCR'.includes(t)) { if (R.chance(0.6)) prop(7, cx + R.range(-34, 34), cz + 42.3 * (R.chance(0.5) ? 1 : -1), Math.PI / 2); if (R.chance(0.5)) prop(8, cx + 40, cz + R.range(-10, 10)); if (R.chance(0.4)) prop(4, cx + R.range(-20, 20), cz - 40, 0); }
  }
  // elevated highway along z = -165
  const hz = -165, hy = 14;
  box(-640, hz - 10, 400, hz + 10, hy - 1.6, hy, MAT.deck); box(-745, hz - 10, -640, hz + 10, terrainY(-745, hz), hy, MAT.deck, 1); box(400, hz - 10, 505, hz + 10, 0, hy, MAT.deck, 2);
  box(-640, hz - 10.6, 400, hz - 10, hy, hy + 1.2, MAT.concrete); box(-640, hz + 10, 400, hz + 10.6, hy, hy + 1.2, MAT.concrete);
  for (let x = -605; x < 400; x += 55) { if (Math.abs(((x + CITY + 5500) % SPACING) - 0) < 14 || SPACING - ((x + CITY + 5500) % SPACING) < 14) continue; cbox(x, hz, 3, 7, 0, hy - 1.6, MAT.concrete); }
  // monorail loop on slim pylons above the avenues
  const ry = 24; for (const z of [-275, 275]) box(-276.2, z - 1.2, 276.2, z + 1.2, ry, ry + 1.4, MAT.concrete); for (const x of [-275, 275]) box(x - 1.2, -273.8, x + 1.2, 273.8, ry, ry + 1.4, MAT.concrete);
  for (let v = -247.5; v <= 247.5; v += 55) for (const s of [-275, 275]) { cbox(v, s, 1.5, 1.5, 0, ry, MAT.concrete); if (Math.abs(v - 165) > 20 && Math.abs(v + 165) > 16) cbox(s, v, 1.5, 1.5, 0, ry, MAT.concrete); }
  for (const [x, z, ax] of [[0, 275, 0], [0, -275, 0], [275, 55, 1], [-275, -55, 1]] as [number, number, number][]) { for (const s of [-1, 1]) { const px = ax ? x + s * 4.2 : x, pz = ax ? z : z + s * 4.2; cbox(px, pz, ax ? 5 : 34, ax ? 34 : 5, ry - 0.6, ry + 0.4, MAT.deck); } shape('station', x, z, ax ? 14 : 34, ax ? 34 : 14, 7, ax, ry + 0.4); loot(ax ? x + 4.2 : x, ax ? z : z + 4.2, ry + 0.4, 2); }
  // refinery flares, lighthouse on the island, solar field by the airfield
  shape('refinery', -440, -470, 30, 12, 34, 0); hid(-440, -470, 30, 6, 0, 12); shape('light', 905, 240, 9, 9, 34, 0, terrainY(905, 240)); hid(905, 240, 7, 7, terrainY(905, 240) - 3, terrainY(905, 240) + 32);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) prop(15, -280 + i * 11, 600 + 100 + j * 12, 0.0);
  // tunnel roof and lights supports
  box(-182, 157, 182, 173, -1, 0, MAT.deck);
  // sea bridge to the island
  box(560, 265, 800, 285, -1, 0.35, MAT.deck); box(800, 265, 822, 285, -0.5, 2.6, MAT.deck, 1);
  for (const x of [600, 760]) for (const z of [263, 287]) { cbox(x, z, 3, 3, -20, 40, MAT.steel); } for (const x of [600, 760]) box(x - 1.5, 264, x + 1.5, 286, 34, 37, MAT.steel);
  // airfield
  for (let i = 0; i < 3; i++) shed(-190 + i * 80, 745, 62, 52, 24, MAT.hangar, false, 2);
  tower(130, 745, 14, 14, 42, MAT.office); cbox(130, 745, 20, 20, 42, 47, MAT.glass); W.roofs.push({ x: 130, y: 47, z: 745, tier: 3 }); for (let i = 0; i < 6; i++) prop(R.pick([0, 2, 6, 1]), 180 + i * 12, 760, 0);
  // military base
  for (const s of [-1, 1]) { box(-850, s * 118 - 1, -742, s * 118 + 1, 0, 9, MAT.military); box(-718, s * 118 - 1, -610, s * 118 + 1, 0, 9, MAT.military); box(-731 + s * 119 - 1, -118, -731 + s * 119 + 1, -14, 0, 9, MAT.military); box(-731 + s * 119 - 1, 14, -731 + s * 119 + 1, 118, 0, 9, MAT.military); for (const q of [-1, 1]) { cbox(-731 + s * 112, q * 111, 9, 9, 0, 19, MAT.military); W.roofs.push({ x: -731 + s * 112, y: 19, z: q * 111, tier: 1 }); } }
  shed(-770, -60, 60, 50, 20, MAT.military, true, 3); shed(-690, 60, 60, 50, 20, MAT.military, true, 2); cbox(-770, 62, 34, 26, 0, 14, MAT.military); W.roofs.push({ x: -770, y: 14, z: 62, tier: 3 });
  for (let i = 0; i < 9; i++) prop(R.pick([4, 4, 9, 0, 6]), -790 + R.range(0, 130), R.range(-100, 100), R.chance(0.5) ? Math.PI / 2 : 0);
  // secret laboratory (below ground)
  box(-830, 575, -750, 625, -1.2, 0, MAT.sand); for (const x of [-810, -780]) for (const z of [588, 612]) cbox(x, z, 3, 3, -14, -1.2, MAT.steel); cbox(-790, 600, 7, 7, -14, -8, MAT.hub);
  loot(-822, 582, -14, 3); loot(-822, 618, -14, 3); loot(-775, 618, -14, 3); W.nodes.push({ x: -800, y: -14, z: 582, tier: 3 }, { x: -770, y: -14, z: 582, tier: 3 });
  cbox(-790, 560, 24, 14, 0, 10, MAT.sand);
  // island relay
  { const y = terrainY(860, 275); cbox(880, 285, 16, 16, y - 4, y + 34, MAT.steel); cbox(880, 285, 26, 26, y + 34, y + 37, MAT.steel); cbox(845, 255, 26, 18, y - 4, y + 9, MAT.concrete); loot(860, 296, y, 3); loot(880, 285, y + 37, 3); W.nodes.push({ x: 835, y, z: 290, tier: 3 }); }
  // abandoned outpost
  shed(130, -745, 56, 46, 17, MAT.sand, true, 3); for (let i = 0; i < 7; i++) { const x = 70 + R.range(0, 120), z = -700 + R.range(-6, 16); prop(9, x, z, R.chance(0.5) ? Math.PI / 2 : 0); } cbox(80, -770, 16, 16, 0, 12, MAT.sand); cbox(185, -775, 10, 24, 0, 7, MAT.sand);
  // observatory
  { const y = terrainY(-640, -690); cyl(-640, -690, 13, y - 3, y + 9, MAT.concrete); W.solids.push({ x0: -651, x1: -629, z0: -701, z1: -679, y0: y - 3, y1: y + 9, m: -1, s: 0 }); loot(-640, -690, y + 9, 3); }
  // sunken freighter
  box(655, -200, 725, -182, terrainY(690, -190) - 2, terrainY(690, -190) + 11, MAT.steel); cbox(712, -191, 14, 14, terrainY(690, -190) + 11, terrainY(690, -190) + 23, MAT.steel);
  // port cranes
  for (const z of [-330, -110, 60, 385]) { for (const x of [545, 565]) for (const dz of [-8, 8]) cbox(x, z + dz, 2.2, 2.2, -10, 36, MAT.steel); box(520, z - 5, 610, z + 5, 36, 39, MAT.steel); W.roofs.push({ x: 540, y: 39, z, tier: 2 }); }
  // desert rocks, palms, scrap
  for (let i = 0; i < 170; i++) { const a = R() * 6.283, d = R.range(600, 940), x = clamp(Math.cos(a) * d * 1.2, -950, 950), z = clamp(Math.sin(a) * d * 1.2, -950, 950); if ((x > 540 && Math.abs(z) < 780) || Math.max(Math.abs(x), Math.abs(z)) < 575 || PADS.some(p => x > p[0] - 12 && x < p[2] + 12 && z > p[1] - 12 && z < p[3] + 12)) continue; const y = terrainY(x, z); if (R.chance(0.45)) { const s = R.range(3, 11); cbox(x, z, s * 1.5, s * 1.2, y - 4, y + s, MAT.sand); } else if (R.chance(0.4)) prop(8, x, z, R() * 6); else W.nodes.push({ x, y, z, tier: R.chance(0.2) ? 2 : 0 }); }
  for (const r of W.roofs) if (hash2(r.x | 0, r.z | 0, 3) < 0.6) loot(r.x, r.z, r.y, r.tier);
  for (let i = 0; i < 26; i++) { const bx = R.int(0, 8), bz = R.int(0, 8); if (MAP[bz][bx] === 'H') continue; W.nodes.push({ x: roadLine(bx) + 16, y: 0, z: roadLine(bz) + R.range(20, 90), tier: 0 }); }
  W.camps.push({ x: -400, z: -430, tier: 1, n: 3 }, { x: 440, z: 420, tier: 1, n: 3 }, { x: -640, z: 330, tier: 1, n: 3 }, { x: 330, z: -640, tier: 2, n: 4 }, { x: 130, z: -700, tier: 2, n: 4 }, { x: -730, z: 0, tier: 3, n: 5 }, { x: -640, z: 600, tier: 3, n: 4 }, { x: 250, z: 640, tier: 2, n: 4 }, { x: 840, z: 285, tier: 3, n: 3 });

  // spatial hash
  W.solids.forEach((b, i) => { for (let cx = Math.floor(b.x0 / CELL); cx <= Math.floor(b.x1 / CELL); cx++) for (let cz = Math.floor(b.z0 / CELL); cz <= Math.floor(b.z1 / CELL); cz++) { const k = cellKey(cx, cz); let a = W.grid.get(k); if (!a) W.grid.set(k, a = []); a.push(i); } });
  // drop props that ended up inside buildings
  W.props = W.props.filter(p => !W.solids.some(b => p.x > b.x0 - 0.5 && p.x < b.x1 + 0.5 && p.z > b.z0 - 0.5 && p.z < b.z1 + 0.5 && b.y1 > p.y + 1 && b.y0 < p.y + 2));
  W.props.forEach((p, i) => { const k = cellKey(Math.floor(p.x / CELL), Math.floor(p.z / CELL)); let a = W.propGrid.get(k); if (!a) W.propGrid.set(k, a = []); a.push(i); });
  return W;
}
