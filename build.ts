/** A "build" = everything that defines one robot. computeStats() is the single source of truth for its numbers. */
import { PARTS, SLOTS, slotKind, type Slot, type StatMods } from './data/parts.ts';
import { weaponStats, type WeaponItem, type WStats } from './data/weapons.ts';
import { clamp } from './math.ts';

export const ZONES = ['head', 'torso', 'armR', 'armL', 'legs', 'back', 'core'] as const;
export const Z = { head: 0, torso: 1, armR: 2, armL: 3, legs: 4, back: 5, core: 6 } as const;
export const MOUNTS = ['armR', 'armL', 'shR', 'shL'] as const;
export type Mount = typeof MOUNTS[number];
export interface Paint { a: string; b: string; c: string; fin: number; pat: number; emb: number; wear: number }
/** Body proportions in percent: [height, bulk, head, shoulders, arms, legs]. Absent = 100 everywhere. */
export type Sizes = number[];
export const SIZES = [['Height', 'الطول', 88, 112], ['Bulk', 'الضخامة', 82, 125], ['Head', 'الرأس', 75, 150], ['Shoulders', 'الأكتاف', 88, 116], ['Arms', 'الذراعان', 82, 125], ['Legs', 'الأرجل', 80, 122]] as const;
export const SIZE_SETS: [string, string, Sizes][] = [['Standard', 'عادي', [100, 100, 100, 100, 100, 100]], ['Giant', 'عملاق', [112, 118, 90, 110, 112, 104]], ['Slim', 'رشيق', [106, 84, 90, 92, 100, 118]], ['Brawler', 'مصارع', [98, 122, 92, 114, 122, 86]], ['Little one', 'صغنون', [88, 92, 145, 90, 88, 82]], ['Long legs', 'طويل الساقين', [108, 92, 96, 98, 96, 122]]];
export function cleanSizes(a: any): Sizes | undefined { if (!Array.isArray(a)) return undefined; const o = SIZES.map(([, , lo, hi], i) => clamp(Math.round(Number(a[i]) || 100), lo, hi)); return o.every(v => v === 100) ? undefined : o; }
export interface Build { size?: Sizes; hero?: string; name: string; parts: Record<Slot, string>; weapons: Record<Mount, string | null>; paint: Paint }
/** What other clients need to draw and predict a robot. */
export interface Look { size?: Sizes; hero?: string; name: string; parts: Record<Slot, string>; weapons: (WeaponItem | null)[]; paint: Paint }

export const DEFAULT_BUILD: Build = {
  name: 'Mk-I', weapons: { armR: null, armL: null, shR: null, shL: null },
  parts: { head: 'hd_warden', face: 'fc_open', optics: 'op_twin', sensor: 'sn_none', torso: 'to_mk1', plating: 'pl_light', core: 'co_fission', cooling: 'cl_vent', shieldgen: 'sg_basic', armL: 'ar_std', armR: 'ar_std', legs: 'lg_std', back: 'bk_jet', frame: 'fr_sport', protocol: 'pr_assault' },
  paint: { a: '#b5452a', b: '#d9d2c1', c: '#5fe0d2', fin: 1, pat: 0, emb: 0, wear: 0.35 },
};
export const FINISHES = [['Matte', 'مطفي'], ['Satin', 'ساتان'], ['Gloss', 'لامع'], ['Brushed metal', 'معدن مصقول'], ['Chrome', 'كروم']] as const;
export const PATTERNS = [['Solid', 'سادة'], ['Racing stripes', 'خطوط سباق'], ['Desert camo', 'تمويه صحراوي'], ['Digital camo', 'تمويه رقمي'], ['Hazard', 'خطوط تحذير'], ['Sadu weave', 'نقش السدو'], ['Two-tone', 'لونان'], ['Tiger stripes', 'خطوط النمر'], ['Scales', 'حراشف'], ['Flames', 'لهب'], ['Arabesque', 'أرابيسك'], ['Circuit', 'دوائر'], ['Carbon', 'كربون']] as const;
export const EMBLEMS = [['None', 'بلا'], ['Falcon', 'صقر'], ['Core', 'نواة'], ['Crossed blades', 'سيفان'], ['Dune', 'كثيب'], ['Star', 'نجمة'], ['Gear', 'ترس'], ['Palm', 'نخلة'], ['Lion', 'أسد'], ['Lightning', 'برق'], ['Crescent', 'هلال'], ['Flame', 'لهب'], ['Shield', 'درع']] as const;

export interface VehSpec { kind: 'car' | 'hover' | 'jet' | 'heli' | 'beast'; top: number; acc: number; turn: number; grip: number; armor: number; rough: number }
export interface RStats {
  mass: number; load: number; hp: number[]; armor: number; str: number; en: number; reg: number; spd: number; acc: number; jump: number; jet: number; fly: boolean; climb: boolean;
  cool: number; det: number; shield: number; shreg: number; tf: number; aim: number; stab: number; stealth: number; repair: number; crit: number; block: number;
  veh: VehSpec; weapons: (WStats | null)[]; total: number; melee: number; dps: number; rating: number; cls: string; ability: string; abCd: number; abDur: number;
}
const BASE: Required<StatMods> = { hpHead: 0, hpTorso: 0, hpArm: 0, hpLegs: 0, hpBack: 0, hpCore: 0, armor: 0, str: 10, en: 0, reg: 0, spd: 0, acc: 0, load: 0, jump: 0, cool: 0, det: 220, shield: 0, shreg: 0, tf: 0, aim: 0, stab: 0, stealth: 0, jet: 0, fly: 0, climb: 0, repair: 0, crit: 0, block: 0 };

