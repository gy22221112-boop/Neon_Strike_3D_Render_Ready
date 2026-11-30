# NEON STRIKE 3D — AI Game Agent / MCP

Browser game includes one local AI teammate on the player's side. It follows the player and automatically attacks nearby bots. Toggle it from the main menu. The AI teammate is separate from the online human-player lobby.

## MCP-compatible HTTP tools

Node server exposes `POST /mcp` using JSON-RPC methods `initialize`, `notifications/initialized`, `ping`, `tools/list`, and `tools/call`.

Tools:
- `get_game_status`: lists online players and teams.
- `set_ai_teammate`: `{ "playerId": "NS-XXXXXX", "enabled": true }`.
- `set_ai_mode`: `{ "playerId": "NS-XXXXXX", "mode": "follow|defend|attack" }`.

For AI control, the target player must be connected to an online match. `playerId` is the generated friend ID shown in the menu. MCP commands are sent to that browser client over Socket.IO. The teammate uses built-in local behaviour and requires no external model key.

## Mobile
- Touch stick, swipe-look, FIRE / GREN / RELOAD / JUMP.
- After Play, mobile browsers are asked for fullscreen and landscape orientation.
- If orientation lock is denied, the game displays a rotate-device prompt.
- HUD adapts to viewport; horizontal page scrolling is disabled.

## Imported models
`public/assets/M16.fbx` and `public/assets/G36C.fbx` are bundled for later weapon-loader integration. `AK47.fbx` and `EnvironmentPack.zip` were not among the uploaded files for this task.
