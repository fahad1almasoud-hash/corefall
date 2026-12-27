/**
 * Robot components. Purely data: add a row here and it appears in the workshop, the shop,
 * the stat calculator, the server validator and (through `look`) the 3D mesh builder.
 */
export type SlotKind = 'head' | 'face' | 'optics' | 'sensor' | 'torso' | 'plating' | 'core' | 'cooling' | 'shieldgen' | 'arm' | 'legs' | 'back' | 'frame' | 'protocol';
export type Slot = Exclude<SlotKind, 'arm'> | 'armL' | 'armR';
export const SLOTS: Slot[] = ['head', 'face', 'optics', 'sensor', 'torso', 'plating', 'core', 'cooling', 'shieldgen', 'armL', 'armR', 'legs', 'back', 'frame', 'protocol'];
export const slotKind = (s: Slot): SlotKind => (s === 'armL' || s === 'armR' ? 'arm' : s);
export type T2 = [en: string, ar: string];

export interface StatMods {
  hpHead?: number; hpTorso?: number; hpArm?: number; hpLegs?: number; hpBack?: number; hpCore?: number;
  armor?: number; str?: number; en?: number; reg?: number; spd?: number; acc?: number; load?: number; jump?: number;
  cool?: number; det?: number; shield?: number; shreg?: number; tf?: number; aim?: number; stab?: number; stealth?: number;
  jet?: number; fly?: number; climb?: number; repair?: number; crit?: number; block?: number;
}
export interface Part { id: string; kind: SlotKind; n: T2; lvl: number; cost: number; rar: number; mass: number; s: StatMods; look: any }

export const RARITY: { n: T2; c: string }[] = [
  { n: ['Common', 'عادي'], c: '#a9b0ac' }, { n: ['Uncommon', 'غير شائع'], c: '#6fcf7c' }, { n: ['Rare', 'نادر'], c: '#4fa8ff' },
  { n: ['Epic', 'ملحمي'], c: '#b57bff' }, { n: ['Legendary', 'أسطوري'], c: '#ffb02e' }, { n: ['Mythic', 'خرافي'], c: '#ff5a5a' }, { n: ['Experimental', 'تجريبي'], c: '#3ff0d0' }];

const L: Part[] = [];
const P = (kind: SlotKind, id: string, en: string, ar: string, lvl: number, cost: number, rar: number, mass: number, s: StatMods, look: any = {}) =>
  L.push({ id, kind, n: [en, ar], lvl, cost, rar, mass, s, look });

