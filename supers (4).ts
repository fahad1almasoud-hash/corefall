/** What makes every character and every weapon its own: super powers, elements (particles, colours) and weapon traits. Names only; behaviour is in server/supers.ts, looks in client/render/superfx.ts. */
import type { T2 } from './parts.ts';
export type Aura = 'rise' | 'spark' | 'orbit' | 'fall' | 'mist' | 'dust' | 'bubble' | 'flutter' | 'rune' | 'steam';
export interface Super { n: T2; d: T2; e: string; c1: [number, number, number]; c2: [number, number, number]; aura: Aura; dur: number }
type C = [number, number, number];
const S = (e: string, en: string, ar: string, den: string, dar: string, aura: Aura, c1: C, c2: C, dur = 0): Super => ({ e, n: [en, ar], d: [den, dar], aura, c1, c2, dur });
export const SUPERS: Record<string, Super> = {
  tariq: S('🌪️', 'Sandstorm', 'عاصفة الرمل', 'A walking storm that drags enemies in', 'عاصفة تمشي وتسحب الأعداء', 'dust', [1, 0.72, 0.35], [0.6, 0.42, 0.2]),
  barq: S('⚡', 'Sky Lightning', 'صواعق السماء', 'Lightning strikes eight enemies in a row', 'صواعق تضرب ثمانية أعداء بالتتابع', 'spark', [0.4, 0.85, 1.3], [1.3, 1.1, 0.4]),
  dira: S('🛡️', 'Great Wall', 'السور العظيم', 'A wall of light shoves enemies and shields friends', 'سور من نور يدفع الأعداء ويحمي أصحابك', 'rune', [0.35, 0.75, 1.3], [0.9, 1, 1.1]),
  layth: S('🦁', 'King’s Roar', 'زئير الملك', 'Everyone in front freezes in fear', 'يتجمد الأعداء من الخوف', 'dust', [1.2, 0.75, 0.2], [1, 0.4, 0.1], 7),
  shifa: S('💚', 'Healing Rain', 'مطر الشفاء', 'Heals and wakes every friend around', 'يعالج كل أصحابك وينعشهم', 'bubble', [0.35, 1.2, 0.7], [0.9, 1.1, 1]),
  saqqar: S('🦅', 'Falcon Flight', 'سرب الصقور', 'Ten light falcons hunt your enemies', 'عشرة صقور من ضوء تطارد الأعداء', 'flutter', [1.1, 0.7, 0.3], [0.9, 0.8, 0.6]),
  jamr: S('🔥', 'Fire Rings', 'حلقات النار', 'Three rings of fire spread out', 'ثلاث حلقات نار تتوسع حولك', 'rise', [1.4, 0.45, 0.1], [1.3, 0.9, 0.2]),
  mitraqa: S('🔨', 'Earth Splitter', 'شقّ الأرض', 'Rock spikes race along the ground', 'صخور تنفجر من الأرض أمامك', 'dust', [1, 0.6, 0.2], [0.6, 0.55, 0.5]),
  najma: S('⭐', 'Star Beam', 'شعاع النجمة', 'One huge beam goes through everything', 'شعاع ضخم يخترق كل شيء', 'orbit', [1.3, 0.5, 1.1], [1.2, 1.1, 0.7]),
  haddad: S('⚒️', 'Falling Anvil', 'السندان الساقط', 'A giant hot anvil drops from the sky', 'سندان ملتهب عملاق يسقط من السماء', 'spark', [1.4, 0.6, 0.2], [0.9, 0.35, 0.1]),
  dheeb: S('🐺', 'The Pack', 'القطيع', 'Three wolves fight beside you', 'ثلاثة ذئاب تقاتل معك', 'mist', [0.5, 0.8, 1.2], [0.75, 0.8, 0.9], 14),
  raad: S('🥁', 'Thunder Drums', 'طبول الرعد', 'Four beats, each one wider', 'أربع ضربات كل واحدة أوسع', 'spark', [1.2, 0.95, 0.35], [0.4, 0.6, 1.2]),
  bawsala: S('🏰', 'Instant Fortress', 'قلعة فورية', 'Three turrets rise around you', 'ثلاثة أبراج تطلع حولك', 'rune', [1.2, 0.6, 0.2], [0.3, 1, 0.9], 14),
  aqrab: S('🦂', 'Poison Cloud', 'سحابة السم', 'A green cloud that stays and stings', 'سحابة خضراء تبقى وتلسع', 'mist', [0.6, 1.3, 0.2], [0.35, 0.7, 0.15]),
  jabal: S('🗿', 'Mountain Skin', 'جسم الجبل', 'Nothing can hurt you, attackers hurt themselves', 'لا شيء يؤذيك ومن يهاجمك يتأذى', 'dust', [0.75, 0.7, 0.55], [1, 0.7, 0.3], 8),
  ghawwas: S('🌊', 'Giant Wave', 'الموجة العملاقة', 'A wall of water sweeps them away', 'جدار ماء يجرف الأعداء', 'bubble', [0.2, 0.7, 1.2], [0.7, 1, 1.2]),
  isar: S('🌀', 'Tornado', 'الإعصار', 'Enemies fly up into the air', 'يطير الأعداء في الهواء', 'steam', [0.75, 0.9, 1], [1, 0.6, 0.3]),
  faris: S('⚔️', 'Ring of Swords', 'حلقة السيوف', 'Swords of light circle around you', 'سيوف من نور تدور حولك', 'orbit', [1.3, 1.15, 0.6], [1.1, 1.1, 1.2], 8),
  namir: S('🐯', 'Shadow Pounce', 'وثبة الظل', 'Jumps between five enemies', 'يقفز بين خمسة أعداء', 'mist', [1.3, 0.55, 0.12], [0.35, 1.1, 0.5]),
  khanjar: S('🗡️', 'Dagger Fan', 'مروحة الخناجر', 'Vanish and throw twenty daggers', 'يختفي ويرمي عشرين خنجرًا', 'mist', [0.25, 1.2, 0.75], [0.1, 0.35, 0.25], 4),
  shihab: S('☄️', 'Comet Dash', 'انطلاقة المذنّب', 'Become a comet and crash into them', 'تتحول إلى مذنّب وتصطدم بهم', 'rise', [0.35, 0.8, 1.4], [1.4, 0.4, 0.2]),
  sarab: S('🪞', 'Mirror Copies', 'النسخ الوهمية', 'Three copies fool enemies, then burst', 'ثلاث نسخ تخدع الأعداء ثم تنفجر', 'flutter', [0.4, 1.2, 1.1], [1.1, 1, 0.8], 7),
  thalj: S('❄️', 'Ice Age', 'العصر الجليدي', 'Everything around you freezes solid', 'كل ما حولك يتجمد', 'fall', [0.6, 0.95, 1.3], [1, 1.1, 1.2]),
  qatira: S('🚂', 'Ghost Train', 'القطار الشبح', 'A train thunders through', 'قطار يدهس كل ما أمامك', 'steam', [0.8, 0.8, 0.8], [1.3, 0.55, 0.15]),
  burkan: S('🌋', 'Eruption', 'ثوران البركان', 'Lava bombs rain all around', 'قنابل حمم تمطر حولك', 'rise', [1.4, 0.35, 0.05], [0.4, 0.25, 0.2]),
  rex: S('🦖', 'Tyrant Stomp', 'دهسة الطاغية', 'Three stomps that throw everyone, and heal you', 'ثلاث دهسات ترمي الجميع وتعالجك', 'dust', [0.65, 1, 0.3], [0.9, 0.7, 0.35]),
  zalam: S('🕳️', 'Black Hole', 'الثقب الأسود', 'Swallows them, then explodes', 'يبتلع الأعداء ثم ينفجر', 'mist', [0.7, 0.25, 1.3], [0.2, 0.05, 0.4]),
  kawkab: S('🛸', 'Abduction', 'شعاع الخطف', 'A saucer lifts enemies and drops them', 'صحن طائر يرفع الأعداء ثم يرميهم', 'orbit', [0.45, 1.3, 0.85], [0.7, 0.5, 1.2]),
  tinneen: S('🐉', 'Dragon Breath', 'نَفَس التنين', 'Five seconds of dragon fire wherever you look', 'نار تنين خمس ثوانٍ حيث تنظر', 'rise', [1.4, 0.65, 0.1], [1.1, 0.12, 0.08], 5),
  nawah: S('☀️', 'Second Sun', 'الشمس الثانية', 'A sun rises, burns enemies and heals friends', 'شمس تشرق فتحرق الأعداء وتعالج أصحابك', 'orbit', [1.4, 1.1, 0.45], [1.3, 1.25, 1]),
};
export const superOf = (hero?: string): Super => SUPERS[hero ?? ''] ?? SUPERS.tariq;
/** One line per weapon: what it does that no other weapon does. `c` is its own light colour. */
export const TRAITS: Record<string, { n: T2; e: string; c: C }> = {
  w_erifle: { e: '⚡', n: ['Every sixth hit is a lightning spark', 'كل سادس إصابة شرارة برق'], c: [0.35, 0.85, 1] }, w_hmg: { e: '💥', n: ['Every tenth hit explodes', 'كل عاشر إصابة تنفجر'], c: [1, 0.72, 0.32] },
  w_plasma: { e: '🟢', n: ['Leaves a burning green pool', 'يترك بركة خضراء حارقة'], c: [0.45, 1, 0.45] }, w_laser: { e: '📈', n: ['Gets stronger the longer it touches', 'يقوى كلما طال تركيزه'], c: [1, 0.22, 0.16] },
  w_sniper: { e: '➡️', n: ['Goes through three enemies', 'تخترق ثلاثة أعداء'], c: [0.8, 0.6, 1] }, w_shotgun: { e: '💨', n: ['Blows close enemies back', 'تدفع القريبين بعيدًا'], c: [1, 0.6, 0.2] },
  w_dual: { e: '↪️', n: ['Bullets bounce to a second enemy', 'الرصاص يرتد إلى عدو ثانٍ'], c: [0.5, 1, 0.9] }, w_rocket: { e: '🎆', n: ['Splits into four small bombs', 'ينقسم إلى أربع قنابل صغيرة'], c: [1, 0.5, 0.2] },
  w_missile: { e: '🐝', n: ['Curving swarm that chases', 'سرب ينحني ويطارد'], c: [1, 0.8, 0.3] }, w_shcannon: { e: '⬆️', n: ['Throws enemies into the air', 'يرمي الأعداء في الهواء'], c: [1, 0.85, 0.5] },
  w_autocan: { e: '👁️', n: ['Marks enemies, then hits them harder', 'يكشف العدو ثم يضربه أقوى'], c: [1, 0.9, 0.6] }, w_lance: { e: '📌', n: ['Pins the enemy in place', 'يثبّت العدو في مكانه'], c: [0.9, 0.95, 1] },
  w_arc: { e: '🔗', n: ['Lightning jumps between enemies', 'برق يقفز بين الأعداء'], c: [0.55, 0.75, 1] }, w_singular: { e: '🕳️', n: ['Opens a small black hole', 'يفتح ثقبًا أسود صغيرًا'], c: [0.7, 0.25, 1] },
  w_flame: { e: '🔥', n: ['Sets the ground on fire', 'يشعل الأرض'], c: [1, 0.5, 0.12] }, w_cryo: { e: '🧊', n: ['Freezes enemies into ice', 'يجمّد الأعداء تمامًا'], c: [0.5, 0.88, 1] },
  w_gatling: { e: '🏜️', n: ['A storm of bullets that slows', 'عاصفة رصاص تبطئ'], c: [1, 0.85, 0.45] }, w_grenade: { e: '🏀', n: ['Bounces twice before exploding', 'تنطّ مرتين قبل الانفجار'], c: [0.8, 1, 0.35] },
  w_burst: { e: '🛡️', n: ['Every hit refills your shield', 'كل إصابة تملأ درعك'], c: [0.4, 0.65, 1] }, w_rail: { e: '☄️', n: ['Goes through all and explodes at the end', 'يخترق الجميع وينفجر في النهاية'], c: [0.5, 0.9, 1.2] },
  w_sonic: { e: '🔊', n: ['A sound wave that throws enemies', 'موجة صوت ترمي الأعداء'], c: [0.75, 1, 0.8] }, w_disc: { e: '🥏', n: ['The disc jumps to three enemies', 'القرص يقفز إلى ثلاثة أعداء'], c: [0.5, 1, 0.75] },
  w_crossbow: { e: '🌩️', n: ['Calls lightning on the target', 'ينزل صاعقة على الهدف'], c: [0.45, 0.7, 1.2] }, w_shlaser: { e: '🎯', n: ['Double damage on weak enemies', 'ضرر مضاعف على العدو الضعيف'], c: [1, 0.3, 0.6] },
  w_mortar: { e: '🌋', n: ['Leaves a lava pool', 'يترك بركة حمم'], c: [1, 0.35, 0.08] }, w_quad: { e: '🧨', n: ['Rockets that set enemies on fire', 'صواريخ تشعل الأعداء'], c: [1, 0.42, 0.3] },
  w_tesla: { e: '🔋', n: ['Steals energy for your shield', 'يسرق الطاقة لدرعك'], c: [0.7, 0.6, 1.2] }, w_radiant: { e: '💛', n: ['Hits heal you', 'إصاباته تعالجك'], c: [1, 0.86, 0.45] },
  m_sword: { e: '🌙', n: ['Third strike throws a light wave', 'الضربة الثالثة ترمي موجة ضوء'], c: [0.4, 0.9, 1.3] }, m_blade: { e: '🩸', n: ['Cuts keep hurting', 'جرحه يستمر'], c: [0.9, 0.95, 1] },
  m_axe: { e: '💪', n: ['Hits give you health', 'ضرباته تعطيك صحة'], c: [1.1, 0.4, 0.2] }, m_hammer: { e: '🌍', n: ['Strong strikes shake the ground', 'ضربته القوية تهز الأرض'], c: [1.2, 0.75, 0.3] },
  m_khanjar: { e: '🌑', n: ['Triple damage from behind', 'ثلاثة أضعاف الضرر من الخلف'], c: [0.35, 1.1, 0.7] }, m_spear: { e: '🏹', n: ['Dashes far forward', 'يندفع بك إلى الأمام'], c: [0.95, 0.9, 0.7] },
  m_saw: { e: '⚙️', n: ['Shreds shields', 'يمزّق الدروع'], c: [1.3, 0.8, 0.25] }, m_scythe: { e: '🧲', n: ['Pulls enemies to you', 'يسحب الأعداء إليك'], c: [0.75, 0.3, 1.2] },
  m_flamesword: { e: '🔥', n: ['Third strike throws a fire wave', 'الضربة الثالثة ترمي موجة نار'], c: [1.3, 0.5, 0.1] }, m_mace: { e: '💫', n: ['Makes enemies dizzy', 'تدوّخ الأعداء'], c: [1, 0.9, 0.5] },
  m_radiant: { e: '🌟', n: ['Throws suns and heals you', 'يرمي شموسًا ويعالجك'], c: [1.3, 1.1, 0.5] }, s_shield: { e: '🤜', n: ['Bash pushes enemies away', 'دفعته تبعد الأعداء'], c: [0.4, 0.8, 1.2] }, s_tower: { e: '🧱', n: ['Bash refills your shield', 'دفعته تملأ درعك'], c: [0.9, 0.85, 0.7] },
};
/** Two friends firing their supers together within this many seconds set off a joint blast. */
export const DUO = 6;
export const EMOTES: [string, T2][] = [['👋', ['Wave', 'سلام']], ['💃', ['Dance', 'رقصة']], ['💪', ['Flex', 'استعراض']], ['🌀', ['Spin', 'دوران']], ['🎉', ['Cheer', 'فرحة']]];
