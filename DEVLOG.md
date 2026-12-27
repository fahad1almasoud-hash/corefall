# Development log — COREFALL

## State: 0.5.0 (27 Dec 2026) — no sign-in
* Sign-in is gone. Each phone makes a secret key once (`client/key.ts`), kept in storage and in a server-set cookie (`/id`), and introduces itself on every connection (`{t:'dev'}`). Repeating is harmless, so the page keeps asking until it is in. Phones signed in before keep their player (their old token is handed over once). Passwords are no longer used; an old player whose phone lost its token cannot be recovered from the game.
* Names are given automatically, can be changed in Settings, and are cleaned or numbered instead of refused. Six digits (10 minutes, one use, 30 wrong tries per 10 minutes) carry robots to another phone.
* A thumb that never left the stick keeps steering after a reconnect or lost focus.
* Why one phone was refused under 0.4 is not known for certain. The old form refused names with emoji, dots or Arabic vowel marks, refused a name already taken by a first attempt, and dropped a tap silently while the line was reconnecting.

## 0.4.1 (27 Dec 2026) — "the robot does not walk"
Reported from real phones: fine on an iPhone 14, robot frozen and attack buttons dead on an iPhone 17. Causes found, all reproduced before they were fixed:
1. **Finger numbers can be negative.** Safari on iPhone numbers touches from a random start, negative about half of the time, for as long as the browser runs. The stick used `-1` for "no finger" and `id >= 0` for "finger down", so the knob moved and the robot did not. It has nothing to do with the phone model. The touch layer (`client/input.ts`) is rewritten: fingers live in a map keyed by id, every number is valid, and `event.touches` is the truth, so a finger lost to a call or a system gesture is released.
2. **Controls stayed hidden** after menu → leave → play again, menu → chat, and results → play again. `App.sync()` now derives visible controls and "paused" from what is really open, every frame.
3. **Attacks were silently ignored in the plaza.** Weapons now work there against practice robots; nobody can be hurt in the plaza or from inside it (`Room.fair`). A broken arm punches, a vehicle without guns stands up and strikes, and a button that cannot work says why (`Game.explain`).
4. **A body inside a wall could never leave it** (14 of 900 random drives): slid down beside a wall, stood up under a low roof. `stepBody` now slides it to the nearest free place. A car nose to a wall backs out by itself. "Back to the plaza" is in the menu.
5. **One name on two phones** left the first phone with a robot that did not answer. It now shows a clear choice.
6. Low landscape screens: "Sign in" was squeezed out of the form; in portrait the easy-mode boost button lay on the stick. Icons no longer swallow the end of a touch when they change under the finger.
* The frame loop and message handlers are guarded; errors are listed under Settings next to the version number. Open pages reload themselves after a server update; file addresses carry the version.