// ---- heads
P('head', 'hd_warden', 'Warden Helm', 'خوذة الحارس', 1, 0, 0, 0.6, { hpHead: 220 }, { t: 'warden' });
P('head', 'hd_falcon', 'Falcon Crest', 'خوذة الصقر', 1, 350, 1, 0.45, { hpHead: 180, det: 20, aim: 0.03 }, { t: 'falcon' });
P('head', 'hd_bastion', 'Bastion Dome', 'قبة الحصن', 4, 900, 2, 1.1, { hpHead: 380, armor: 4 }, { t: 'dome' });
P('head', 'hd_viper', 'Viper Wedge', 'رأس الأفعى', 3, 750, 2, 0.4, { hpHead: 160, stealth: 0.08, spd: 0.4 }, { t: 'wedge' });
P('head', 'hd_oracle', 'Oracle Array', 'مصفوفة العرّاف', 7, 1900, 3, 0.7, { hpHead: 230, det: 60, crit: 0.02 }, { t: 'oracle' });
P('head', 'hd_kaiser', 'Horned Marshal', 'المارشال المقرّن', 10, 3200, 4, 0.9, { hpHead: 320, str: 6, aim: 0.03 }, { t: 'horn' });
// ---- faceplates
P('face', 'fc_open', 'Mouth Grille', 'شبك الفم', 1, 0, 0, 0.05, {}, { t: 'grille' });
P('face', 'fc_mask', 'Battle Mask', 'قناع المعركة', 1, 250, 1, 0.12, { hpHead: 60 }, { t: 'mask' });
P('face', 'fc_visor', 'Full Visor', 'واقٍ كامل', 3, 500, 2, 0.1, { hpHead: 30, aim: 0.02 }, { t: 'visor' });
P('face', 'fc_jaw', 'Ram Jaw', 'فك الكبش', 5, 800, 2, 0.25, { hpHead: 80, str: 3 }, { t: 'jaw' });
P('face', 'fc_filter', 'Dust Filter', 'مرشّح الغبار', 4, 650, 2, 0.15, { hpHead: 35, cool: 2 }, { t: 'filter' });
// ---- optics
P('optics', 'op_twin', 'Twin Optics', 'عدستان', 1, 0, 0, 0.05, { det: 0 }, { t: 'twin' });
P('optics', 'op_mono', 'Cyclops Lens', 'عدسة أحادية', 2, 400, 1, 0.08, { aim: 0.06, det: -10 }, { t: 'mono' });
P('optics', 'op_band', 'Panoramic Band', 'شريط بانورامي', 3, 600, 2, 0.08, { det: 35 }, { t: 'band' });
P('optics', 'op_quad', 'Quad Tracker', 'متتبّع رباعي', 6, 1400, 3, 0.1, { aim: 0.04, crit: 0.025 }, { t: 'quad' });
P('optics', 'op_split', 'Split Reticle', 'عدسات مجزّأة', 9, 2400, 4, 0.1, { aim: 0.08, crit: 0.02, det: 15 }, { t: 'split' });
// ---- sensors / antennas / comms
P('sensor', 'sn_none', 'Bare Mounts', 'بلا هوائي', 1, 0, 0, 0, {}, { t: 'none' });
P('sensor', 'sn_whip', 'Whip Antenna', 'هوائي سوطي', 1, 200, 0, 0.05, { det: 25 }, { t: 'whip' });
P('sensor', 'sn_fin', 'Comms Fins', 'زعانف اتصال', 3, 500, 1, 0.1, { det: 15, shreg: 1.5 }, { t: 'fin' });
P('sensor', 'sn_dish', 'Tracking Dish', 'طبق تتبّع', 5, 1000, 2, 0.2, { det: 70, stealth: -0.05 }, { t: 'dish' });
P('sensor', 'sn_halo', 'Halo Ring', 'حلقة الهالة', 9, 2300, 4, 0.15, { det: 45, reg: 1.5 }, { t: 'halo' });
// ---- torsos
P('torso', 'to_mk1', 'Mk-I Foundry Frame', 'هيكل المصهر الأول', 1, 0, 0, 4, { hpTorso: 600, hpCore: 380 }, { t: 'std', w: 1, d: 1 });
P('torso', 'to_slim', 'Whippet Spine', 'العمود الخفيف', 2, 600, 1, 2.8, { hpTorso: 460, hpCore: 330, spd: 0.8, stealth: 0.05 }, { t: 'slim', w: 0.84, d: 0.82 });
P('torso', 'to_heavy', 'Citadel Bulkhead', 'حاجز القلعة', 4, 1300, 2, 6.4, { hpTorso: 900, hpCore: 460, armor: 8 }, { t: 'heavy', w: 1.2, d: 1.22 });
P('torso', 'to_aero', 'Aero Monocoque', 'هيكل انسيابي', 6, 1700, 3, 3.1, { hpTorso: 520, hpCore: 350, acc: 3, fly: 0.12 }, { t: 'aero', w: 0.95, d: 0.95 });
P('torso', 'to_siege', 'Siege Hull', 'بدن الحصار', 9, 3000, 4, 7.4, { hpTorso: 1040, hpCore: 520, armor: 10, spd: -0.8 }, { t: 'siege', w: 1.28, d: 1.32 });
// ---- armor plating
P('plating', 'pl_bare', 'Exposed Frame', 'هيكل مكشوف', 1, 0, 0, 0, { spd: 0.7, cool: 2 }, { t: 0 });
P('plating', 'pl_light', 'Composite Skin', 'غلاف مركّب', 1, 0, 0, 1, { armor: 14 }, { t: 1 });
P('plating', 'pl_ablat', 'Ablative Tiles', 'بلاط مستهلك', 3, 700, 1, 1.8, { armor: 22, hpTorso: 40 }, { t: 2 });
P('plating', 'pl_heavy', 'Rolled Alloy', 'سبيكة مدرفلة', 5, 1400, 2, 3.6, { armor: 36, hpTorso: 90, spd: -0.5 }, { t: 3 });
P('plating', 'pl_react', 'Reactive Blocks', 'دروع تفاعلية', 8, 2600, 3, 3.2, { armor: 40, block: 0.06 }, { t: 4 });
// ---- reactors
P('core', 'co_fission', 'Fission Cell', 'خلية انشطار', 1, 0, 0, 0.8, { en: 110, reg: 13 }, { c: 0 });
P('core', 'co_fusion', 'Fusion Lantern', 'فانوس الاندماج', 3, 900, 2, 1, { en: 140, reg: 15 }, { c: 1 });
P('core', 'co_flux', 'Flux Turbine', 'توربين التدفّق', 4, 1100, 2, 0.7, { en: 95, reg: 20 }, { c: 2 });
P('core', 'co_dense', 'Dense Capacitor', 'مكثّف كثيف', 6, 1600, 3, 1.5, { en: 210, reg: 11 }, { c: 3 });
P('core', 'co_star', 'Captive Star', 'النجم الأسير', 10, 3600, 4, 1.4, { en: 180, reg: 19, hpCore: 40 }, { c: 4 });
P('core', 'co_null', 'Null Heart', 'قلب العدم', 14, 5200, 6, 0.9, { en: 150, reg: 24, hpCore: -40, crit: 0.02 }, { c: 5 });
// ---- cooling
P('cooling', 'cl_vent', 'Passive Vents', 'فتحات تهوية', 1, 0, 0, 0.2, { cool: 14 }, { t: 0 });
P('cooling', 'cl_fan', 'Forced Air', 'مراوح دفع', 2, 450, 1, 0.4, { cool: 20 }, { t: 1 });
P('cooling', 'cl_liquid', 'Liquid Loop', 'تبريد سائل', 5, 1200, 2, 0.8, { cool: 28 }, { t: 2 });
P('cooling', 'cl_cryo', 'Cryo Jacket', 'سترة تجميد', 9, 2500, 4, 0.9, { cool: 36, reg: 1 }, { t: 3 });
// ---- shield generators
P('shieldgen', 'sg_none', 'No Emitter', 'بلا درع طاقة', 1, 0, 0, 0, { spd: 0.4 }, { t: 0 });
P('shieldgen', 'sg_basic', 'Halden Emitter', 'باعث هالدن', 1, 0, 0, 0.5, { shield: 160, shreg: 16 }, { t: 1 });
P('shieldgen', 'sg_quick', 'Quickcharge Emitter', 'باعث سريع الشحن', 4, 1000, 2, 0.5, { shield: 130, shreg: 32 }, { t: 2 });
P('shieldgen', 'sg_wall', 'Rampart Emitter', 'باعث السور', 7, 2000, 3, 1.2, { shield: 280, shreg: 14 }, { t: 3 });
// ---- arms
P('arm', 'ar_std', 'Standard Arm', 'ذراع قياسية', 1, 0, 0, 1.2, { hpArm: 260, str: 8 }, { t: 'std' });
P('arm', 'ar_light', 'Reflex Arm', 'ذراع خاطفة', 2, 400, 1, 0.8, { hpArm: 190, str: 5, aim: 0.03, spd: 0.2 }, { t: 'light' });
P('arm', 'ar_heavy', 'Heavy Combat Arm', 'ذراع قتال ثقيلة', 3, 800, 2, 2.2, { hpArm: 400, str: 14, stab: 0.08 }, { t: 'heavy' });
P('arm', 'ar_claw', 'Ripper Claw', 'مخلب ممزّق', 4, 950, 2, 1.5, { hpArm: 280, str: 17, climb: 1 }, { t: 'claw' });
P('arm', 'ar_hydra', 'Hydraulic Piledriver', 'ذراع هيدروليكية', 6, 1500, 3, 2.4, { hpArm: 340, str: 24 }, { t: 'hydra' });
P('arm', 'ar_gyro', 'Gyro-Stabilised Arm', 'ذراع بموازن جيروسكوبي', 7, 1800, 3, 1.4, { hpArm: 270, str: 8, stab: 0.2, aim: 0.05 }, { t: 'gyro' });
P('arm', 'ar_shield', 'Bulwark Arm', 'ذراع الترس', 5, 1200, 2, 2.3, { hpArm: 430, str: 10, block: 0.12 }, { t: 'shield' });
// ---- legs
P('legs', 'lg_std', 'Standard Legs', 'أرجل قياسية', 1, 0, 0, 3, { hpLegs: 480, spd: 13, acc: 34, jump: 15.5, load: 17, climb: 1 }, { t: 'std' });
P('legs', 'lg_light', 'Runner Legs', 'أرجل العدّاء', 2, 500, 1, 2, { hpLegs: 360, spd: 15.5, acc: 46, jump: 16.5, load: 13, climb: 1 }, { t: 'light' });
P('legs', 'lg_heavy', 'Anvil Legs', 'أرجل السندان', 3, 900, 2, 5, { hpLegs: 760, spd: 11.5, acc: 26, jump: 13, load: 28, stab: 0.1 }, { t: 'heavy' });
P('legs', 'lg_jump', 'Hydraulic Springers', 'أرجل قفز هيدروليكية', 4, 1100, 2, 3, { hpLegs: 430, spd: 13, acc: 36, jump: 23, load: 16, climb: 1 }, { t: 'jump' });
P('legs', 'lg_rev', 'Reverse-Joint Legs', 'أرجل بمفصل عكسي', 6, 1600, 3, 2.6, { hpLegs: 400, spd: 16, acc: 44, jump: 20, load: 15 }, { t: 'rev' });
P('legs', 'lg_armor', 'Greave Legs', 'أرجل مدرّعة', 7, 1900, 3, 4.4, { hpLegs: 880, spd: 12.3, acc: 28, jump: 14, load: 24, armor: 6 }, { t: 'armor' });
P('legs', 'lg_sprint', 'Afterburn Sprinters', 'أرجل السرعة القصوى', 9, 2600, 4, 2.5, { hpLegs: 390, spd: 18, acc: 52, jump: 17, load: 14, en: 10 }, { t: 'sprint' });
// ---- back equipment
P('back', 'bk_none', 'Clean Spine', 'ظهر خالٍ', 1, 0, 0, 0, { hpBack: 160, spd: 0.4 }, { t: 'none' });
P('back', 'bk_jet', 'Jump Pack', 'حقيبة قفز نفّاث', 1, 0, 0, 1, { hpBack: 200, jet: 44 }, { t: 'jet' });
P('back', 'bk_boost', 'Rocket Boosters', 'معزّزات صاروخية', 3, 800, 2, 1.4, { hpBack: 210, jet: 58, acc: 6 }, { t: 'boost' });
P('back', 'bk_wing', 'Raptor Flight Rig', 'أجنحة طيران', 6, 1900, 3, 1.6, { hpBack: 200, jet: 48, fly: 1 }, { t: 'wing' });
P('back', 'bk_armor', 'Turtleback Plate', 'درع ظهر', 3, 700, 1, 2, { hpBack: 520, armor: 6 }, { t: 'armor' });
P('back', 'bk_gen', 'Auxiliary Generator', 'مولّد مساعد', 4, 1000, 2, 1.2, { hpBack: 220, en: 45, reg: 4 }, { t: 'gen' });
P('back', 'bk_cool', 'Radiator Stack', 'مشعّات تبريد', 4, 1000, 2, 1, { hpBack: 200, cool: 14 }, { t: 'cool' });
P('back', 'bk_radar', 'Longwatch Radar', 'رادار بعيد المدى', 5, 1200, 2, 0.8, { hpBack: 190, det: 130, aim: 0.02 }, { t: 'radar' });
P('back', 'bk_cloak', 'Mirage Weave', 'نسيج السراب', 8, 2400, 4, 0.7, { hpBack: 170, stealth: 0.3 }, { t: 'cloak' });

