# COREFALL — technical architecture

## Engine decision
| Option | Verdict |
|---|---|
| Unreal Engine 5 | Best visual ceiling. Not installable in the build environment used here (no GPU, engine downloads blocked), needs a paid dedicated server and a desktop download per player. Kept as the long-term target. |
| Unity / Godot | Same hosting problem; not available in the environment either. |
| **Three.js (WebGL 2) + TypeScript + authoritative server** | **Chosen.** Runs on PC, iPad and phone from one link, and the server fits a free Cloudflare plan. The simulation is engine-independent, so it can be ported. |

## Layout
```
shared/          deterministic code used by BOTH server and client
  data/          parts, weapons, modules, heroes, NPCs, missions, contracts (pure data: add a row = new content)
  build.ts       robot definition, computeStats(), server-side build validation
  move.ts        movement/vehicle/flight simulation (runs on server and in client prediction)
  aim.ts         muzzle, crosshair, per-component hit boxes and body proportions
  protocol.ts    binary snapshots and inputs
  world/         seeded city generator, collision + ray casts, day/night, weather, traffic
server/
  hub.ts         accounts, sessions, economy, friends, parties, lobbies, matchmaking, tournaments, room lifecycle
  room.ts        authoritative simulation: weapons, projectiles, melee, damage, abilities, destruction, replication
  modes.ts       FreeRoam (missions, camps, events), Arena, Waves, BattleRoyale, Training
  ai.ts          NPC brains (produce the same Input a player sends)
  store.ts       persistence on any synchronous SQLite
  node.ts        entry for a PC / VPS          worker.ts  entry for Cloudflare Durable Objects
client/
  game.ts        prediction, reconciliation, interpolation, camera, combat feedback
  render/        tex (generated textures), post (HDR, bloom, AO, FXAA, grade), kit + mechmat (hard-surface modelling), parts3d, heads, gear,
                 shells + shells2 (vehicles, beasts), robot (animation + transformation), city, landmarks, sky, fx
  hud.ts  hangar.ts  input.ts  audio.ts  ui/app.ts
tests/           run.ts (network), sim.ts (scenarios), net.ts (six players over bad lines), phone.mjs + duo.mjs (touch browsers), touch.mjs (finger numbers, every attack button), monkey.mjs (random child), sizes.mjs (screens), account.mjs (one name, two phones)
```

## Networking
* Server ticks at 30 Hz and sends each player a binary snapshot at 15 Hz (26 bytes per robot, nearest 40 robots, hidden enemies are never sent).
* The client sends inputs only. Movement, ammo, heat, damage, inventory, rewards and results are computed on the server.
* Own robot: prediction + replay of unacknowledged inputs. Others: interpolation ~110 ms behind.
* Hit-scan shots are checked against rewound positions (max 420 ms).
* Input budget: flooding the server with extra inputs does not make a robot faster (tested).
* A dropped connection keeps the robot for 90 s; the client reconnects by itself and resumes it. Both sides detect silence (client 6.5 s, server 20 s); returning to the tab or to the network triggers an immediate check. Requests made while offline are queued. Input numbers never restart within a page.

## Transformation
One skinned mesh, 51 bones. The robot's joints fold into a compressed prone chassis while up to 20 body panels, each with its own hinge arc and timing, travel from their stowed position on the limbs to their place in the vehicle shell. Nothing is swapped: a destroyed arm's panel is also missing from the vehicle.

## Adding content
* Part: a row in `shared/data/parts.ts`; a new `look.t` needs a shape in `client/render/parts3d.ts`.
* Weapon: a row in `shared/data/weapons.ts`. Module: a `K(...)` row in the same file.
* Vehicle: a `frame` row + an entry in `client/render/shells.ts` or `shells2.ts` (beasts: `BEASTS`, with joint codes).
* Character: a row in `shared/data/heroes.ts`.
* Mission / NPC: rows in `shared/data/npcs.ts`.
* Mode: a class in `server/modes.ts` + one line in `hub.ts`.

## Largest risks
1. Visual ceiling of procedural assets. Mitigation: replace `parts3d.ts` output with licensed glTF parts, same bones.
2. One Durable Object runs all rooms. Fine for a family group; for a public launch use one object per room and a separate account object.
3. Free-plan request quota (see README).
4. Low-end phones. Mitigation: three quality levels and automatic resolution; not yet measured on real devices.
