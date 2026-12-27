/** Weapon families, bases and modules. `kind` selects behaviour; everything else is numbers. */
import type { T2 } from './parts.ts';
export type WKind = 'hit' | 'proj' | 'beam' | 'melee' | 'shield';
export interface WeaponBase {
  id: string; fam: string; n: T2; kind: WKind; mount: 'arm' | 'shoulder' | 'any'; lvl: number; cost: number;
  dmg: number; rpm: number; range: number; spread: number; recoil: number; mag: number; reload: number; vel: number;
  pen: number; en: number; heat: number; dur: number; crit: number; pellets: number; splash: number; mass: number;
  homing?: number; grav?: number; arc?: number; stagger?: number; reach?: number; st?: 'burn' | 'chill' | 'shock'; fx: string; look: any; burn?: number; chill?: number;
}
const W: WeaponBase[] = [];
type Num = [dmg: number, rpm: number, range: number, spread: number, recoil: number, mag: number, reload: number, vel: number, pen: number, en: number, heat: number, dur: number, crit: number, pellets: number, splash: number, mass: number];
const A = (id: string, fam: string, en: string, ar: string, kind: WKind, mount: WeaponBase['mount'], lvl: number, cost: number, v: Num, fx: string, look: any, x: Partial<WeaponBase> = {}) => {
  const [dmg, rpm, range, spread, recoil, mag, reload, vel, pen, en_, heat, dur, crit, pellets, splash, mass] = v;
  W.push({ id, fam, n: [en, ar], kind, mount, lvl, cost, dmg, rpm, range, spread, recoil, mag, reload, vel, pen, en: en_, heat, dur, crit, pellets, splash, mass, fx, look, ...x });
};
//                                                                        dmg rpm rng spr rec mag rel vel pen  en  heat dur crit pel spl mass
A('w_erifle', 'energy', 'Volt Carbine', 'كاربين فولت', 'hit', 'arm', 1, 0,        [19, 420, 190, 1.0, 0.5, 32, 1.5, 0, 0.10, 0.5, 2.6, 100, 0.05, 1, 0, 0.8], 'volt', { t: 'rifle' });
A('w_hmg', 'hmg', 'Rasp Heavy Machine Gun', 'رشاش راسب الثقيل', 'hit', 'arm', 1, 450, [15, 660, 170, 2.0, 0.9, 90, 2.9, 0, 0.16, 0, 2.2, 130, 0.04, 1, 0, 1.8], 'slug', { t: 'hmg' });
A('w_plasma', 'plasma', 'Sunspot Plasma Cannon', 'مدفع بلازما', 'proj', 'arm', 3, 900, [78, 95, 170, 0.8, 1.8, 10, 2.2, 95, 0.12, 4, 13, 110, 0.05, 1, 4.5, 1.9], 'plasma', { t: 'cannon' });
A('w_laser', 'laser', 'Needle Laser', 'ليزر الإبرة', 'beam', 'arm', 4, 1000, [11, 900, 210, 0, 0.05, 999, 0.1, 0, 0.20, 1.1, 2.3, 90, 0.03, 1, 0, 1.0], 'laser', { t: 'laser' });
A('w_sniper', 'sniper', 'Longbow Rail Rifle', 'بندقية قنص كهرومغناطيسية', 'hit', 'arm', 3, 1100, [165, 38, 480, 0.05, 4, 5, 2.6, 0, 0.45, 9, 24, 90, 0.12, 1, 0, 1.7], 'rail', { t: 'sniper' });
A('w_shotgun', 'shotgun', 'Breacher Scattergun', 'بندقية خرطوش', 'hit', 'arm', 2, 600, [14, 82, 62, 5.2, 2.6, 8, 2.1, 0, 0.06, 0, 7, 110, 0.04, 11, 0, 1.3], 'slug', { t: 'shotgun' });
A('w_dual', 'dual', 'Twinfang Pistols', 'مسدسان توأمان', 'hit', 'arm', 2, 550, [23, 330, 120, 1.6, 0.7, 24, 1.1, 0, 0.08, 0, 2.6, 80, 0.10, 1, 0, 0.5], 'volt', { t: 'pistol' });
A('w_rocket', 'rocket', 'Hammerhead Launcher', 'قاذف هامرهيد', 'proj', 'any', 4, 1200, [130, 48, 260, 0.6, 3, 4, 3, 70, 0.22, 0, 12, 100, 0.04, 1, 8, 2.2], 'rocket', { t: 'rocket' });
A('w_missile', 'missile', 'Swarmhive Missiles', 'صواريخ السرب', 'proj', 'shoulder', 3, 900, [42, 190, 300, 5, 0.6, 6, 4.2, 60, 0.12, 2, 5, 90, 0.03, 1, 4.5, 1.6], 'rocket', { t: 'pod' }, { homing: 2.4 });
A('w_shcannon', 'shoulder', 'Thunderhead Cannon', 'مدفع كتف ثندرهيد', 'proj', 'shoulder', 2, 700, [120, 34, 280, 0.4, 2.5, 3, 3.4, 130, 0.32, 5, 16, 120, 0.06, 1, 5, 2.4], 'shell', { t: 'shcannon' }, { grav: 9 });
A('w_autocan', 'shoulder', 'Pinion Autocannon', 'مدفع كتف آلي', 'hit', 'shoulder', 1, 400, [13, 480, 160, 2.2, 0.4, 60, 3, 0, 0.12, 0, 1.8, 100, 0.03, 1, 0, 1.4], 'slug', { t: 'autocan' });
A('w_lance', 'antiarmor', 'Tungsten Lance', 'رمح التنغستن', 'proj', 'any', 7, 2000, [190, 26, 340, 0.1, 4, 2, 3.2, 190, 0.70, 8, 26, 90, 0.05, 1, 1.5, 2.3], 'rail', { t: 'lance' });
A('w_arc', 'experimental', 'Tesla Arc Projector', 'قاذف قوس تسلا', 'beam', 'arm', 8, 2600, [15, 720, 75, 0, 0.1, 999, 0.1, 0, 0.35, 1.7, 2.9, 80, 0.05, 1, 0, 1.4], 'arc', { t: 'arc' }, { arc: 1 });
A('w_singular', 'experimental', 'Singularity Mortar', 'هاون التفرّد', 'proj', 'any', 11, 4200, [150, 30, 260, 0.6, 3, 2, 4, 62, 0.30, 14, 30, 80, 0.06, 1, 11, 2.4], 'void', { t: 'orb' }, { grav: 14 });
//                                                                        dmg rpm rng spr rec mag rel vel pen  en  heat dur crit pel spl mass
A('m_sword', 'sword', 'Photon Sabre', 'سيف الفوتون', 'melee', 'arm', 1, 0,      [95, 95, 7.5, 0, 0, 0, 0, 0, 0.25, 4, 3, 120, 0.08, 1, 0, 0.6], 'esword', { t: 'sword' }, { reach: 7.5, stagger: 18 });
A('m_blade', 'blade', 'Mechanical Falchion', 'نصل ميكانيكي', 'melee', 'arm', 2, 500, [88, 115, 7, 0, 0, 0, 0, 0, 0.15, 2, 0, 150, 0.12, 1, 0, 0.8], 'steel', { t: 'blade' }, { reach: 7, stagger: 16 });
A('m_axe', 'axe', 'Reaver Axe', 'فأس الحاصد', 'melee', 'arm', 4, 1000, [150, 66, 7.8, 0, 0, 0, 0, 0, 0.30, 5, 0, 150, 0.08, 1, 0, 1.5], 'steel', { t: 'axe' }, { reach: 7.8, stagger: 30 });
A('m_hammer', 'hammer', 'Forge Hammer', 'مطرقة المصهر', 'melee', 'arm', 6, 1500, [195, 50, 7.8, 0, 0, 0, 0, 0, 0.20, 7, 0, 170, 0.05, 1, 3, 2.6], 'steel', { t: 'hammer' }, { reach: 7.8, stagger: 55 });
A('s_shield', 'shield', 'Aegis Projector', 'مُسقِط الدرع', 'shield', 'arm', 2, 600,  [35, 80, 6, 0, 0, 0, 0, 0, 0.05, 3, 0, 220, 0.02, 1, 0, 1.4], 'shield', { t: 'shield' }, { reach: 6, stagger: 24 });