// ---- vehicle frames. look.v: movement model
P('frame', 'fr_sport', 'Sirocco Coupe', 'سيروكو رياضية', 1, 0, 0, 1.5, { tf: 0.95 }, { v: 'car', top: 62, acc: 24, turn: 2.3, grip: 5.5, armor: 0, shell: 'sport' });
P('frame', 'fr_offroad', 'Dune Marauder', 'غازية الكثبان', 1, 0, 0, 1.8, { tf: 1.0, hpLegs: 40 }, { v: 'car', top: 50, acc: 26, turn: 2.2, grip: 7.5, armor: 6, shell: 'offroad', rough: 1 });
P('frame', 'fr_bike', 'Razorline Bike', 'دراجة ريزرلاين', 3, 700, 1, 0.8, { tf: 0.7 }, { v: 'car', top: 68, acc: 32, turn: 2.9, grip: 6, armor: -6, shell: 'bike' });
P('frame', 'fr_truck', 'Atlas Hauler', 'شاحنة أطلس', 3, 900, 2, 3.4, { tf: 1.35, hpTorso: 80 }, { v: 'car', top: 44, acc: 15, turn: 1.6, grip: 6.5, armor: 16, shell: 'truck' });
P('frame', 'fr_apc', 'Ironback APC', 'مدرّعة أيرونباك', 5, 1500, 2, 3.2, { tf: 1.25, armor: 3 }, { v: 'car', top: 42, acc: 18, turn: 1.9, grip: 8, armor: 26, shell: 'apc', rough: 1 });
P('frame', 'fr_race', 'Vector GT', 'فيكتور للسباق', 6, 1800, 3, 1.2, { tf: 0.85 }, { v: 'car', top: 78, acc: 33, turn: 2.5, grip: 7, armor: -4, shell: 'race' });
P('frame', 'fr_hover', 'Glasswind Skimmer', 'حوّامة غلاسويند', 8, 2500, 4, 1.4, { tf: 0.8 }, { v: 'hover', top: 60, acc: 28, turn: 2.6, grip: 2.4, armor: 0, shell: 'hover', rough: 1 });
P('frame', 'fr_heli', 'Kestrel Rotorcraft', 'مروحية كيستريل', 7, 2300, 3, 1.8, { tf: 1.2 }, { v: 'heli', top: 42, acc: 17, turn: 2.2, grip: 2, armor: 0, shell: 'heli' });
P('frame', 'fr_jet', 'Shahin Interceptor', 'مقاتلة شاهين', 9, 3400, 4, 1.6, { tf: 1.05 }, { v: 'jet', top: 92, acc: 30, turn: 1.7, grip: 3, armor: -4, shell: 'jet' });

