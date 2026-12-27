/** Actions first, devices second: keyboard+mouse, touch and gamepads all feed the same action set. */
import { B } from '../shared/move.ts'; import { t } from './i18n.ts'; import { ico } from './ui/icons.ts'; import { wrap } from '../shared/math.ts';
export const KEYS: Record<string, string> = { KeyW: 'fwd', ArrowUp: 'fwd', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', KeyD: 'right', ArrowLeft: 'lookL', ArrowRight: 'lookR', Space: 'jump', ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyQ: 'fireL', KeyE: 'fireS', KeyF: 'use', KeyV: 'morph', KeyC: 'block', KeyX: 'heavy', KeyZ: 'dodge', KeyR: 'reload', KeyG: 'ability', KeyH: 'repair', KeyT: 'super' };
const BIT: Record<string, number> = { fwd: B.F, back: B.Bk, left: B.L, right: B.R, jump: B.jump, sprint: B.sprint, fireR: B.fireR, fireL: B.fireL, fireS: B.fireS, aim: B.aim, heavy: B.heavy, block: B.block | B.down, morph: B.morph, reload: B.reload, ability: B.ability, use: B.use, dodge: B.dodge, repair: B.repair, melee: B.melee, super: B.super };
/** One finger: what it is holding. */
interface Finger { k: 'stick' | 'look' | 'btn' | 'ctx' | 'none'; id: string; x: number; y: number; /** was steering when the controls were let go for it */ steer?: boolean }
/** What the on-screen controls need to know to show only what is useful right now. */
export interface PadState { veh: boolean; kind: string; fly: boolean; beast: boolean; yaw: number; L: string | null; R: string | null; sup: number; supE: string; kid: boolean; S: boolean; shield: boolean; ammo: (string | number)[]; rel: number[]; cd: number; hurt: boolean; near: boolean; dead: boolean; spec: boolean; ctx: { id: string; label: string; icon: string; hold?: boolean } | null; zoom: boolean; paused: boolean }
export const isTouch = () => { try { return matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(any-pointer:fine)').matches); } catch { return 'ontouchstart' in window; } };
export class InputMgr {
  act = new Set<string>(); private pulse = new Map<string, number>(); yaw = 0; pitch = 0; sens = 1; enabled = false; locked = false; touch = false; lastLook = 0; zoom = 1; private tap: Record<string, number> = {}; onKey: (code: string, e: KeyboardEvent) => boolean = () => false; /** Fingers on the glass by browser id. iOS numbers them from a random start, so ids can be negative: never compare them with 0. */ private touches = new Map<number, Finger>(); private stick = { x: 0, y: 0, on: false, ox: 0, oy: 0 }; pad: HTMLElement | null = null; free = false; lockFail = false; invert = false; private aimToggle = false; ex = 0.5; ey = 0.5; st: PadState | null = null; mini: (x: number, y: number) => boolean = () => false; private tbs = new Map<string, HTMLElement>(); private ctx!: HTMLElement;
  constructor(private cv: HTMLElement) {
    addEventListener('keydown', e => { if ((e.target as HTMLElement)?.tagName === 'INPUT') return; if (this.onKey(e.code, e)) { e.preventDefault(); return; } if (!this.enabled) return; const a = KEYS[e.code]; if (a) { e.preventDefault(); if (!e.repeat) { const n = performance.now(); if (['fwd', 'back', 'left', 'right'].includes(a)) { if (n - (this.tap[a] ?? 0) < 230) this.pulse.set('dodge', 0.1); this.tap[a] = n; } } this.act.add(a); } }); addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) this.act.delete(a); }); addEventListener('blur', () => this.act.clear());
    cv.addEventListener('mousedown', e => { if (!this.enabled || this.touch) return; if (!this.locked) this.lock(); this.act.add(e.button === 0 ? 'fireR' : e.button === 2 ? 'aim' : 'melee'); e.preventDefault(); }); addEventListener('mouseup', e => this.act.delete(e.button === 0 ? 'fireR' : e.button === 2 ? 'aim' : 'melee')); addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === cv; if (this.locked) this.lockFail = false; if (!this.locked) { this.act.clear(); if (this.enabled && !this.free && !this.lockFail) this.onKey('PointerLost', null as any); } });
    document.addEventListener('pointerlockerror', () => (this.lockFail = true)); addEventListener('mousemove', e => { if (!this.enabled || this.touch) return; this.ex = e.clientX / innerWidth; this.ey = e.clientY / innerHeight; if (this.locked || this.lockFail) this.turn(e.movementX, e.movementY); });
    const on = () => { if (!this.touch) { this.touch = true; document.body.classList.add('touch'); if (this.enabled) this.buildTouch(); } }; if (isTouch()) on(); addEventListener('touchstart', on, { passive: true, once: true });
  }
  lock() { if (this.touch || this.locked) return; try { const p = (this.cv as any).requestPointerLock?.({ unadjustedMovement: false }); if (p?.catch) p.catch(() => (this.lockFail = true)); if (!this.cv.requestPointerLock) this.lockFail = true; } catch { this.lockFail = true; } }
  unlock() { this.free = true; if (document.pointerLockElement) document.exitPointerLock(); setTimeout(() => (this.free = false), 60); }
  turn(dx: number, dy: number, k = 0.0022) { if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return; const s = k * this.sens / this.zoom; this.yaw -= dx * s; this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dy * s * (this.invert ? -1 : 1))); this.lastLook = performance.now(); }
  hit(a: string) { this.pulse.set(a, 0.12); }
  buttons(dt: number): number {
    let b = 0; for (const a of this.act) b |= BIT[a] ?? 0; for (const [a, v] of this.pulse) { b |= BIT[a] ?? 0; if (v - dt <= 0) this.pulse.delete(a); else this.pulse.set(a, v - dt); } if (this.act.has('lookL')) this.turn(-9, 0); if (this.act.has('lookR')) this.turn(9, 0);
    if (this.lockFail && this.enabled && !this.touch) { const e = this.ex - 0.5; if (Math.abs(e) > 0.42) this.turn(Math.sign(e) * 10, 0); }
    if (this.stick.on) { const { x, y } = this.stick, l = Math.hypot(x, y), S = this.st; if (l > 0.26) { if (S?.veh && !S.beast && !S.fly) { // cars go where the thumb points, relative to the camera
          const d = wrap(this.yaw - Math.atan2(x, -y) - S.yaw), a = Math.abs(d); if (a > 2.5) { b |= B.Bk; if (a < 3.05) b |= d > 0 ? B.R : B.L; } else { b |= B.F; if (a > 0.07) b |= d > 0 ? B.L : B.R; } } else { const q = Math.abs(x) / l, w = Math.abs(y) / l; if (y < 0 && w > 0.38) b |= B.F; if (y > 0 && w > 0.38) b |= B.Bk; if (x < 0 && q > 0.38) b |= B.L; if (x > 0 && q > 0.38) b |= B.R; } if (l > 0.97 && y < -0.3) b |= B.sprint; } } if (this.aimToggle) b |= B.aim;
    for (const g of navigator.getGamepads?.() ?? []) { if (!g) continue; const z = (v: number) => (Math.abs(v) > 0.25 ? v : 0), P = (i: number) => g.buttons[i]?.pressed; if (z(g.axes[1]) < 0) b |= B.F; if (z(g.axes[1]) > 0) b |= B.Bk; if (z(g.axes[0]) < 0) b |= B.L; if (z(g.axes[0]) > 0) b |= B.R; if (z(g.axes[2]) || z(g.axes[3])) this.turn(z(g.axes[2]) * 14, z(g.axes[3]) * 9); if (P(7)) b |= B.fireR; if (P(6)) b |= B.aim; if (P(5)) b |= B.fireS; if (P(4)) b |= B.fireL; if (P(0)) b |= B.jump; if (P(1)) b |= B.dodge; if (P(2)) b |= B.reload | B.use; if (P(3)) b |= B.morph; if (P(10)) b |= B.sprint; if (P(11)) b |= B.heavy; if (P(12)) b |= B.ability; if (P(13)) b |= B.repair; if (P(14)) b |= B.block | B.down; } return b;
  }
  private lit(e: HTMLElement | undefined, on: boolean) { e?.classList.toggle('on', on); }
  /** A finger landed on a button. */
  private press(id: string) {
    const e = this.tbs.get(id), a = this.acts.get(id); if (!e || !a) return; if (id === 'am') { this.aimToggle = !this.aimToggle; this.lit(e, this.aimToggle); return; }
    this.lit(e, true); if (a[0] === '!') this.onKey(a.slice(1), null as any); else { this.act.add(a); this.pulse.set(a, 0.09); this.pressed(a); }
  }
  /** Told about every action button, so the game can explain itself when an attack cannot work right now. */
  pressed: (a: string) => void = () => {};
  /** The finger has gone, whatever way it went: let go of exactly what it was holding. */
  private lift(id: number) {
    const f = this.touches.get(id); if (!f) return; this.touches.delete(id);
    if (f.k === 'stick') { this.stick.on = false; this.stick.x = this.stick.y = 0; this.knob(null); }
    else if (f.k === 'ctx') { this.act.delete('use'); this.lit(this.ctx, false); }
    else if (f.k === 'btn' && ![...this.touches.values()].some(q => q.k === 'btn' && q.id === f.id)) { const a = this.acts.get(f.id); if (a && a[0] !== '!') this.act.delete(a); if (f.id !== 'am') this.lit(this.tbs.get(f.id), false); }
  }
  /** The list of fingers the browser says are down is the truth. Anything we still hold that is not in it was lost (a call, a system gesture, a removed element) and is released, so nothing can stay stuck. */
  private settle(l: TouchList) { const live = new Set<number>(); for (let i = 0; i < l.length; i++) live.add(l[i].identifier); for (const id of [...this.touches.keys()]) if (!live.has(id)) this.lift(id); }
  private knob(m: { x: number; y: number; R: number } | null) {
    const st = this.pad?.querySelector('.stk') as HTMLElement | null, kn = st?.firstChild as HTMLElement | null; if (!st || !kn) return;
    if (!m) { kn.style.transform = ''; st.classList.remove('on', 'max'); st.style.left = st.style.top = ''; return; }
    st.classList.add('on'); st.style.left = this.stick.ox + 'px'; st.style.top = this.stick.oy + 'px'; st.classList.toggle('max', Math.hypot(m.x, m.y) > 0.97 && m.y < -0.3); kn.style.transform = `translate(${m.x * m.R * 0.8}px,${m.y * m.R * 0.8}px)`;
  }
  private acts = new Map<string, string>();
  buildTouch() {
    if (this.pad) return; const p = this.pad = document.createElement('div'); p.className = 'pad'; p.innerHTML = '<div class="stk"><i></i></div>'; this.tbs.clear(); this.acts.clear(); this.sig = '';
    const mk = (id: string, a: string, icon: string, name: string) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'tb t-' + id; e.dataset.b = id; e.setAttribute('aria-label', name); e.innerHTML = ico(icon) + '<b></b>'; p.appendChild(e); this.tbs.set(id, e); this.acts.set(id, a); };
    mk('fire', 'fireR', 'fire', t('Fire', 'أطلق')); mk('fl', 'fireL', 'gun', t('Left weapon', 'سلاح اليسار')); mk('fs', 'fireS', 'pod', t('Shoulder weapons', 'أسلحة الكتف')); mk('jp', 'jump', 'jump', t('Jump', 'اقفز')); mk('dn', 'block', 'down', t('Descend', 'انزل')); mk('mf', 'morph', 'car', t('Transform', 'تحوّل')); mk('sp', 'sprint', 'boost', t('Boost', 'اندفع')); mk('dg', 'dodge', 'dodge', t('Dodge', 'تفادَ')); mk('hv', 'heavy', 'heavy', t('Heavy strike', 'ضربة قوية')); mk('bl', 'block', 'block', t('Block', 'صدّ')); mk('ab', 'ability', 'ability', t('Ability', 'القدرة')); mk('su', 'super', 'star', t('Super power', 'القوة الخارقة')); mk('em', '!Emote', 'emote', t('Moves', 'حركات')); mk('rp', 'repair', 'repair', t('Repair', 'أصلح')); mk('am', 'aim', 'aim', t('Zoom', 'قرّب')); mk('mn', '!Escape', 'menu', t('Menu', 'القائمة')); mk('ms', '!KeyJ', 'flag', t('Missions', 'المهمات')); mk('ct', '!Enter', 'chat', t('Chat', 'محادثة')); mk('mp', '!KeyM', 'map', t('Map', 'الخريطة')); this.lit(this.tbs.get('am'), this.aimToggle);
    const c = this.ctx = document.createElement('button'); c.type = 'button'; c.className = 'ctx'; p.appendChild(c);
    // Everything goes through one set of listeners. The icons inside a button change while it is held (the transform button does), so buttons are found by position in the tree, not by the drawing under the finger.
    const stop = (e: Event) => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); };
    const down = (e: TouchEvent) => {
      stop(e); this.settle(e.touches);
      for (let i = 0; i < e.changedTouches.length; i++) {
        const q = e.changedTouches[i], id = q.identifier, el = q.target instanceof Element ? (q.target.closest('button') as HTMLElement | null) : null, x = q.clientX, y = q.clientY; if (this.touches.has(id)) this.lift(id); const f: Finger = { k: 'none', id: '', x, y }; this.touches.set(id, f);
        if (el === c) { const cx = this.st?.ctx; if (!cx) continue; f.k = 'ctx'; this.lit(c, true); if (cx.id.startsWith('!')) this.onKey(cx.id.slice(1), null as any); else { this.act.add('use'); this.pulse.set('use', 0.09); } }
        else if (el?.dataset.b) { f.k = 'btn'; f.id = el.dataset.b; if (navigator.vibrate) try { navigator.vibrate(8); } catch { /**/ } this.press(f.id); }
        else if (this.mini(x, y)) this.onKey('KeyM', null as any);
        else if (x < innerWidth * 0.45 && !this.stick.on) { f.k = 'stick'; this.stick = { x: 0, y: 0, on: true, ox: x, oy: y }; this.knob({ x: 0, y: 0, R: 44 }); }
        else { f.k = 'look'; if (this.st?.spec) this.hit('fireR'); }
      }
    };
    const move = (e: TouchEvent) => {
      stop(e); const R = Math.max(44, Math.min(innerWidth, innerHeight) * 0.13); this.settle(e.touches);
      for (let i = 0; i < e.changedTouches.length; i++) {
        const q = e.changedTouches[i], f = this.touches.get(q.identifier); if (!f) continue; const dx = q.clientX - f.x, dy = q.clientY - f.y; f.x = q.clientX; f.y = q.clientY;
        if (f.k === 'none' && f.steer && this.enabled && !this.stick.on) { f.k = 'stick'; this.stick.on = true; } // the thumb never left: a reconnect or a passing menu must not leave it holding a dead stick
        if (f.k === 'stick') { const S = this.stick; let x = (q.clientX - S.ox) / R, y = (q.clientY - S.oy) / R; const l = Math.hypot(x, y); if (l > 1) { if (l > 1.25) { S.ox = q.clientX - x / l * R * 1.25; S.oy = q.clientY - y / l * R * 1.25; } x /= l; y /= l; } S.x = x; S.y = y; this.knob({ x, y, R }); }
        else if (f.k === 'look') this.turn(dx, dy, 0.0052);
        else if (f.k === 'btn') { const a = this.acts.get(f.id) ?? ''; if (a.startsWith('fire') || a === 'jump') this.turn(dx, dy, 0.0042); } // dragging from a fire button keeps turning the camera, so one thumb can shoot and aim
      }
    };
    const up = (e: TouchEvent) => { stop(e); for (let i = 0; i < e.changedTouches.length; i++) this.lift(e.changedTouches[i].identifier); this.settle(e.touches); };
    p.addEventListener('touchstart', down, { passive: false }); p.addEventListener('touchmove', move, { passive: false }); p.addEventListener('touchend', up, { passive: false }); p.addEventListener('touchcancel', up, { passive: false });
    if (!this.global) { this.global = true; const s = (e: TouchEvent) => { if (this.touches.size) this.settle(e.touches); }; for (const k of ['touchstart', 'touchend', 'touchcancel'] as const) document.addEventListener(k, s, { passive: true, capture: true }); addEventListener('blur', () => { if (!this.touches.size) this.releaseAll(); /* fingers on the glass are tracked by themselves */ }); document.addEventListener('visibilitychange', () => { if (document.hidden) this.releaseAll(); }); addEventListener('orientationchange', () => this.releaseAll()); }
    document.body.appendChild(p); this.show(this.st);
  }
  private global = false;
  /** Fingers that were down keep their entry (so lifting them is harmless) but stop doing anything. */
  releaseAll() { this.act.clear(); this.pulse.clear(); for (const f of this.touches.values()) { if (f.k === 'stick') f.steer = true; f.k = 'none'; } this.stick.on = false; this.stick.x = this.stick.y = 0; this.knob(null); this.pad?.querySelectorAll('.on').forEach(e => { if (!e.classList.contains('t-am')) e.classList.remove('on'); }); }
  private sig = '';
  /** Refresh which buttons exist, their icon, ammo and cooldown. Cheap: DOM is touched only when something changed. */
  show(s: PadState | null) {
    this.st = s; if (!this.pad || !s) return; const live = !s.dead && !s.paused, gun = (k: string | null) => !!k && k !== 'melee' && k !== 'shield', V = s.veh; const vis: Record<string, boolean> = { fire: live, fl: live && !!s.L && s.L !== 'shield' && !(V && s.L === 'melee'), fs: live && s.S, jp: live, dn: live && V && s.fly, mf: live, sp: live && V && !s.beast, dg: live && (!V || s.beast), hv: live && !V, bl: live && !V && (s.shield || s.L === 'melee' || s.R === 'melee'), ab: live, rp: live && s.hurt, am: live && s.zoom, mn: true, ms: !s.paused, ct: !s.paused && !s.kid, mp: false, su: live, em: live && !V }; if (s.kid) for (const k of ['ab', 'hv', 'bl', 'am', 'dg', 'fs']) vis[k] = false; this.pad.classList.toggle('kid', s.kid);
    const ic: Record<string, string> = { mf: V ? 'robot' : 'car', jp: V && s.fly ? 'up' : 'jump', fire: gun(s.R) ? 'fire' : s.R === 'melee' ? 'sword' : 'heavy', fl: s.L === 'melee' ? 'sword' : 'gun' }; const cd = Math.round(s.cd * 40), sp = Math.floor(s.sup * 40), g = JSON.stringify([vis, ic, cd, sp, s.supE, s.ammo, s.rel.map(r => Math.round(r * 8)), s.ctx?.id, s.ctx?.label]); if (g === this.sig) return; this.sig = g; for (const [id, e] of this.tbs) { const v = !!vis[id]; if (e.hidden === v) { e.hidden = !v; if (!v) { const a = this.acts.get(id) ?? ''; if (e.classList.contains('on') && id !== 'am') { this.act.delete(a); e.classList.remove('on'); } } } if (ic[id] && e.dataset.i !== ic[id]) { e.dataset.i = ic[id]; e.querySelector('svg')!.outerHTML = ico(ic[id]); } } const T = (id: string, x: string | number) => { const b = this.tbs.get(id)!.querySelector('b')!; if (b.textContent !== String(x)) b.textContent = String(x); }; T('fire', s.ammo[0]); T('fl', s.ammo[1]); T('fs', s.ammo[2]); const R = (id: string, k: number) => this.tbs.get(id)!.style.setProperty('--cd', String(Math.round(k * 360))); R('ab', s.cd); { const q = this.tbs.get('su')!; q.style.setProperty('--ch', String(Math.round(s.sup * 360))); q.classList.toggle('rdy', s.sup >= 0.999); if (q.dataset.e !== s.supE) { q.dataset.e = s.supE; const o = q.querySelector('.ic,i'); if (o) o.outerHTML = `<i>${s.supE}</i>`; } } R('fire', s.rel[0]); R('fl', s.rel[1]); R('fs', s.rel[2]); this.tbs.get('ab')!.classList.toggle('rdy', s.cd <= 0);
    const c = this.ctx, x = live || s.ctx?.id === '!KeyB' ? s.ctx : null; c.hidden = !x; if (x) c.innerHTML = ico(x.icon) + '<span></span>', c.querySelector('span')!.textContent = x.label; else this.act.delete('use');
  }
}
