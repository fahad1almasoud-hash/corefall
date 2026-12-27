/** Cloudflare entry: static assets are served by the platform, /ws goes to one Durable Object that runs the whole world. */
import { DurableObject } from 'cloudflare:workers';
import { Hub, type Session } from './hub.ts'; import { keyCookie } from './cookie.ts'; import { Store, type Sql } from './store.ts';
interface Env { WORLD: DurableObjectNamespace<World>; ASSETS: Fetcher; INVITE_CODE?: string; OPEN_ALL?: string }
export class World extends DurableObject<Env> {
  hub: Hub;
  constructor(ctx: DurableObjectState, env: Env) { super(ctx, env); const x = ctx.storage.sql; const sql: Sql = { run: (q, ...p) => { x.exec(q, ...p); }, all: (q, ...p) => x.exec(q, ...p).toArray() }; this.hub = new Hub(new Store(sql), { code: env.INVITE_CODE || undefined, open: env.OPEN_ALL !== '0' }); }
  async fetch(req: Request): Promise<Response> {
    if (new URL(req.url).pathname === '/health') return Response.json({ players: this.hub.on.size, rooms: this.hub.rooms.size, tickMs: +this.hub.load.toFixed(3) });
    const [a, b] = Object.values(new WebSocketPair()); b.accept(); b.binaryType = 'arraybuffer'; let open = true; const c = { send: (d: any) => { if (open) try { b.send(d); } catch { open = false; } }, close: () => { open = false; try { b.close(1000); } catch { /* closed */ } } }; const s: Session = this.hub.open(c);
    b.addEventListener('message', e => void this.hub.msg(s, e.data as any)); const end = () => { open = false; this.hub.close(s, c); }; b.addEventListener('close', end); b.addEventListener('error', end); return new Response(null, { status: 101, webSocket: a });
  }
}
export default { async fetch(req: Request, env: Env): Promise<Response> { const u = new URL(req.url); if (u.pathname === '/id') { if (req.method !== 'POST') return new Response(null, { status: 405 }); const c = keyCookie(req.headers.get('content-type'), (await req.text()).slice(0, 300), u.protocol === 'https:'); return new Response(null, { status: c ? 204 : 400, headers: c ? { 'set-cookie': c } : {} }); } if (u.pathname === '/ws' || u.pathname === '/health') { if (u.pathname === '/ws' && req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 }); return env.WORLD.get(env.WORLD.idFromName('sadim')).fetch(req); } return env.ASSETS.fetch(req); } };