// ================================================================ v0.2 content
// signature heads: helmet h, crest c, sides e (see client/render/heads.ts)
const HD = (id: string, en: string, ar: string, lvl: number, cost: number, rar: number, s: StatMods, h: string, c: string, e: string) => P('head', id, en, ar, lvl, cost, rar, 0.6, s, { t: 'sig', h, c, e });
HD('hd_barq', 'Barq Bolt Helm', 'خوذة البرق', 2, 500, 2, { hpHead: 190, spd: 0.4, det: 15 }, 'angular', 'bolt', 'fins'); HD('hd_raad', 'Raad War Crown', 'تاج الرعد', 4, 900, 3, { hpHead: 330, str: 4 }, 'crown', 'blades', 'cyl'); HD('hd_layth', 'Layth Mane', 'لبدة الليث', 4, 900, 3, { hpHead: 280, str: 6 }, 'lion', 'mane', 'none');
HD('hd_aqrab', 'Aqrab Carapace', 'قشرة العقرب', 5, 1100, 3, { hpHead: 230, stealth: 0.08, crit: 0.02 }, 'insect', 'pincer', 'none'); HD('hd_tariq', 'Tariq Desert Hood', 'لثام طارق', 1, 250, 1, { hpHead: 210, cool: 3 }, 'hood', 'band', 'disc'); HD('hd_najma', 'Najma Star Visor', 'خوذة النجمة', 3, 700, 2, { hpHead: 175, aim: 0.05 }, 'sleek', 'star', 'wings');
HD('hd_jabal', 'Jabal Rampart', 'خوذة الجبل', 5, 1200, 3, { hpHead: 430, armor: 5 }, 'block', 'none', 'cyl'); HD('hd_sarab', 'Sarab Veil', 'نقاب السراب', 7, 1600, 3, { hpHead: 180, stealth: 0.12 }, 'hood', 'crescent', 'none'); HD('hd_mitraqa', 'Hardhat Mk-9', 'خوذة العمل', 3, 600, 1, { hpHead: 300, str: 5 }, 'hardhat', 'lampc', 'ear');
HD('hd_isar', 'Isar Aviator', 'خوذة الطيّار', 6, 1300, 3, { hpHead: 200, fly: 0.05, det: 30 }, 'aviator', 'none', 'ear'); HD('hd_namir', 'Namir Stalker', 'قناع النمر', 6, 1400, 3, { hpHead: 220, spd: 0.6, crit: 0.02 }, 'cat', 'none', 'none'); HD('hd_tufan', 'Tufan Tidemask', 'قناع الطوفان', 5, 1100, 2, { hpHead: 240, cool: 5 }, 'finhelm', 'fin', 'gill');
HD('hd_shihab', 'Shihab Comet', 'خوذة الشهاب', 6, 1300, 3, { hpHead: 185, spd: 0.7 }, 'sleek', 'comet', 'fins'); HD('hd_zalam', 'Zalam Void Skull', 'جمجمة الظلام', 9, 2400, 4, { hpHead: 260, crit: 0.03, stealth: 0.05 }, 'skull', 'spikes', 'none'); HD('hd_dira', 'Dir Sentinel', 'خوذة الدرع', 3, 700, 2, { hpHead: 320, shreg: 2 }, 'knight', 'none', 'disc');
HD('hd_jamr', 'Jamr Fire Marshal', 'خوذة الإطفاء', 4, 850, 2, { hpHead: 290, cool: 6 }, 'hardhat', 'siren', 'cyl'); HD('hd_thalj', 'Thalj Frostcrown', 'تاج الثلج', 7, 1700, 3, { hpHead: 240, cool: 10 }, 'crown', 'ice', 'none'); HD('hd_dheeb', 'Dheeb Howler', 'خوذة الذيب', 5, 1100, 3, { hpHead: 230, det: 40, spd: 0.3 }, 'wolf', 'none', 'none');
HD('hd_tinneen', 'Tinneen Wyrmhelm', 'خوذة التنّين', 10, 3200, 4, { hpHead: 320, str: 5, fly: 0.05 }, 'dragon', 'antler', 'none'); HD('hd_rex', 'Tyrant Maw', 'فك الطاغية', 9, 2700, 4, { hpHead: 400, str: 9 }, 'rex', 'spikes', 'none'); HD('hd_bawsala', 'Bawsala Surveyor', 'خوذة البوصلة', 4, 900, 2, { hpHead: 210, det: 70 }, 'aviator', 'radar', 'ear');
HD('hd_shifa', 'Shifa Medic', 'خوذة الشفاء', 3, 700, 2, { hpHead: 220, repair: 0.25 }, 'round', 'siren', 'disc'); HD('hd_qatira', 'Qatira Stackhead', 'رأس القاطرة', 7, 1800, 3, { hpHead: 380, str: 6 }, 'barrel', 'stack', 'cyl'); HD('hd_ghawwas', 'Ghawwas Porthole', 'خوذة الغوّاص', 5, 1000, 2, { hpHead: 340, armor: 3 }, 'diver', 'none', 'cyl');
HD('hd_faris', 'Faris Greathelm', 'خوذة الفارس', 6, 1400, 3, { hpHead: 350, block: 0.05 }, 'knight', 'plume', 'none'); HD('hd_kawkab', 'Kawkab Observatory', 'مرصد الكوكب', 11, 3400, 6, { hpHead: 200, reg: 2, det: 60 }, 'orb', 'halo', 'none'); HD('hd_khanjar', 'Khanjar Shade', 'ظل الخنجر', 6, 1500, 3, { hpHead: 170, stealth: 0.1, crit: 0.03 }, 'ninja', 'blades', 'none');
HD('hd_burkan', 'Burkan Caldera', 'فوهة البركان', 8, 2200, 4, { hpHead: 380, str: 5 }, 'block', 'vent', 'none'); HD('hd_nawah', 'Nawah Radiant', 'خوذة النواة', 14, 6000, 5, { hpHead: 330, aim: 0.05, reg: 2 }, 'angular', 'crownhalo', 'wings');
P('face', 'fc_beard', 'Plate Beard', 'لحية معدنية', 2, 300, 1, 0.15, { hpHead: 50, str: 1 }, { t: 'beard' }); P('face', 'fc_fangs', 'Fang Guard', 'أنياب', 4, 700, 2, 0.12, { hpHead: 40, crit: 0.01 }, { t: 'fangs' }); P('face', 'fc_resp', 'Rebreather', 'كمّامة تنفّس', 3, 500, 1, 0.14, { cool: 3 }, { t: 'resp' }); P('face', 'fc_smile', 'Friendly Grin', 'ابتسامة', 1, 150, 0, 0.05, { hpHead: 20 }, { t: 'smile' }); P('face', 'fc_scarab', 'Scarab Plate', 'صفيحة الجعران', 6, 1200, 3, 0.15, { hpHead: 70, armor: 2 }, { t: 'scarab' }); P('face', 'fc_glass', 'Glass Faceshield', 'درع زجاجي', 5, 900, 2, 0.08, { aim: 0.03, shield: 15 }, { t: 'glass' });
P('optics', 'op_slit', 'Knight Slit', 'شق الفارس', 2, 350, 1, 0.05, { hpHead: 25 }, { t: 'slit' }); P('optics', 'op_round', 'Wide Eyes', 'عيون واسعة', 1, 150, 0, 0.05, { det: 15 }, { t: 'round' }); P('optics', 'op_angry', 'Predator Eyes', 'عيون المفترس', 4, 800, 2, 0.06, { crit: 0.015, aim: 0.02 }, { t: 'angry' }); P('optics', 'op_spider', 'Spider Cluster', 'عيون العنكبوت', 7, 1600, 3, 0.08, { det: 55, crit: 0.01 }, { t: 'spider' }); P('optics', 'op_x', 'Cross Reticle', 'عدسة متقاطعة', 9, 2300, 4, 0.08, { aim: 0.1 }, { t: 'x' });
P('sensor', 'sn_ears', 'Listening Ears', 'آذان استماع', 2, 350, 1, 0.08, { det: 30 }, { t: 'ears' }); P('sensor', 'sn_twin', 'Twin Masts', 'صاريان', 4, 700, 2, 0.12, { det: 45, aim: 0.01 }, { t: 'twin' }); P('sensor', 'sn_feather', 'Signal Feathers', 'ريش الإشارة', 6, 1300, 3, 0.1, { det: 40, fly: 0.03 }, { t: 'feather' }); P('sensor', 'sn_drone', 'Orbiting Eye', 'العين الدوّارة', 10, 2600, 4, 0.15, { det: 95 }, { t: 'drone' });
P('torso', 'to_cab', 'Hauler Cab', 'مقصورة الشاحنة', 3, 1000, 2, 5.4, { hpTorso: 780, hpCore: 410, str: 3 }, { t: 'std', w: 1.14, d: 1.12, m: 'cab' }); P('torso', 'to_turb', 'Turbine Heart', 'قلب التوربين', 5, 1500, 3, 3.6, { hpTorso: 560, hpCore: 360, reg: 2, fly: 0.05 }, { t: 'aero', w: 1, d: 1, m: 'turbine' }); P('torso', 'to_pride', 'Pride Breastplate', 'صدر الأسد', 6, 1900, 3, 4.6, { hpTorso: 720, hpCore: 400, str: 6 }, { t: 'heavy', w: 1.1, d: 1.08, m: 'lion' }); P('torso', 'to_ribs', 'Null Ribcage', 'القفص الصدري', 7, 2000, 3, 2.9, { hpTorso: 480, hpCore: 370, spd: 0.8, crit: 0.02 }, { t: 'slim', w: 0.92, d: 0.9, m: 'ribs' });
P('torso', 'to_knight', 'Royal Cuirass', 'درع الفروسية', 6, 1800, 3, 5, { hpTorso: 800, hpCore: 400, block: 0.05 }, { t: 'heavy', w: 1.06, d: 1.04, m: 'crest' }); P('torso', 'to_boiler', 'Iron Boiler', 'المرجل الحديدي', 8, 2400, 3, 6.8, { hpTorso: 980, hpCore: 470, str: 6, spd: -0.5 }, { t: 'siege', w: 1.22, d: 1.26, m: 'boiler' }); P('torso', 'to_scale', 'Dragonscale Hull', 'حراشف التنّين', 10, 3300, 4, 4.4, { hpTorso: 760, hpCore: 420, armor: 8, fly: 0.05 }, { t: 'aero', w: 1.06, d: 1.05, m: 'scales' }); P('torso', 'to_crystal', 'Prism Lattice', 'شبكة المنشور', 12, 4200, 6, 3.4, { hpTorso: 600, hpCore: 380, shield: 60, reg: 2 }, { t: 'slim', w: 1, d: 0.96, m: 'crystal' }); P('torso', 'to_star', 'Radiant Chassis', 'هيكل النواة', 14, 6500, 5, 4.2, { hpTorso: 820, hpCore: 480, reg: 3, armor: 6 }, { t: 'aero', w: 1.08, d: 1.06, m: 'radiant' });
P('plating', 'pl_scale', 'Layered Scales', 'حراشف متراكبة', 6, 1700, 3, 2.4, { armor: 34, cool: 2 }, { t: 5 }); P('plating', 'pl_spike', 'Spiked Plate', 'صفائح شوكية', 7, 2100, 3, 3.4, { armor: 38, str: 4 }, { t: 6 }); P('plating', 'pl_nano', 'Nano Weave', 'نسيج نانوي', 11, 3600, 4, 1.4, { armor: 40, repair: 0.2 }, { t: 7 });
P('core', 'co_ember', 'Ember Furnace', 'فرن الجمر', 5, 1400, 3, 1.1, { en: 130, reg: 17, str: 3 }, { c: 6 }); P('core', 'co_frost', 'Glacier Coil', 'ملف الجليد', 6, 1600, 3, 1, { en: 135, reg: 15, cool: 10 }, { c: 7 }); P('core', 'co_storm', 'Storm Dynamo', 'مولّد العاصفة', 8, 2400, 4, 0.9, { en: 125, reg: 22 }, { c: 8 }); P('core', 'co_heart', 'Radiant Heart', 'القلب المشع', 14, 6000, 5, 1.2, { en: 200, reg: 22, hpCore: 50 }, { c: 9 });
P('cooling', 'cl_grid', 'Heat Grid', 'شبكة حرارية', 3, 700, 1, 0.5, { cool: 24 }, { t: 4 }); P('cooling', 'cl_fins', 'Radiator Wings', 'أجنحة مشعّة', 7, 1800, 3, 0.7, { cool: 32 }, { t: 5 }); P('shieldgen', 'sg_twin', 'Twin Emitters', 'باعثان توأمان', 5, 1400, 2, 0.8, { shield: 200, shreg: 20 }, { t: 4 }); P('shieldgen', 'sg_aegis', 'Aegis Core', 'نواة الترس', 10, 3200, 4, 1.1, { shield: 300, shreg: 24 }, { t: 5 });
P('arm', 'ar_drill', 'Tunnel Drill', 'ذراع المثقاب', 4, 1000, 2, 2, { hpArm: 330, str: 16 }, { t: 'drill' }); P('arm', 'ar_saw', 'Rotary Saw', 'ذراع المنشار', 6, 1500, 3, 1.8, { hpArm: 290, str: 18, crit: 0.01 }, { t: 'saw' }); P('arm', 'ar_tread', 'Tread Bracer', 'ذراع الجنزير', 5, 1200, 2, 2.4, { hpArm: 420, str: 12 }, { t: 'tread' }); P('arm', 'ar_wing', 'Feather Bracer', 'ذراع الريش', 6, 1500, 3, 1, { hpArm: 230, str: 7, fly: 0.03, aim: 0.03 }, { t: 'wing' }); P('arm', 'ar_scale', 'Wyrm Claw', 'مخلب التنّين', 9, 2500, 4, 1.8, { hpArm: 360, str: 20, climb: 1 }, { t: 'scale' }); P('arm', 'ar_knight', 'Gauntlet Arm', 'ذراع القفاز', 5, 1300, 2, 1.9, { hpArm: 380, str: 13, block: 0.05 }, { t: 'knight' }); P('arm', 'ar_crystal', 'Prism Arm', 'ذراع المنشور', 11, 3200, 6, 1.2, { hpArm: 270, str: 9, aim: 0.05, crit: 0.01 }, { t: 'crystal' }); P('arm', 'ar_star', 'Radiant Arm', 'ذراع النواة', 13, 4600, 5, 1.6, { hpArm: 380, str: 16, aim: 0.05, stab: 0.1 }, { t: 'star' });
P('legs', 'lg_tread', 'Tread Boots', 'أرجل الجنزير', 5, 1400, 2, 5.2, { hpLegs: 820, spd: 12, acc: 30, jump: 12, load: 30, stab: 0.12 }, { t: 'tread' }); P('legs', 'lg_paw', 'Beast Haunches', 'أرجل المفترس', 6, 1700, 3, 2.8, { hpLegs: 460, spd: 16.5, acc: 48, jump: 21, load: 17, climb: 1 }, { t: 'paw' }); P('legs', 'lg_flare', 'Flared Greaves', 'أرجل واسعة', 3, 900, 1, 3.4, { hpLegs: 560, spd: 13.2, acc: 36, jump: 15, load: 20, climb: 1 }, { t: 'flare' }); P('legs', 'lg_knight', 'Sabaton Legs', 'أرجل الفارس', 6, 1700, 3, 3.8, { hpLegs: 700, spd: 14, acc: 36, jump: 15.5, load: 22, block: 0.03 }, { t: 'knight' }); P('legs', 'lg_rocket', 'Rocket Heels', 'كعوب صاروخية', 7, 2000, 3, 3, { hpLegs: 440, spd: 14.5, acc: 42, jump: 26, load: 18 }, { t: 'rocket' }); P('legs', 'lg_talon', 'Raptor Talons', 'مخالب الجارح', 8, 2200, 3, 2.4, { hpLegs: 410, spd: 17, acc: 50, jump: 22, load: 16 }, { t: 'talon' }); P('legs', 'lg_crystal', 'Prism Legs', 'أرجل المنشور', 11, 3300, 6, 2.6, { hpLegs: 480, spd: 17, acc: 50, jump: 19, load: 18, shield: 30 }, { t: 'crystal' }); P('legs', 'lg_star', 'Radiant Legs', 'أرجل النواة', 14, 5000, 5, 3.2, { hpLegs: 680, spd: 17, acc: 50, jump: 20, load: 24, climb: 1 }, { t: 'star' });
P('back', 'bk_cape', 'Marshal Cape', 'عباءة المارشال', 4, 1000, 2, 0.9, { hpBack: 300, armor: 3, block: 0.03 }, { t: 'cape' }); P('back', 'bk_wyrm', 'Wyrm Wings', 'أجنحة التنّين', 10, 3400, 4, 1.8, { hpBack: 240, jet: 52, fly: 1 }, { t: 'wyrm' }); P('back', 'bk_tail', 'Stinger Tail', 'ذيل العقرب', 6, 1700, 3, 1.4, { hpBack: 280, str: 8, crit: 0.02 }, { t: 'tail' }); P('back', 'bk_drones', 'Drone Rack', 'حاضنة المسيّرات', 7, 1900, 3, 1.3, { hpBack: 230, det: 60, repair: 0.2 }, { t: 'drones' }); P('back', 'bk_spikes', 'Spine Spikes', 'أشواك الظهر', 5, 1200, 2, 1.5, { hpBack: 400, armor: 4, str: 3 }, { t: 'spikes' }); P('back', 'bk_disc', 'Gravity Disc', 'قرص الجاذبية', 9, 2600, 4, 1, { hpBack: 210, jet: 60, reg: 2 }, { t: 'disc' }); P('back', 'bk_tanks', 'Twin Tanks', 'خزّانان', 3, 700, 1, 1.6, { hpBack: 260, en: 30, cool: 6 }, { t: 'tanks' }); P('back', 'bk_star', 'Radiant Wings', 'أجنحة النواة', 14, 6000, 5, 1.4, { hpBack: 280, jet: 60, fly: 1, reg: 2 }, { t: 'star' });
// vehicles and beasts
const FR = (id: string, en: string, ar: string, lvl: number, cost: number, rar: number, mass: number, s: StatMods, look: any) => P('frame', id, en, ar, lvl, cost, rar, mass, s, look);
FR('fr_muscle', 'Haddad Muscle', 'حدّاد الكلاسيكية', 2, 500, 1, 1.7, { tf: 0.95 }, { v: 'car', top: 65, acc: 28, turn: 2.1, grip: 5, armor: 4, shell: 'muscle' }); FR('fr_tank', 'Jabal Battle Tank', 'دبّابة الجبل', 5, 1700, 3, 4.2, { tf: 1.35, armor: 4 }, { v: 'car', top: 36, acc: 18, turn: 2.0, grip: 9, armor: 34, shell: 'tank', rough: 1 }); FR('fr_fire', 'Jamr Fire Engine', 'سيارة إطفاء الجمر', 4, 1100, 2, 3.2, { tf: 1.3, hpTorso: 60 }, { v: 'car', top: 48, acc: 18, turn: 1.7, grip: 7, armor: 14, shell: 'fire' }); FR('fr_medic', 'Shifa Response Van', 'إسعاف الشفاء', 3, 800, 1, 2.4, { tf: 1.05 }, { v: 'car', top: 56, acc: 22, turn: 2.0, grip: 7, armor: 8, shell: 'van' }); FR('fr_loco', 'Qatira Locomotive', 'قاطرة الحديد', 7, 2300, 3, 5, { tf: 1.45, hpTorso: 100 }, { v: 'car', top: 58, acc: 14, turn: 1.4, grip: 9, armor: 30, shell: 'loco' }); FR('fr_boat', 'Ghawwas Hydrofoil', 'زورق الغوّاص', 5, 1500, 2, 2, { tf: 1.1 }, { v: 'hover', top: 56, acc: 24, turn: 2.3, grip: 3, armor: 8, shell: 'boat', rough: 1 }); FR('fr_saucer', 'Kawkab Saucer', 'صحن الكوكب', 11, 4200, 6, 1.6, { tf: 0.9 }, { v: 'heli', top: 56, acc: 30, turn: 3, grip: 2, armor: 4, shell: 'saucer' }); FR('fr_stealth', 'Zalam Nightwing', 'جناح الظلام', 10, 3800, 4, 1.7, { tf: 1.05, stealth: 0.05 }, { v: 'jet', top: 96, acc: 32, turn: 1.8, grip: 3, armor: 0, shell: 'stealth' }); FR('fr_star', 'Nawah Starfighter', 'مركبة النواة', 14, 7000, 5, 1.8, { tf: 0.9 }, { v: 'jet', top: 104, acc: 36, turn: 2, grip: 3, armor: 6, shell: 'star' });
FR('fr_lion', 'Layth Pride Beast', 'وحش الليث', 4, 1300, 3, 2, { tf: 1.05, str: 4 }, { v: 'beast', top: 27, acc: 70, turn: 7, grip: 8, armor: 10, shell: 'lion', rough: 1 }); FR('fr_wolf', 'Dheeb Pack Beast', 'وحش الذيب', 5, 1500, 3, 1.6, { tf: 0.9 }, { v: 'beast', top: 31, acc: 80, turn: 8, grip: 8, armor: 2, shell: 'wolf', rough: 1 }); FR('fr_tiger', 'Namir Shadow Beast', 'وحش النمر', 6, 1700, 3, 1.7, { tf: 0.85, stealth: 0.05 }, { v: 'beast', top: 32, acc: 85, turn: 8, grip: 8, armor: 0, shell: 'tiger', rough: 1 }); FR('fr_rex', 'Tyrant Rex', 'الطاغية ركس', 9, 3200, 4, 3.6, { tf: 1.3, hpTorso: 120, str: 8 }, { v: 'beast', top: 23, acc: 50, turn: 5, grip: 8, armor: 24, shell: 'rex', rough: 1 }); FR('fr_scorpion', 'Aqrab Stinger', 'العقرب اللاسع', 5, 1500, 3, 2.2, { tf: 1.1, crit: 0.01 }, { v: 'beast', top: 25, acc: 75, turn: 7, grip: 9, armor: 18, shell: 'scorpion', rough: 1 }); FR('fr_dragon', 'Tinneen Wyrm', 'التنّين الطائر', 11, 4500, 4, 2.6, { tf: 1.2 }, { v: 'heli', top: 58, acc: 26, turn: 2.6, grip: 2, armor: 12, shell: 'dragon' }); FR('fr_falcon', 'Saqqar Great Falcon', 'الصقر الجارح', 7, 2400, 3, 1.4, { tf: 0.95 }, { v: 'jet', top: 78, acc: 32, turn: 2.6, grip: 3, armor: -2, shell: 'falcon' });

