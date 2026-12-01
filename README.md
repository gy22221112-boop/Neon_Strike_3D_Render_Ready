NEON STRIKE 3D V6 — HD TACTICAL MENU

V6 includes a redesigned tactical main menu, richer procedural HD-style surface textures (concrete, sand, brick, metal), and the V5 gameplay features.

# NEON STRIKE 3D — Online Friends Update

## Render
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/health`

## New friend features
- Player nickname entry (up to 20 characters).
- A generated friend ID (`NS-XXXXXX`) stored in the browser's localStorage.
- Search currently connected players by nickname or friend ID.
- Send a friend request to an online player; the recipient sees an in-game notification.
- Existing Socket.IO multiplayer movement remains enabled.

## Important limitations
This update is a lightweight online friend-finder prototype. Search only returns players who are currently connected to this Render service. Friend requests are notifications, not a persistent accepted-friends list. IDs are stored in the player's browser; clearing browser storage or switching devices creates a new ID. Persistent accounts, cross-device identity, accepted friend lists, and offline search require a database and account authentication.


## V3 gameplay and graphics update
- Expanded arena footprint and longer sight lines on both maps.
- Procedurally generated tileable surface maps for sand, concrete, brick and corrugated-metal style surfaces.
- Weapon recoil impulse, reticle kick/recovery, hit marker, right-click aim-down-sights and sprint.
- Increased bot count and larger play bounds.
- Controls: WASD move, mouse look, left click fire, right click aim, Shift sprint, R reload, 1–4 weapons.
- This remains a browser FPS prototype, not a photorealistic AAA game; online combat remains a lightweight Socket.IO prototype.


## V4 tactical combat update
- More detailed procedural humanoid bots with helmet, vest, arms, legs and rifle.
- Bot limb movement while advancing.
- Headshot hit zones with doubled damage.
- Tactical minimap showing player and active bots.
- Combat feed for hits, headshots and eliminations.
- Red damage-edge flash when player is hit.
- No new server dependencies; Render remains `npm install` / `npm start`.
- Still a browser-game prototype; character meshes are procedural, not imported photorealistic scanned assets.


## V5 tactical systems
- Armor absorbs 60% of incoming bot damage until depleted.
- Two throwable grenades per match; G key or mobile grenade button. Explosions damage nearby bots.
- Wave/round progression: next round restores some armor and grants a grenade.
- Online lobby assigns connected players to BLUE/RED teams and caps the room at 10 players (5v5).
- Team counters show current BLUE/RED population; remote player colors reflect assigned team.
- Online remains a prototype: team assignment and player movement sync work, but authoritative PvP hit registration, matchmaking, persistent parties and account database are not implemented.
- Controls: G grenade, R reload, WASD, mouse, left click, right click aim, Shift sprint.

## V7 fixes
- Fixed the broken «Играть» / «Онлайн» buttons: `grenades`, `armor`, `roundNo`, `team` were used without declaration, which threw ReferenceError in module scope and aborted game start.
- Start errors now show a toast instead of failing silently.
- Responsive viewport: resize/orientation changes re-fit the camera, renderer and pixel ratio; no page scroll (`position:fixed`).
- Phones: requests fullscreen and landscape lock on start (where the browser allows it); otherwise shows a "rotate your phone" overlay in portrait.

## V8 FBX weapons
- Nine FBX weapons from the attachments are bundled in `public/models/` and loaded with three.js `FBXLoader` (`public/js/weapons.js`).
- Weapon list and stats: AK-47, M4A1 (M16 model), G36C, SCAR-H, Steyr AUG, MP5, P90, Vector SMG, Desert Eagle, plus the procedural AWP.
- Keys 1–0 select weapons 1–10. Models are auto-oriented, scaled and placed in first-person view.
- If a model fails to load, the game falls back to the procedural weapon.
- Size note: the Steyr AUG model is ~7 MB with ~850k vertices and is the heaviest asset on mobile; consider decimating it before shipping.
- Fixed a second start bug: offline «Играть» read `socket.connected` while `socket` was `null`, so the game never started.

## V9 changes
- Static collision: walls, crates and containers are colliders; player and bots cannot walk through them.
- Line of sight: bullets stop at walls, and bots only shoot when they can see the player.
- Muzzle flash (visible cone + light) and bullet tracers on every shot.
- Bot drops: 65% chance of a health, armor, ammo or grenade pickup on kill (walk over to collect).
- Crosshair is now a ring with a centre dot; the ring widens with recoil.
- In-game menu: «☰ МЕНЮ» button (touch) and Esc (desktop) pause the match; «ПРОДОЛЖИТЬ» resumes it.
- Friends section: incoming requests (accept / decline), friends list with online status, requests to players who are offline are stored on the server until they join (in memory, lost on restart).
- Fixed: round-over/pause screen crashed on a missing `h1`; offline match start used `socket` before it existed.
- Single socket connection for the whole app (presence, friends, online match).

## V10 — play with friends + corridor map
- Private rooms: «СОЗДАТЬ КОМНАТУ ДЛЯ ДРУЗЕЙ» gives a 6-character code; «В МАТЧ» next to an online friend sends an invite; invitations are accepted in «ПРИГЛАШЕНИЯ В МАТЧ». You can also enter a code manually.
- Everyone else stays in the shared lobby (PUBLIC); room players only see and hear each other. Rooms hold up to 10 players (5v5) and are removed when empty.
- Online status is a separate `presence` event, so friends see who is online across rooms.
- New map «СТАНЦИЯ» built from the Unity EnvironmentPack corridor modules (`public/models/corridors/`, loaded by `public/js/corridors.js`). Walls become collision boxes. The hall is straight; the corner, T-junction and cross pieces are placed as separate blocks and are not connected to the hall yet.
- Known limits: rooms and friend requests are in memory and reset on server restart; the station map has no connected branches yet.

## V11 — bot weapons + phone controls
- Every bot carries a random FBX weapon from the bundled set (placed in its right hand, barrel towards the player). Bots show a muzzle flash and a tracer when they fire.
- Bots now face the player with their weapon (previously the barrel pointed away).
- Touch controls (phones/tablets, landscape): left stick moves (forward is up; the sign was inverted before), SPRINT, FIRE (hold for automatic weapons), AIM (hold), RELOAD, GRENADE (shows count), WEAPON (next). Right side drag turns the camera. Multi-touch works through pointer events.
- Mouse: hold the left button for automatic fire (previously only one shot per click).
- Phone HUD is laid out in two columns: status on the left, actions on the right; minimap is smaller; hint and combat feed are hidden on touch devices.

## V12 — friend matches and touch look fixes
- «В МАТЧ» works from the shared lobby: it opens a private room automatically and invites the friend.
- Accepting an invite joins the room and starts the online match; the inviter starts their online match when the friend accepts.
- Touch look works from any free area of the screen (previously only the right 65%).
