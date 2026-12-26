/** Procedural hard-surface modelling: bevelled boxes, extruded profiles, lathes and rods, merged into one rigid-skinned mesh. */
import * as THREE from 'three';
export const CH = { paint: 0, trim: 1, dark: 2, steel: 3, glow: 4, rubber: 5, glass: 6, copper: 7 };
type V = [number, number, number];
const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q = new THREE.Quaternion(), eu = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
export class Kit {
  p: number[] = []; n: number[] = []; a: number[] = []; b: number[] = []; bone = 0; zone = 1; ch = 0; det = 0; M = new THREE.Matrix4(); private st: THREE.Matrix4[] = [];
  constructor(public lod = 0) {}
  on(bone: number, zone: number) { this.bone = bone; this.zone = zone; this.M.identity(); this.st.length = 0; return this; }
  c(ch: number) { this.ch = ch; return this; }
  push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.st.push(this.M.clone()); this.M.multiply(m4.compose(v3.set(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), one.set(s, s, s))); return this; }
  pop() { this.M.copy(this.st.pop()!); return this; }
  private tri(a: V, b: V, c: V, edge: number, na?: V, nb?: V, nc?: V) {
    const A = v3.set(...a).applyMatrix4(this.M).toArray(), B = v3.set(...b).applyMatrix4(this.M).toArray(), C = v3.set(...c).applyMatrix4(this.M).toArray(); const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return; nx /= l; ny /= l; nz /= l; const flip = this.M.determinant() < 0;
    const N = (s?: V) => { if (!s) return flip ? [-nx, -ny, -nz] : [nx, ny, nz]; v3.set(...s).transformDirection(this.M); return [v3.x, v3.y, v3.z]; }; const P = flip ? [[A, na], [C, nc], [B, nb]] : [[A, na], [B, nb], [C, nc]];
    for (const [pt, s] of P as [number[], V | undefined][]) { this.p.push(pt[0], pt[1], pt[2]); const k = N(s); this.n.push(k[0], k[1], k[2]); this.a.push(this.ch, edge, this.zone, this.det); this.b.push(this.bone); }
  }
  private quad(a: V, b: V, c: V, d: V, e: number) { this.tri(a, b, c, e); this.tri(a, c, d, e); }
  /** Chamfered box centred at x,y,z. tx/tz shrink the top face; sx/sz shear it. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, o: { b?: number; tx?: number; tz?: number; sz?: number; sx?: number; r?: V } = {}) {
    if (o.r) this.push(x, y, z, ...o.r), x = y = z = 0; const hx = w / 2, hy = h / 2, hz = d / 2, b = Math.min(o.b ?? 0.06, hx * 0.45, hy * 0.45, hz * 0.45), tx = o.tx ?? 1, tz = o.tz ?? 1;
    const P = (sx: number, sy: number, sz: number, ax: number): V => { let px = sx * (hx - (ax === 0 ? 0 : b)), py = sy * (hy - (ax === 1 ? 0 : b)), pz = sz * (hz - (ax === 2 ? 0 : b)); const t = (py / hy + 1) / 2; px = px * (1 + (tx - 1) * t) + (o.sx ?? 0) * t; pz = pz * (1 + (tz - 1) * t) + (o.sz ?? 0) * t; return [x + px, y + py, z + pz]; };
    for (const s of [1, -1]) { const f = (a: V, B: V, c: V, e: V) => (s > 0 ? this.quad(a, B, c, e, 0) : this.quad(e, c, B, a, 0)); f(P(s, -1, -1, 0), P(s, 1, -1, 0), P(s, 1, 1, 0), P(s, -1, 1, 0)); f(P(-1, s, -1, 1), P(-1, s, 1, 1), P(1, s, 1, 1), P(1, s, -1, 1)); f(P(-1, -1, s, 2), P(1, -1, s, 2), P(1, 1, s, 2), P(-1, 1, s, 2)); }
    if (this.lod < 2) { for (const s of [1, -1]) for (const t of [1, -1]) { const g = (a: V, B: V, c: V, e: V, k: number) => (k > 0 ? this.quad(a, B, c, e, 1) : this.quad(e, c, B, a, 1)); g(P(s, t, -1, 0), P(s, t, -1, 1), P(s, t, 1, 1), P(s, t, 1, 0), s * t); g(P(-1, s, t, 1), P(-1, s, t, 2), P(1, s, t, 2), P(1, s, t, 1), s * t); g(P(t, -1, s, 2), P(t, -1, s, 0), P(t, 1, s, 0), P(t, 1, s, 2), s * t); }
      for (const a of [1, -1]) for (const c of [1, -1]) for (const e of [1, -1]) { const A = P(a, c, e, 0), B = P(a, c, e, 1), C = P(a, c, e, 2); a * c * e > 0 ? this.tri(A, B, C, 1) : this.tri(C, B, A, 1); } }
    if (o.r) this.pop(); return this;
  }
  /** Side profile (list of [z,y]) extruded along X with bevelled caps. */
  prism(pts: [number, number][], x: number, w: number, o: { b?: number; r?: V; at?: V } = {}) {
    if (o.at || o.r) this.push(...(o.at ?? [0, 0, 0]), ...(o.r ?? [0, 0, 0])); const n = pts.length, area = pts.reduce((s, p, i) => { const k = pts[(i + 1) % n]; return s + p[0] * k[1] - k[0] * p[1]; }, 0); const P = area > 0 ? pts : pts.slice().reverse(); const b = this.lod > 1 ? 0 : o.b ?? 0.05; const ins: [number, number][] = P.map((p, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n]; let ax = p[0] - a[0], ay = p[1] - a[1], cx = c[0] - p[0], cy = c[1] - p[1]; const la = Math.hypot(ax, ay) || 1, lc = Math.hypot(cx, cy) || 1; ax /= la; ay /= la; cx /= lc; cy /= lc; let mx = -ay - cy, my = ax + cx; const lm = Math.hypot(mx, my) || 1; mx /= lm; my /= lm; const k = b / Math.max(0.45, mx * -ay + my * ax); return [p[0] + mx * k, p[1] + my * k]; });
    const tr = THREE.ShapeUtils.triangulateShape(ins.map(p => new THREE.Vector2(p[0], p[1])), []); const hw = w / 2;
    for (const s of [1, -1]) for (const t of tr) { const v = t.map(i => [x + s * hw, ins[i][1], ins[i][0]] as V); s > 0 ? this.tri(v[2], v[1], v[0], 0) : this.tri(v[0], v[1], v[2], 0); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = P[i], c = P[j], e = ins[i], f = ins[j]; this.quad([x + hw - b, a[1], a[0]], [x + hw - b, c[1], c[0]], [x - hw + b, c[1], c[0]], [x - hw + b, a[1], a[0]], 0); if (b) { this.quad([x + hw, e[1], e[0]], [x + hw, f[1], f[0]], [x + hw - b, c[1], c[0]], [x + hw - b, a[1], a[0]], 1); this.quad([x - hw + b, a[1], a[0]], [x - hw + b, c[1], c[0]], [x - hw, f[1], f[0]], [x - hw, e[1], e[0]], 1); } }
    if (o.at || o.r) this.pop(); return this;
  }
  /** Revolve [radius, offset] pairs around an axis. */
  lathe(x: number, y: number, z: number, prof: [number, number][], axis: 'x' | 'y' | 'z' = 'y', seg = 14, r: V = [0, 0, 0], arc = Math.PI * 2) {
    seg = this.lod > 1 ? 6 : this.lod ? Math.max(6, seg >> 1) : seg; this.push(x, y, z, ...r); if (axis === 'x') this.push(0, 0, 0, 0, 0, -Math.PI / 2); else if (axis === 'z') this.push(0, 0, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], dr = r1 - r0, dy = y1 - y0, l = Math.hypot(dr, dy) || 1, ny = -dr / l, nr = dy / l, e = l < 0.09 ? 1 : 0; for (let k = 0; k < seg; k++) { const a = k / seg * arc, b = (k + 1) / seg * arc, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); const A: V = [r0 * ca, y0, -r0 * sa], B: V = [r0 * cb, y0, -r0 * sb], C: V = [r1 * cb, y1, -r1 * sb], D: V = [r1 * ca, y1, -r1 * sa], na: V = [nr * ca, ny, -nr * sa], nb: V = [nr * cb, ny, -nr * sb]; if (r0 > 1e-6) this.tri(A, B, C, e, na, nb, nb); if (r1 > 1e-6) this.tri(A, C, D, e, na, nb, na); } }
    if (axis !== 'y') this.pop(); this.pop(); return this;
  }
  cyl(x: number, y: number, z: number, r: number, h: number, axis: 'x' | 'y' | 'z' = 'y', seg = 12, r2 = r) { const b = Math.min(0.04, r * 0.2, h * 0.2); return this.lathe(x, y, z, [[0, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [r2, h / 2 - b], [r2 - b, h / 2], [0, h / 2]], axis, seg); }
  rod(a: V, b: V, r: number, seg = 6) { if (this.lod > 1) return this; const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); const Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.st.push(this.M.clone()); this.M.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...a), Q, new THREE.Vector3(1, 1, 1))); this.lathe(0, 0, 0, [[0, 0], [r, 0], [r, l], [0, l]], 'y', seg); this.pop(); return this; }
  /** Hydraulic piston: sleeve + polished shaft. */
  piston(a: V, b: V, r: number) { if (this.lod) return this; const k = this.ch, m: V = [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55, a[2] + (b[2] - a[2]) * 0.55]; this.c(CH.dark).rod(a, m, r); this.c(CH.steel).rod(m, b, r * 0.55); return this.c(k); }
  bolts(pts: V[], r: number, axis: 'x' | 'y' | 'z') { if (this.lod) return this; const k = this.ch; this.c(CH.steel); for (const p of pts) this.cyl(...p, r, r * 1.2, axis, 6); return this.c(k); }
  /** Row of cooling louvres. */
  vents(x: number, y: number, z: number, w: number, h: number, n: number, axis: 'z' | 'x' = 'z', tilt = 0.5) { const k = this.ch; this.c(CH.dark); if (this.lod) { axis === 'z' ? this.box(x, y, z, w, h, 0.08) : this.box(x, y, z, 0.08, h, w); return this.c(k); } for (let i = 0; i < n; i++) { const yy = y - h / 2 + (i + 0.5) * h / n; axis === 'z' ? this.box(x, yy, z, w, h / n * 0.6, 0.14, { b: 0.015, r: [tilt, 0, 0] }) : this.box(x, yy, z, 0.14, h / n * 0.6, w, { b: 0.015, r: [0, 0, tilt] }); } return this.c(k); }
  /** Surface over cross-sections [z, y, halfWidth]; used for hoods, roofs, fuselages. Bands take their channel from ch[]. */
  deck(s0: [number, number, number][], thick: number, crown: number, ch?: number[], half = 0) {
    const s = s0; const cx = (w: number) => half * w;
    const k = this.ch; for (let i = 0; i < s.length - 1; i++) { if (ch) this.ch = ch[i]; const [z0, y0, w0] = s[i], [z1, y1, w1] = s[i + 1]; const a0 = cx(w0), a1 = cx(w1); const A: V[] = [[a0 - w0, y0, z0], [a0 - w0 * 0.55, y0 + crown, z0], [a0 + w0 * 0.55, y0 + crown, z0], [a0 + w0, y0, z0]], B: V[] = [[a1 - w1, y1, z1], [a1 - w1 * 0.55, y1 + crown, z1], [a1 + w1 * 0.55, y1 + crown, z1], [a1 + w1, y1, z1]]; for (let j = 0; j < 3; j++) { this.quad(A[j], A[j + 1], B[j + 1], B[j], 0); this.quad([B[j][0], B[j][1] - thick, z1], [B[j + 1][0], B[j + 1][1] - thick, z1], [A[j + 1][0], A[j + 1][1] - thick, z0], [A[j][0], A[j][1] - thick, z0], 0); } for (const j of [0, 3]) { const a = A[j], b = B[j], c: V = [b[0], b[1] - thick, z1], d: V = [a[0], a[1] - thick, z0]; j ? this.quad(a, d, c, b, 1) : this.quad(a, b, c, d, 1); } }
    for (const [e, sg] of [[s[0], 1], [s[s.length - 1], -1]] as [[number, number, number], number][]) { const [z, y, w] = e; if (ch) this.ch = ch[sg > 0 ? 0 : ch.length - 1]; const c0 = cx(w), T: V[] = [[c0 - w, y, z], [c0 - w * 0.55, y + crown, z], [c0 + w * 0.55, y + crown, z], [c0 + w, y, z]]; const up = s[0][0] > s[s.length - 1][0] ? sg : -sg; for (let j = 0; j < 3; j++) { const a = T[j], b = T[j + 1], c: V = [b[0], b[1] - thick, z], d: V = [a[0], a[1] - thick, z]; up > 0 ? this.quad(d, c, b, a, 1) : this.quad(a, b, c, d, 1); } } this.ch = k; return this;
  }
  /** Tyre + rim, axle along X. */
  wheel(x: number, y: number, z: number, r: number, w: number, off = false) {
    const h = w / 2; this.c(CH.rubber).lathe(x, y, z, [[r * 0.62, -h], [r * 0.93, -h], [r, -h * 0.7], [r, h * 0.7], [r * 0.93, h], [r * 0.62, h]], 'x', 20); if (off && !this.lod) for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; this.box(x, y + Math.cos(a) * r, z + Math.sin(a) * r, w * 0.9, 0.1, 0.16, { b: 0.02, r: [a, 0, 0] }); }
    this.c(CH.steel).lathe(x, y, z, [[r * 0.62, -h * 0.9], [r * 0.55, -h * 0.4], [r * 0.55, h * 0.4], [r * 0.62, h * 0.9]], 'x', 20); this.c(CH.dark).cyl(x, y, z, r * 0.56, w * 0.5, 'x', 16); this.c(CH.steel); if (!this.lod) for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; for (const s of [1, -1]) this.box(x + s * h * 0.55, y + Math.cos(a) * r * 0.32, z + Math.sin(a) * r * 0.32, 0.08, r * 0.55, r * 0.16, { b: 0.02, r: [a, 0, 0] }); } this.cyl(x, y, z, r * 0.16, w * 0.95, 'x', 8); return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.b.length; g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(this.a, 4));
    const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = this.b[i]; sw[i * 4] = 255; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); return g;
  }
  /** Bounding box of triangles added since index i0 (vertex count). */
  bounds(i0: number) { const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = i0 * 3; i < this.p.length; i++) { const k = i % 3; mn[k] = Math.min(mn[k], this.p[i]); mx[k] = Math.max(mx[k], this.p[i]); } return { mn, mx }; }
  get count() { return this.b.length; }
}
