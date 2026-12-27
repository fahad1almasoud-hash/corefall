import { RIG, rigOf, type Rig } from '../shared/aim.ts'; import { computeStats, type Look, type RStats } from '../shared/build.ts';
import { newBody, type Body, type Input } from '../shared/move.ts';
import type { Brain } from './ai.ts';
import type { Session } from './hub.ts';
export interface Conn { send(d: string | ArrayBuffer): void; close(): void }
export interface WRun { ammo: number; heat: number; hot: boolean; rel: number; next: number; n?: number; tg?: number; tt?: number; ramp?: number }
export interface MatchStats { dmg: number; taken: number; shots: number; hits: number; kills: number; deaths: number; parts: number; time: number; byW: Record<string, number>; xp: number; cr: number; al: number; place: number }
export const newMS = (): MatchStats => ({ dmg: 0, taken: 0, shots: 0, hits: 0, kills: 0, deaths: 0, parts: 0, time: 0, byW: {}, xp: 0, cr: 0, al: 0, place: 0 });
const HIST = 24;
export class Unit {
  id: number; kind: 'player' | 'npc' | 'turret' | 'dummy' | 'ally'; name: string; look: Look; s: RStats; b: Body = newBody(); team = 0; scale = 1; rig: Rig = RIG;
  ses: Session | null = null; brain: Brain | null = null; def = ''; owner = 0;
  hp: number[]; max: number[]; shield: number; hurtAt = -99; dmgMul = 1; takeMul = 1;
  w: WRun[]; clock = 0; aimYaw = 0; pitch = 0; btn = 0; prev = 0;
  queue: Input[] = []; ack = 0; budget = 6; starve = 0;
  mel: { k: number; t: number; dur: number; at: number; done: boolean; w: number } | null = null; combo = 0; comboT = 0; blockT = -9; blocking = false; stag = 0; stagT = 0;
  sup = 0.5; supAt = -99; stone = 0; frz?: number; emoT = 0; cd = 0; act = 0; morphCd = 0; dead = false; downed = false; bleed = 0; revive = 0; respawn = 0; invuln = 0; safe = false; reveal = 0; cloak = false; repairing = false; jet = false; climb = false;
  hist = new Float64Array(HIST * 6); hi = 0; st = newMS(); lastBy = new Map<number, number>(); spec = 0; burn = 0; burnBy = 0; chill = 0; shock = 0; off = 0; dome = 0; slot = 0; km = 0; peace = false; swapT = 0; quiet = 0; gone = 0;
  constructor(id: number, kind: Unit['kind'], name: string, look: Look, hpMul = 1) {
    this.id = id; this.kind = kind; this.name = name; this.look = look; this.rig = rigOf(look.size); this.s = computeStats(look); this.max = this.s.hp.map(h => Math.max(1, h * hpMul)); this.hp = [...this.max]; this.shield = this.s.shield; this.b.energy = this.s.en;
    this.w = this.s.weapons.map(w => ({ ammo: w?.mag ?? 0, heat: 0, hot: false, rel: 0, next: 0 }));
  }
  setLook(look: Look) { const f = this.hp.map((h, i) => h / this.max[i]); this.look = look; this.rig = rigOf(look.size); this.s = computeStats(look); this.max = this.s.hp.map(h => Math.max(1, h)); this.hp = this.max.map((m, i) => m * f[i]); this.shield = Math.min(this.shield, this.s.shield); this.w = this.s.weapons.map(w => ({ ammo: w?.mag ?? 0, heat: 0, hot: false, rel: 0, next: 0 })); }
  heal() { this.hp = [...this.max]; this.shield = this.s.shield; this.b.energy = this.s.en; this.w.forEach((w, i) => { w.ammo = this.s.weapons[i]?.mag ?? 0; w.heat = 0; w.hot = false; w.rel = 0; }); this.b.slow = 1; this.b.jets = 1; this.stag = 0; this.burn = this.chill = this.shock = this.off = 0; }
  record(t: number) { const o = this.hi * 6, h = this.hist; h[o] = t; h[o + 1] = this.b.x; h[o + 2] = this.b.y; h[o + 3] = this.b.z; h[o + 4] = this.b.yaw; h[o + 5] = this.b.tf; this.hi = (this.hi + 1) % HIST; }
  /** Pose at a past time, for lag compensation. */
  at(t: number, out: number[]) {
    const h = this.hist; let a = -1, b = -1; for (let k = 1; k <= HIST; k++) { const o = ((this.hi - k + HIST) % HIST) * 6; if (!h[o]) break; if (h[o] <= t) { a = o; break; } b = o; }
    if (a < 0 || b < 0) { const o = b >= 0 ? b : a; if (o < 0 || a >= 0) { out[0] = this.b.x; out[1] = this.b.y; out[2] = this.b.z; out[3] = this.b.yaw; out[4] = this.b.tf; } else { out[0] = h[o + 1]; out[1] = h[o + 2]; out[2] = h[o + 3]; out[3] = h[o + 4]; out[4] = h[o + 5]; } return; }
    const f = (t - h[a]) / (h[b] - h[a] || 1); out[0] = h[a + 1] + (h[b + 1] - h[a + 1]) * f; out[1] = h[a + 2] + (h[b + 2] - h[a + 2]) * f; out[2] = h[a + 3] + (h[b + 3] - h[a + 3]) * f; out[3] = h[a + 4]; out[4] = h[a + 5];
  }
}