// ---- v0.2 arsenal.                                                     dmg rpm rng spr rec mag rel vel pen  en  heat dur crit pel spl mass
A('w_flame', 'flame', 'Jamr Flamethrower', 'قاذف اللهب', 'beam', 'arm', 3, 900,  [9, 780, 42, 0, 0.05, 999, 0.1, 0, 0.25, 0.9, 2.5, 100, 0.02, 1, 0, 1.6], 'flame', { t: 'flame' }, { st: 'burn' });
A('w_cryo', 'cryo', 'Thalj Cryo Lance', 'رمح الجليد', 'beam', 'arm', 5, 1300,     [8, 780, 110, 0, 0.05, 999, 0.1, 0, 0.20, 1.0, 2.0, 95, 0.02, 1, 0, 1.3], 'cryo', { t: 'cryo' }, { st: 'chill' });
A('w_gatling', 'hmg', 'Sandstorm Gatling', 'غاتلينغ العاصفة', 'hit', 'arm', 6, 1700, [11, 1050, 150, 2.6, 0.6, 160, 3.6, 0, 0.14, 0, 1.5, 120, 0.03, 1, 0, 2.5], 'slug', { t: 'gatling' });
A('w_grenade', 'rocket', 'Rimal Grenade Launcher', 'قاذف قنابل رمال', 'proj', 'arm', 3, 850, [72, 110, 130, 1.4, 1.6, 6, 2.6, 58, 0.12, 0, 8, 100, 0.04, 1, 6.5, 1.6], 'shell', { t: 'grenade' }, { grav: 22 });
A('w_burst', 'energy', 'Triad Burst Rifle', 'بندقية الرشقات', 'hit', 'arm', 4, 1000, [15, 210, 230, 0.9, 1.2, 24, 1.7, 0, 0.16, 1.0, 5, 95, 0.07, 3, 0, 1.0], 'volt', { t: 'burst' });
A('w_rail', 'sniper', 'Shahab Railgun', 'مدفع الشهاب', 'hit', 'any', 10, 3200, [240, 24, 560, 0.04, 5, 3, 3.4, 0, 0.60, 16, 34, 80, 0.12, 1, 0, 2.6], 'rail', { t: 'rail' });
A('w_sonic', 'experimental', 'Sada Sonic Cannon', 'مدفع الصدى', 'proj', 'arm', 7, 1900, [64, 105, 90, 0.5, 1.4, 12, 1.9, 120, 0.45, 5, 10, 90, 0.04, 1, 5, 1.7], 'sonic', { t: 'sonic' }, { stagger: 26 });
A('w_disc', 'experimental', 'Halo Disc Thrower', 'قاذف الأقراص', 'proj', 'arm', 6, 1600, [58, 150, 160, 0.8, 0.9, 10, 1.6, 88, 0.30, 2, 6, 90, 0.12, 1, 0.6, 1.1], 'disc', { t: 'disc' }, { homing: 1.1 });
A('w_crossbow', 'sniper', 'Qaws Bolt Caster', 'قوس الصواعق', 'proj', 'arm', 5, 1200, [128, 58, 330, 0.1, 2.2, 1, 0.95, 210, 0.42, 4, 8, 90, 0.16, 1, 0.6, 1.2], 'volt', { t: 'bow' }, { st: 'shock' });
A('w_shlaser', 'laser', 'Watchman Laser', 'ليزر الحارس', 'beam', 'shoulder', 6, 1500, [7, 700, 180, 0, 0.02, 999, 0.1, 0, 0.2, 0.7, 1.9, 90, 0.03, 1, 0, 1.2], 'laser', { t: 'shlaser' });
A('w_mortar', 'shoulder', 'Burkan Mortar', 'هاون البركان', 'proj', 'shoulder', 8, 2200, [150, 24, 220, 1, 3, 2, 3.8, 70, 0.2, 0, 14, 110, 0.04, 1, 9.5, 2.8], 'fire', { t: 'mortar' }, { grav: 20, st: 'burn' });
A('w_quad', 'missile', 'Rubai Rocket Battery', 'راجمة رباعية', 'proj', 'shoulder', 7, 1900, [66, 260, 260, 3.5, 1, 4, 5, 75, 0.18, 0, 6, 95, 0.04, 1, 5.5, 2.2], 'rocket', { t: 'quad' }, { homing: 1.4 });
A('w_tesla', 'experimental', 'Storm Pylon', 'برج العاصفة', 'beam', 'shoulder', 9, 2600, [10, 520, 65, 0, 0.02, 999, 0.1, 0, 0.35, 1.2, 2.2, 85, 0.04, 1, 0, 1.6], 'arc', { t: 'pylon' }, { arc: 1, st: 'shock' });
A('m_khanjar', 'blade', 'Twin Khanjars', 'خنجران', 'melee', 'arm', 5, 1300, [62, 185, 6.2, 0, 0, 0, 0, 0, 0.22, 2, 0, 130, 0.2, 1, 0, 0.6], 'steel', { t: 'khanjar' }, { reach: 6.2, stagger: 11 });
A('m_spear', 'blade', 'Rumh Pike', 'الرمح الطويل', 'melee', 'arm', 6, 1500, [118, 82, 10.5, 0, 0, 0, 0, 0, 0.45, 4, 0, 140, 0.1, 1, 0, 1.3], 'steel', { t: 'spear' }, { reach: 10.5, stagger: 20 });
A('m_saw', 'blade', 'Haddad Chainsaw', 'منشار حدّاد', 'melee', 'arm', 7, 1800, [54, 260, 6.8, 0, 0, 0, 0, 0, 0.3, 2.5, 0, 130, 0.06, 1, 0, 2], 'steel', { t: 'chainsaw' }, { reach: 6.8, stagger: 12 });
A('m_scythe', 'axe', 'Void Scythe', 'منجل الظلام', 'melee', 'arm', 9, 2600, [170, 62, 9, 0, 0, 0, 0, 0, 0.35, 6, 0, 130, 0.14, 1, 0, 1.6], 'void', { t: 'scythe' }, { reach: 9, stagger: 26 });
A('m_flamesword', 'sword', 'Burning Sabre', 'السيف المشتعل', 'melee', 'arm', 8, 2300, [108, 92, 7.8, 0, 0, 0, 0, 0, 0.25, 4, 0, 125, 0.08, 1, 0, 0.9], 'flame', { t: 'flamesword' }, { reach: 7.8, stagger: 18, st: 'burn' });
A('m_mace', 'hammer', 'Morning Star', 'الهراوة الشائكة', 'melee', 'arm', 5, 1200, [160, 62, 7.4, 0, 0, 0, 0, 0, 0.25, 5, 0, 160, 0.07, 1, 0, 2], 'steel', { t: 'mace' }, { reach: 7.4, stagger: 40 });
A('m_radiant', 'sword', 'Blade of the Core', 'نصل النواة', 'melee', 'arm', 14, 7000, [148, 96, 8.6, 0, 0, 0, 0, 0, 0.4, 5, 0, 140, 0.14, 1, 2, 1], 'radiant', { t: 'radiant' }, { reach: 8.6, stagger: 28 });
A('w_radiant', 'plasma', 'Dawn Cannon', 'مدفع الفجر', 'proj', 'arm', 14, 7000, [96, 120, 260, 0.4, 1.8, 14, 2, 130, 0.35, 5, 9, 120, 0.09, 1, 5, 2], 'radiant', { t: 'dawn' });
A('s_tower', 'shield', 'Tower Shield', 'الترس البرجي', 'shield', 'arm', 6, 1500, [50, 70, 6, 0, 0, 0, 0, 0, 0.05, 3, 0, 280, 0.02, 1, 0, 2.4], 'shield', { t: 'tower' }, { reach: 6, stagger: 34 });