// ---- combat protocols (classes): passive in `s`, active ability in look.ab
P('protocol', 'pr_assault', 'Assault', 'اقتحام', 1, 0, 0, 0, { aim: 0.02, stab: 0.05 }, { ab: 'overdrive', cd: 24, dur: 6 });
P('protocol', 'pr_scout', 'Scout', 'كشّاف', 1, 0, 0, 0, { spd: 1.2, det: 50 }, { ab: 'pulse', cd: 20, dur: 7 });
P('protocol', 'pr_tank', 'Tank', 'دبّابة', 1, 0, 0, 0, { hpTorso: 90, armor: 4 }, { ab: 'bastion', cd: 26, dur: 5 });
P('protocol', 'pr_support', 'Support', 'إسناد', 2, 500, 1, 0, { repair: 0.5, shreg: 4 }, { ab: 'mend', cd: 22, dur: 0 });
P('protocol', 'pr_sniper', 'Sniper', 'قنّاص', 3, 700, 1, 0, { aim: 0.08, crit: 0.03 }, { ab: 'focus', cd: 22, dur: 6 });
P('protocol', 'pr_heavy', 'Heavy Assault', 'اقتحام ثقيل', 4, 900, 2, 0, { stab: 0.12, hpTorso: 40 }, { ab: 'barrage', cd: 28, dur: 0 });
P('protocol', 'pr_engineer', 'Engineer', 'مهندس', 5, 1100, 2, 0, { repair: 0.8, en: 15 }, { ab: 'turret', cd: 34, dur: 25 });
P('protocol', 'pr_aerial', 'Aerial Combat', 'قتال جوي', 6, 1300, 2, 0, { fly: 0.15, jet: 6 }, { ab: 'updraft', cd: 20, dur: 6 });
P('protocol', 'pr_stealth', 'Stealth', 'تخفٍّ', 7, 1600, 3, 0, { stealth: 0.12, crit: 0.02 }, { ab: 'cloak', cd: 26, dur: 8 });
P('protocol', 'pr_exp', 'Experimental', 'تجريبي', 10, 3000, 6, 0, { reg: 2 }, { ab: 'well', cd: 30, dur: 5 });