| Check | Command | Result |
|---|---|---|
| Scenarios and network | `node dist/tests.mjs` | Node 58 of 58; Cloudflare local runtime (`OPEN_ALL=0`) 57 of 57 |
| Six players on bad lines | `node dist/net.mjs [url]` | 9 of 9 on the Cloudflare runtime |
| Every attack button, 30 characters, negative finger numbers | `node tests/touch.mjs all` | 355 of 355 |
| Random child: taps, menus, rotation, line cuts, then "walk and strike" | `node tests/monkey.mjs <min> <seed> [url]` | two online players at once: 108 of 108 obeyed; with real drawing 12 of 12 |
| 12 screen sizes, both modes, robot and vehicle | `node tests/sizes.mjs` | every button reachable, none on the stick |
| One name on two phones, leave and replay, update while open | `node tests/account.mjs <url>` | 12 of 12 on Node and Cloudflare runtime |
| Two touch phones together | `node tests/duo.mjs <dir>` | 9 of 9 |
| WebKit engine (WebKitGTK 2.52, Safari's family), online build | WebDriver session | walks, fires, transforms, super, menu, chat, map: no errors |

Not tested: a real iPhone (none available here), and Safari's own touch hardware path.

## 0.4.0 (27 Dec 2026)
After the first real session on the owner's iPhone (Safari, bars visible, about 280 px of height).
* **Menus.** Home is one play button and large picture tiles; a blue back button sits at the bottom of every page. Parts, heads and weapons are shown as rendered pictures. Lists have at least 200 px of the 280 available (it was 86).
* **Super powers.** One per character (30), charged by time and damage: data in `shared/data/supers.ts`, behaviour in `server/supers.ts`, looks in `client/render/superfx.ts`. Close-range powers leap to the nearest enemy first. Two friends firing within 6 s cause a joint blast.
* **Weapon traits.** One per weapon (41), players only. Each weapon has its own light colour and pitch.
* **Character auras**, transformation bursts, melee trails, noisy flame particles, five show-off moves.
* **Playing together.** Friends online appear on the home screen; one tap puts you next to them (`{t:'join'}`).
* **Easy mode** has fewer, larger buttons and turns to the nearest enemy while firing.
* Workshop saves by itself when leaving; its camera no longer passes behind the walls.

## 0.3.0 (26 Dec 2026)
* **Open workshop.** `OPEN_ALL` (default on): every account owns all parts and modules, recruits any character and builds any weapon for free. Old accounts keep everything they had. Raising a weapon's rarity still costs mission rewards.
* **Body proportions.** Six sliders (height, bulk, head, shoulders, arms, legs) and six presets, saved per robot and shared with everyone. `factors()` in `shared/aim.ts` drives the drawn skeleton, the hit boxes and the camera, so what is seen is what is hit. The proportions fade out while transforming; vehicles keep their size.
* Workshop on phones: a slot opens its own list, the footer stays on one line, the save button wakes up for sliders and typed names, the camera stays inside the room.
* A tap on "transform" during a stagger is remembered and carried out when the stagger ends.

Last results: `dist/tests.mjs` 54 of 54 on Node and 53 of 53 on Cloudflare's local runtime, `dist/net.mjs` 9 of 9 on both, `tests/duo.mjs` 6 of 6, `tests/phone.mjs` clean in both orientations. The economy tests run with `OPEN_ALL=0`.

## 0.2.0 (26 Dec 2026)
Second version, after the owner's feedback on 0.1: everything works by touch, 30 characters, more of every kind of content, a new renderer, 19 missions, and a connection layer built for phones.

| Content | 0.1 | 0.2 |
|---|---|---|
| Ready characters | 0 | 30 |
| Parts | 87 | 201 |
| Weapons / modules | 19 / 29 | 41 / 41 |
| Abilities | 10 | 20 |
| Missions | 7 | 19 |

### Tested (results of the last run)
| What | How | Result |
|---|---|---|
| Data, scenarios, accounts, duel, battle royale, waves, tournament, restart | `dist/tests.mjs` on Node | 52 of 52 (0.2) |
| The same suite on Cloudflare's local runtime | `wrangler dev`, `TEST_URL=http://127.0.0.1:8787 node dist/tests.mjs` | 51 of 51 (the restart test is Node-only) |
| Six players over bad lines (round trip 16-400 ms, jitter, freezes) | `dist/net.mjs`, Node and Cloudflare's local runtime | 9 of 9 on both |
| ...position differences between what players see | 20,900 comparisons in 45 s | at most 2.2 cm |
| ...line cut / signal lost silently / phone locked 30 s | same | back in 0.5 s / noticed after 7 s, back 1.4-1.6 s after the signal / about 2 s |
| ...all six cut at the same moment | same | all back within 1.1 s |
| Two touch browsers: pick a character, same mission, 6 s cut, server restart | `node tests/duo.mjs <dir>` | 6 of 6 |
| Touch-only walk-through, landscape and portrait; no overlapping or too small buttons | `node tests/phone.mjs <dir> <prefix> [portrait]` | clean |
| Server cost: 6 players + 60 NPCs | `dist/tests.mjs` | 0.7 ms of a 33 ms tick |

### Not tested
* A real Cloudflare deployment and real mobile networks. Every network result above comes from a simulated bad line on one machine.
* Real phones, iPads and graphics cards. Only software rendering was available, so the frame rate is unknown. Resolution adapts by itself and there are three quality levels.
* Gamepads. Long sessions (hours). Combat balance with human players.

### Partial or missing compared with the directive
| Item | Status |
|---|---|
| Unreal Engine 5 / film-level realism | Not possible here. WebGL with procedural models and shaders. |
| Entering buildings | Warehouses, hangars, parking structures, the tunnel and the lab. Towers and houses are solid; the rooms behind their windows are an effect. |
| Destruction | 1,205 objects and all traffic. Buildings are not destructible. |
| Specialised third modes | Not built. |
| Sharing resources inside a squad | Not built. |
| Public matchmaking | Ranked 1v1 only. Everything else uses room codes and invitations. |
| Garage walk-around | Orbit camera, no walking. |
| City NPCs | Traffic, pedestrian robots; no dialogue. |
| Ranked seasons, more cities | Not built. |
| Password reset | None: accounts have no e-mail. |

### Known issues
* In narrow alleys the camera comes very close to the robot.
* NPCs steer around obstacles locally, without path-finding, and can hesitate around container stacks.
* Shots fired by other players may show the tracer from a slightly different point than the barrel.

### Bugs found by the 0.2 tests and fixed
* After a reconnect the robot could ignore its controls for many seconds (the client restarted its input numbers).
* Rays exactly along a world axis passed through walls (found through a rare failure of the driving test).
* A silent loss of signal was not noticed; there is now a heartbeat on both sides.
* Taps shorter than one frame were lost on slow devices.
* Small spiders never reached their target; two bosses destroyed an idle player in 3 seconds.
* The "Red Line" escort got stuck on the tunnel roof.

## Next
1. Deploy, then measure ping and frame rate on the family's devices.
2. Balance pass after the first real matches.
3. Shared loot and pings inside squads; path-finding grid for NPCs.