export function computeStats(look: Pick<Look, 'parts' | 'weapons'>): RStats {
  const s: any = { ...BASE }; let mass = 0; const arm: Record<string, number> = { armL: 0, armR: 0 };
  for (const slot of SLOTS) {
    const p = PARTS[look.parts[slot]]; if (!p) continue; mass += p.mass;
    for (const k in p.s) if (k === 'hpArm') arm[slot] += (p.s as any)[k]; else s[k] += (p.s as any)[k];
  }
  const ws = look.weapons.map(w => (w ? weaponStats(w) : null)); for (const w of ws) if (w) mass += w.mass;
  const fr = PARTS[look.parts.frame].look, pr = PARTS[look.parts.protocol];
  const ratio = mass / Math.max(1, s.load), mob = clamp(1.2 - 0.22 * ratio, 0.58, 1.1);
  const hp = [s.hpHead, s.hpTorso, arm.armR, arm.armL, s.hpLegs, s.hpBack, s.hpCore];
  const spd = s.spd * mob, heavyVeh = clamp(1.12 - mass / 160, 0.75, 1.06);
  const veh: VehSpec = { kind: fr.v, top: fr.top * heavyVeh, acc: fr.acc * heavyVeh, turn: fr.turn, grip: fr.grip, armor: fr.armor, rough: fr.rough ?? 0 };
  const melee = Math.max(45 + s.str * 1.1, ...ws.map(w => (w && (w.kind === 'melee' || w.kind === 'shield') ? w.dmg * (0.75 + s.str / 90) : 0)));
  const ranged = ws.reduce((a, w) => a + (w && w.kind !== 'melee' && w.kind !== 'shield' ? w.dps * (1 + w.pen * 0.3 + (w.crit + s.crit)) : 0), 0);
  const total = hp.reduce((a: number, b: number) => a + b, 0);
  const st: RStats = {
    mass, load: s.load, hp, armor: s.armor, str: s.str, en: s.en, reg: s.reg, spd, acc: s.acc * mob, jump: s.jump * clamp(1.12 - 0.12 * ratio, 0.75, 1.05), jet: s.jet * clamp(1.15 - 0.15 * ratio, 0.6, 1.1),
    fly: s.fly >= 1, climb: s.climb > 0, cool: s.cool, det: s.det, shield: s.shield, shreg: s.shreg, tf: s.tf * clamp(0.85 + mass / 110, 0.85, 1.25), aim: s.aim, stab: s.stab, stealth: s.stealth, repair: 1 + s.repair, crit: s.crit, block: s.block,
    veh, weapons: ws, total, melee, dps: ranged, rating: 0, cls: pr.id, ability: pr.look.ab, abCd: pr.look.cd, abDur: pr.look.dur,
  };
  const ehp = (hp[1] * 0.75 + hp[6] + s.shield + (hp[0] + hp[2] + hp[3] + hp[4] + hp[5]) * 0.12) / (1 - resist(s.armor));
  st.rating = Math.round(Math.pow(ehp, 0.55) * 7 + Math.pow(ranged + melee * 0.5, 0.6) * 14 + spd * 9 + veh.top * 1.6 + s.reg * 5 + s.en * 0.35 + s.cool * 1.5 + s.det * 0.12 + (st.fly ? 40 : 0) + s.stealth * 120);
  return st;
}
export const resist = (armor: number) => (armor > 0 ? armor / (armor + 95) : 0);

const hex = /^#[0-9a-f]{6}$/i;
const int = (v: any, max: number) => (Number.isInteger(v) && v >= 0 && v < max ? v : 0);
export function cleanPaint(p: any): Paint {
  const d = DEFAULT_BUILD.paint; p ??= {};
  return { a: hex.test(p.a) ? p.a : d.a, b: hex.test(p.b) ? p.b : d.b, c: hex.test(p.c) ? p.c : d.c, fin: int(p.fin, FINISHES.length), pat: int(p.pat, PATTERNS.length), emb: int(p.emb, EMBLEMS.length), wear: clamp(+p.wear || 0, 0, 1) };
}
/** Server-side validation: only owned parts, correct slots, owned weapons used once, mounts that fit. */
export function cleanBuild(b: any, ownsPart: (id: string) => boolean, weapon: (uid: string) => WeaponItem | undefined, mountOf: (base: string) => string): Build {
  const out: Build = structuredClone(DEFAULT_BUILD);
  out.name = String(b?.name ?? 'Mk-I').replace(/[<>&"]/g, '').slice(0, 24) || 'Mk-I';
  for (const s of SLOTS) { const id = b?.parts?.[s]; if (typeof id === 'string' && PARTS[id]?.kind === slotKind(s) && ownsPart(id)) out.parts[s] = id; }
  const used = new Set<string>();
  for (const m of MOUNTS) {
    const uid = b?.weapons?.[m]; if (typeof uid !== 'string' || used.has(uid)) continue;
    const w = weapon(uid); if (!w) continue; const mt = mountOf(w.base), arm = m === 'armR' || m === 'armL';
    if (mt === 'any' || (mt === 'arm') === arm) { out.weapons[m] = uid; used.add(uid); }
  }
  out.paint = cleanPaint(b?.paint); const z = cleanSizes(b?.size); if (z) out.size = z; if (typeof b?.hero === 'string' && /^[a-z]{2,12}$/.test(b.hero)) out.hero = b.hero; return out;
}