P('protocol', 'pr_pyro', 'Pyromancer', 'مشعل النار', 4, 900, 2, 0, { cool: 6 }, { ab: 'firestorm', cd: 24, dur: 4 }); P('protocol', 'pr_cryo', 'Cryo Warden', 'حارس الجليد', 5, 1100, 2, 0, { cool: 8 }, { ab: 'frost', cd: 24, dur: 0 }); P('protocol', 'pr_breaker', 'Earthbreaker', 'محطّم الأرض', 4, 1000, 2, 0, { str: 8 }, { ab: 'slam', cd: 18, dur: 0 }); P('protocol', 'pr_blink', 'Phase Runner', 'عابر الطور', 6, 1400, 3, 0, { spd: 0.8 }, { ab: 'blink', cd: 9, dur: 0 }); P('protocol', 'pr_swarm', 'Swarm Keeper', 'راعي السرب', 7, 1700, 3, 0, { det: 30 }, { ab: 'drones', cd: 30, dur: 18 });
P('protocol', 'pr_leech', 'Leech', 'ماصّ الطاقة', 7, 1700, 3, 0, { crit: 0.02 }, { ab: 'leech', cd: 26, dur: 7 }); P('protocol', 'pr_beast', 'Berserker', 'الثائر', 5, 1200, 2, 0, { str: 6, spd: 0.4 }, { ab: 'rage', cd: 26, dur: 8 }); P('protocol', 'pr_strike', 'Strike Caller', 'منادي القصف', 8, 2000, 3, 0, { det: 40 }, { ab: 'airstrike', cd: 32, dur: 0 }); P('protocol', 'pr_emp', 'Disruptor', 'المشوّش', 8, 2000, 3, 0, { reg: 1.5 }, { ab: 'emp', cd: 28, dur: 0 }); P('protocol', 'pr_dome', 'Bulwark Keeper', 'حامي القبة', 6, 1500, 2, 0, { shreg: 4, armor: 3 }, { ab: 'dome', cd: 30, dur: 9 });