export const WEAPONS: Record<string, WeaponBase> = Object.fromEntries(W.map(w => [w.id, w]));
export const WEAPON_LIST = W;

export type ModSlot = 'barrel' | 'ecore' | 'ammo' | 'wcool' | 'trigger' | 'scope' | 'stabil' | 'stock' | 'amp' | 'feed' | 'target';
export const MOD_SLOTS: ModSlot[] = ['barrel', 'ecore', 'ammo', 'wcool', 'trigger', 'scope', 'stabil', 'stock', 'amp', 'feed', 'target'];
export const MOD_SLOT_NAME: Record<ModSlot, T2> = {
  barrel: ['Barrel', 'السبطانة'], ecore: ['Energy core', 'نواة الطاقة'], ammo: ['Ammunition', 'الذخيرة'], wcool: ['Cooling', 'التبريد'], trigger: ['Firing mechanism', 'آلية الإطلاق'],
  scope: ['Scope', 'المنظار'], stabil: ['Stabiliser', 'الموازن'], stock: ['Stock', 'الأخمص'], amp: ['Power amplifier', 'مضخّم القوة'], feed: ['Reload system', 'نظام التلقيم'], target: ['Targeting', 'نظام التصويب'] };
export interface WMod { id: string; slot: ModSlot; n: T2; lvl: number; alloy: number; m: Record<string, number>; add?: Record<string, number>; look: number }
const M: WMod[] = [];
const K = (slot: ModSlot, id: string, en: string, ar: string, lvl: number, alloy: number, m: Record<string, number>, add: Record<string, number> = {}, look = 1) => M.push({ id, slot, n: [en, ar], lvl, alloy, m, add, look });
K('barrel', 'b_long', 'Long Barrel', 'سبطانة طويلة', 1, 20, { range: 1.25, spread: 0.8, mass: 1.15 }, {}, 1);
K('barrel', 'b_short', 'Snub Barrel', 'سبطانة قصيرة', 1, 20, { range: 0.75, spread: 1.2, mass: 0.8, rpm: 1.08 }, {}, 2);
K('barrel', 'b_heavy', 'Heavy Bore', 'عيار ثقيل', 3, 45, { dmg: 1.16, rpm: 0.9, recoil: 1.25, mass: 1.25 }, {}, 3);
K('barrel', 'b_accel', 'Accelerator Coils', 'ملفات تسريع', 5, 70, { vel: 1.4, range: 1.12, en: 1.2 }, { pen: 0.04 }, 4);
K('ecore', 'e_eff', 'Efficient Cell', 'خلية اقتصادية', 1, 20, { en: 0.65, dmg: 0.97 }, {}, 1);
K('ecore', 'e_over', 'Overcharged Cell', 'خلية مشحونة', 3, 50, { dmg: 1.12, en: 1.4, heat: 1.2 }, {}, 2);
K('ecore', 'e_pulse', 'Pulse Cell', 'خلية نابضة', 5, 60, { rpm: 1.1, en: 1.15 }, {}, 3);
K('ammo', 'a_ap', 'Armor-Piercing', 'خارقة للدروع', 2, 35, { dmg: 0.94 }, { pen: 0.14 }, 1);
K('ammo', 'a_he', 'High-Explosive', 'شديدة الانفجار', 4, 60, { splash: 1.35, dmg: 1.05, vel: 0.92 }, { pen: -0.05 }, 2);
K('ammo', 'a_ext', 'Extended Load', 'حمولة موسّعة', 1, 25, { mag: 1.4, reload: 1.12, mass: 1.1 }, {}, 3);
K('ammo', 'a_hollow', 'Fracture Rounds', 'طلقات متشظّية', 6, 70, { dmg: 1.08 }, { crit: 0.04, pen: -0.08 }, 4);
K('wcool', 'c_fin', 'Cooling Fins', 'زعانف تبريد', 1, 20, { heat: 0.8, mass: 1.05 }, {}, 1);
K('wcool', 'c_loop', 'Coolant Loop', 'دورة تبريد', 4, 55, { heat: 0.62, mass: 1.12, en: 1.08 }, {}, 2);
K('trigger', 't_rapid', 'Rapid Sear', 'زناد سريع', 2, 40, { rpm: 1.18, spread: 1.15, dmg: 0.93 }, {}, 1);
K('trigger', 't_match', 'Match Trigger', 'زناد دقيق', 3, 40, { rpm: 0.92, spread: 0.7, dmg: 1.05 }, {}, 2);
K('trigger', 't_burst', 'Volley Sear', 'زناد وابل', 6, 70, { rpm: 1.1, recoil: 1.2, heat: 1.1 }, { crit: 0.02 }, 3);
K('scope', 'o_reflex', 'Reflex Sight', 'منظار انعكاسي', 1, 15, { spread: 0.9 }, { zoom: 1.4 }, 1);
K('scope', 'o_long', 'Long-Range Optic', 'منظار بعيد', 3, 40, { spread: 0.85, range: 1.1, mass: 1.05 }, { zoom: 3.2 }, 2);
K('scope', 'o_therm', 'Thermal Optic', 'منظار حراري', 6, 70, { spread: 0.88 }, { zoom: 2.2, crit: 0.02 }, 3);
K('stabil', 's_grip', 'Fore Grip', 'مقبض أمامي', 1, 15, { recoil: 0.75 }, {}, 1);
K('stabil', 's_gyro', 'Gyro Stabiliser', 'موازن جيروسكوبي', 5, 60, { recoil: 0.5, spread: 0.85, mass: 1.12, en: 1.05 }, {}, 2);
K('stock', 'k_brace', 'Arm Brace', 'دعامة ذراع', 1, 15, { recoil: 0.85, mass: 1.04 }, {}, 1);
K('stock', 'k_skel', 'Skeleton Stock', 'أخمص هيكلي', 2, 25, { mass: 0.82, recoil: 1.1 }, {}, 2);
K('amp', 'p_cap', 'Capacitor Amp', 'مضخّم مكثّفات', 4, 60, { dmg: 1.1, heat: 1.25 }, {}, 1);
K('amp', 'p_res', 'Resonance Amp', 'مضخّم رنين', 8, 90, { dmg: 1.07, en: 1.2 }, { pen: 0.08 }, 2);
K('feed', 'f_quick', 'Quick Feed', 'تلقيم سريع', 2, 30, { reload: 0.75, dur: 0.85 }, {}, 1);
K('feed', 'f_auto', 'Autoloader', 'ملقّم آلي', 6, 70, { reload: 0.6, mass: 1.18, mag: 0.9 }, {}, 2);
K('target', 'g_link', 'Smart Link', 'ربط ذكي', 3, 45, { spread: 0.9 }, { assist: 1.5 }, 1);
K('target', 'g_lock', 'Lock-On Suite', 'منظومة قفل', 6, 80, { homing: 1.5, en: 1.08 }, { assist: 2.5 }, 2);
K('barrel', 'b_twin', 'Paired Bore', 'سبطانة مزدوجة', 7, 80, { rpm: 1.14, spread: 1.15, mass: 1.2 }, {}, 5); K('barrel', 'b_silent', 'Suppressor', 'كاتم', 4, 50, { recoil: 0.8, range: 0.95 }, { crit: 0.02 }, 6);
K('ecore', 'e_storm', 'Storm Cell', 'خلية العاصفة', 9, 100, { dmg: 1.08, rpm: 1.06, en: 1.3, heat: 1.1 }, {}, 4); K('ecore', 'e_cold', 'Cold Cell', 'خلية باردة', 6, 65, { heat: 0.75, en: 1.05 }, {}, 5);
K('ammo', 'a_inc', 'Incendiary Load', 'ذخيرة حارقة', 8, 90, { dmg: 1.04, heat: 1.1 }, { burn: 1 }, 5); K('ammo', 'a_cry', 'Cryo Load', 'ذخيرة مجمّدة', 9, 100, { dmg: 0.96 }, { chill: 1 }, 6);
K('wcool', 'c_cryo', 'Cryo Sleeve', 'غلاف تجميد', 8, 90, { heat: 0.48, mass: 1.15 }, {}, 3); K('trigger', 't_auto', 'Hair Trigger', 'زناد حساس', 8, 90, { rpm: 1.24, spread: 1.25, dmg: 0.94, heat: 1.05 }, {}, 4);
K('scope', 'o_holo', 'Holo Sight', 'منظار هولوغرافي', 4, 45, { spread: 0.82 }, { zoom: 1.7 }, 4); K('stabil', 's_mass', 'Mass Damper', 'مخمّد كتلة', 8, 85, { recoil: 0.35, spread: 0.9, mass: 1.25 }, {}, 3);
K('amp', 'p_nova', 'Nova Amp', 'مضخّم نوفا', 11, 130, { dmg: 1.15, en: 1.35, heat: 1.2 }, {}, 3); K('feed', 'f_drum', 'Drum Feed', 'مخزن أسطواني', 5, 60, { mag: 1.6, reload: 1.2, mass: 1.15 }, {}, 3);
export const WMODS: Record<string, WMod> = Object.fromEntries(M.map(m => [m.id, m]));
export const WMODS_BY: Record<string, WMod[]> = {};
for (const m of M) (WMODS_BY[m.slot] ??= []).push(m);

