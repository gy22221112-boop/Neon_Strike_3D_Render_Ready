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


## V6.1 repair / mobile / AI agent
- Repaired online socket lifecycle and friend-search connection handling.
- Added touch jump, fullscreen request, landscape orientation lock with portrait fallback prompt.
- Added responsive HUD and viewport scaling for phones/tablets/desktops.
- Added one AI teammate that follows the player and fights bots; can be toggled in the menu.
- Added MCP-compatible JSON-RPC endpoint at POST /mcp. See MCP_GAME_AGENT.md.