export const PARTS: Record<string, Part> = Object.fromEntries(L.map(p => [p.id, p]));
export const PARTS_BY: Record<string, Part[]> = {};
for (const p of L) (PARTS_BY[p.kind] ??= []).push(p);
export const STARTER_PARTS = L.filter(p => p.cost === 0).map(p => p.id);

export const ABILITY: Record<string, { n: T2; d: T2 }> = {
  overdrive: { n: ['Overdrive', 'تسارع الإطلاق'], d: ['+35% fire rate', '+35٪ سرعة إطلاق'] },
  pulse: { n: ['Sensor Pulse', 'نبضة استشعار'], d: ['Reveals enemies within 260 m', 'تكشف الأعداء ضمن 260 م'] },
  bastion: { n: ['Bastion', 'وضع الحصن'], d: ['-55% damage taken, slower', '-55٪ ضرر مع بطء'] },
  mend: { n: ['Repair Wave', 'موجة إصلاح'], d: ['Repairs you and allies nearby', 'تصلحك وتصلح الحلفاء حولك'] },
  focus: { n: ['Dead Calm', 'سكون القنّاص'], d: ['No spread, +25% penetration', 'بلا تشتّت و+25٪ اختراق'] },
  barrage: { n: ['Barrage', 'وابل'], d: ['Six guided rockets', 'ستة صواريخ موجّهة'] },
  turret: { n: ['Sentry', 'برج حراسة'], d: ['Deploys an auto-turret', 'ينشر برجًا آليًا'] },
  updraft: { n: ['Updraft', 'دفع صاعد'], d: ['Launch up, free jets', 'اندفاع لأعلى ونفّاث مجاني'] },
  cloak: { n: ['Cloak', 'تمويه'], d: ['Invisible until you attack', 'اختفاء حتى تهاجم'] },
  firestorm: { n: ['Firestorm', 'عاصفة نار'], d: ['A ring of fire burns everyone near you', 'حلقة نار تحرق كل من حولك'] }, frost: { n: ['Frost Nova', 'انفجار الجليد'], d: ['Freezes enemies within 24 m', 'يجمّد الأعداء ضمن 24 م'] }, slam: { n: ['Ground Slam', 'زلزال'], d: ['Leap and shatter the ground', 'قفزة تهشّم الأرض'] }, blink: { n: ['Phase Blink', 'انتقال خاطف'], d: ['Teleport 26 m forward', 'انتقال 26 م للأمام'] }, drones: { n: ['Drone Swarm', 'سرب المسيّرات'], d: ['Two drones fight beside you', 'مسيّرتان تقاتلان معك'] },
  leech: { n: ['Energy Leech', 'امتصاص'], d: ['30% of your damage repairs you', '30٪ من ضررك يصلحك'] }, rage: { n: ['Rage', 'هيجان'], d: ['+60% melee, +20% speed', '+60٪ التحام و+20٪ سرعة'] }, airstrike: { n: ['Airstrike', 'قصف جوي'], d: ['Bombs rain where you aim', 'قنابل تنهال حيث تصوّب'] }, emp: { n: ['EMP Pulse', 'نبضة مشوّشة'], d: ['Disables weapons and shields nearby', 'تعطّل أسلحة ودروع من حولك'] }, dome: { n: ['Shield Dome', 'قبة الدرع'], d: ['A dome absorbs fire for your team', 'قبة تمتص النيران عن فريقك'] },
  well: { n: ['Gravity Well', 'بئر الجاذبية'], d: ['Drags enemies in', 'يسحب الأعداء نحوه'] },
};