/** Which module slots make sense for a weapon kind (melee has no barrel, etc.). */
export const slotsFor = (w: WeaponBase): ModSlot[] => w.kind === 'melee' || w.kind === 'shield' ? ['ecore', 'stock', 'amp'] : w.kind === 'beam' ? ['barrel', 'ecore', 'wcool', 'scope', 'stabil', 'stock', 'amp', 'target'] : MOD_SLOTS;
/** Rarity gives more module sockets and a small, deliberately capped damage edge. */
export const RAR_SOCKETS = [2, 3, 4, 5, 7, 9, 11];
export const RAR_POWER = [1, 1.01, 1.02, 1.035, 1.05, 1.065, 1.065];
export interface WeaponItem { uid: string; base: string; rar: number; mods: Partial<Record<ModSlot, string>>; wear?: number }
export interface WStats extends WeaponBase { zoom: number; assist: number; rar: number; dps: number; mods: Partial<Record<ModSlot, string>> }
export function weaponStats(it: WeaponItem): WStats {
  const b = WEAPONS[it.base], o: any = { ...b, zoom: b.fam === 'sniper' ? 2.6 : 1.25, assist: 0, rar: it.rar, mods: it.mods };
  for (const s of slotsFor(b)) {
    const m = WMODS[it.mods[s] ?? '']; if (!m) continue;
    for (const k in m.m) if (typeof o[k] === 'number') o[k] *= m.m[k];
    for (const k in m.add) o[k] = k === 'zoom' ? Math.max(o[k], m.add[k]) : (o[k] ?? 0) + m.add[k];
  }
  if (o.burn) o.st = 'burn'; else if (o.chill) o.st ??= 'chill'; o.dmg *= RAR_POWER[it.rar] ?? 1; o.mag = b.mag ? Math.max(1, Math.round(o.mag)) : 0; o.pen = Math.max(0, Math.min(0.9, o.pen));
  o.dps = o.dmg * o.pellets * o.rpm / 60; return o;
}
export const modCount = (it: WeaponItem) => Object.values(it.mods).filter(Boolean).length;
