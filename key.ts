/** This phone's secret key: made once, kept in three places (storage, cookie, memory), never typed by anybody. */
let mem = ''; const ok = (k: string | null | undefined) => (k && /^[0-9a-f]{32,64}$/.test(k) ? k : '');
const make = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
const cookie = () => { try { return ok(document.cookie.match(/(?:^|; )cf_id=([0-9a-f]+)/)?.[1]); } catch { return ''; } };
export function deviceKey(): string { if (!mem) { try { mem = ok(localStorage.getItem('cf_key')); } catch { /* storage blocked */ } keep(mem || cookie() || make()); } return mem; }
export function keep(k: string) { mem = k; try { localStorage.setItem('cf_key', k); } catch { /**/ } try { document.cookie = `cf_id=${k}; max-age=34560000; path=/; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`; } catch { /**/ } if (location.protocol.startsWith('http')) void fetch('/id', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ k }), keepalive: true }).catch(() => {}); }
/** Start as somebody new on this phone. */
export const newKey = () => keep(make());
