/** Wire format. Control traffic is JSON; inputs and world snapshots are packed binary. */
import { newBody, type Body, type Input } from './move.ts';
import { TAU } from './math.ts';
export const PROTO = 2, SNAP_EVERY = 2;
export const FL = { ground: 1, jet: 2, boost: 4, block: 8, cloak: 16, dead: 32, down: 64, aim: 128, stag: 256, reveal: 512, climb: 1024, buff: 2048, safe: 4096, repair: 8192, wet: 16384, invuln: 32768, burn: 65536, chill: 131072, shock: 262144, dome: 524288, off: 1048576 } as const;
export interface EntSnap { id: number; x: number; y: number; z: number; yaw: number; aim: number; pitch: number; tf: number; veh: number; fl: number; hp: number[]; shield: number; an: number; ap: number }
export interface WState { ammo: number; heat: number; rel: number }
export interface SelfSnap { body: Body; ack: number; w: WState[]; cd: number; act: number; stag: number; sup: number }
export interface Snap { t: number; self: SelfSnap | null; ents: EntSnap[] }
const BK: (keyof Body)[] = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'yaw', 'tf', 'veh', 'energy', 'ground', 'dodge', 'dodgeCd', 'air', 'slow', 'jets', 'root', 'free', 'enk', 'mh'];
const u16a = (a: number) => Math.round((((a % TAU) + TAU) % TAU) / TAU * 65535) & 65535, a16 = (v: number) => { const a = v / 65535 * TAU; return a > Math.PI ? a - TAU : a; };
const u8 = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
const i16 = (v: number) => Math.max(-32767, Math.min(32767, Math.round(v)));
const EB = 28;

export function encodeSnap(t: number, self: SelfSnap | null, ents: EntSnap[]): ArrayBuffer {
  const buf = new ArrayBuffer(10 + (self ? 4 + BK.length * 4 + 4 * 4 + 4 : 0) + 1 + ents.length * EB), d = new DataView(buf); let o = 0;
  d.setUint8(o, 1); o++; d.setFloat64(o, t); o += 8; d.setUint8(o, self ? 1 : 0); o++;
  if (self) {
    d.setUint32(o, self.ack); o += 4; for (const k of BK) { d.setFloat32(o, self.body[k]); o += 4; }
    for (let i = 0; i < 4; i++) { const w = self.w[i]; d.setUint16(o, w.ammo); d.setUint8(o + 2, u8(w.heat)); d.setUint8(o + 3, u8(w.rel)); o += 4; }
    d.setUint8(o, u8(self.cd)); d.setUint8(o + 1, u8(self.act)); d.setUint8(o + 2, u8(self.stag)); d.setUint8(o + 3, Math.floor(Math.min(1, self.sup) * 255)); o += 4;
  }
  d.setUint8(o, ents.length); o++;
  for (const e of ents) {
    d.setUint16(o, e.id); d.setInt16(o + 2, i16(e.x * 32)); d.setInt16(o + 4, i16(e.y * 64)); d.setInt16(o + 6, i16(e.z * 32)); d.setUint16(o + 8, u16a(e.yaw)); d.setUint16(o + 10, u16a(e.aim)); d.setInt8(o + 12, Math.round(e.pitch * 80));
    d.setUint8(o + 13, Math.round(e.tf * 127) | (e.veh ? 128 : 0)); d.setUint32(o + 14, e.fl); for (let i = 0; i < 7; i++) d.setUint8(o + 18 + i, e.hp[i] <= 0 ? 0 : Math.max(1, u8(e.hp[i]))); d.setUint8(o + 25, u8(e.shield)); d.setUint8(o + 26, e.an); d.setUint8(o + 27, u8(e.ap)); o += EB;
  }
  return buf;
}
export function decodeSnap(buf: ArrayBuffer): Snap {
  const d = new DataView(buf); let o = 1; const t = d.getFloat64(o); o += 8; const has = d.getUint8(o); o++; let self: SelfSnap | null = null;
  if (has) {
    const body: any = newBody(); const ack = d.getUint32(o); o += 4; for (const k of BK) { body[k] = d.getFloat32(o); o += 4; }
    const w: WState[] = []; for (let i = 0; i < 4; i++) { w.push({ ammo: d.getUint16(o), heat: d.getUint8(o + 2) / 255, rel: d.getUint8(o + 3) / 255 }); o += 4; }
    self = { body, ack, w, cd: d.getUint8(o) / 255, act: d.getUint8(o + 1) / 255, stag: d.getUint8(o + 2) / 255, sup: d.getUint8(o + 3) / 255 }; o += 4;
  }
  const n = d.getUint8(o); o++; const ents: EntSnap[] = [];
  for (let k = 0; k < n; k++) {
    const hp: number[] = []; for (let i = 0; i < 7; i++) hp.push(d.getUint8(o + 18 + i) / 255); const tf = d.getUint8(o + 13);
    ents.push({ id: d.getUint16(o), x: d.getInt16(o + 2) / 32, y: d.getInt16(o + 4) / 64, z: d.getInt16(o + 6) / 32, yaw: a16(d.getUint16(o + 8)), aim: a16(d.getUint16(o + 10)), pitch: d.getInt8(o + 12) / 80, tf: (tf & 127) / 127, veh: tf >> 7, fl: d.getUint32(o + 14), hp, shield: d.getUint8(o + 25) / 255, an: d.getUint8(o + 26), ap: d.getUint8(o + 27) / 255 }); o += EB;
  }
  return { t, self, ents };
}
export function encodeInputs(list: Input[]): ArrayBuffer {
  const b = new ArrayBuffer(2 + list.length * 24), d = new DataView(b); d.setUint8(0, 2); d.setUint8(1, list.length); let o = 2;
  for (const i of list) { d.setUint32(o, i.seq); d.setUint32(o + 4, i.b); d.setFloat32(o + 8, i.yaw); d.setFloat32(o + 12, i.pitch); d.setFloat64(o + 16, i.rt); o += 24; } return b;
}
export function decodeInputs(b: ArrayBuffer): Input[] {
  const d = new DataView(b); if (b.byteLength < 2 || d.getUint8(0) !== 2) return []; const n = Math.min(12, d.getUint8(1)); if (b.byteLength < 2 + n * 24) return []; const r: Input[] = []; let o = 2;
  for (let k = 0; k < n; k++) { const i = { seq: d.getUint32(o), b: d.getUint32(o + 4), yaw: d.getFloat32(o + 8), pitch: d.getFloat32(o + 12), rt: d.getFloat64(o + 16) }; o += 24; if (Number.isFinite(i.yaw) && Number.isFinite(i.pitch) && Number.isFinite(i.rt)) { i.pitch = Math.max(-1.45, Math.min(1.45, i.pitch)); i.yaw %= TAU; r.push(i); } } return r;
}
