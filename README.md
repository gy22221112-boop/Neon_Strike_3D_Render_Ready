# NEON STRIKE 3D V2

Three.js browser FPS prototype with four selectable weapons, procedural first-person weapon models, reload/recoil, two arena layouts, cover/containers, simple soldier bots, HUD, weapon/skin menu, touch controls and a Socket.IO online room.

## Deploy on Render

This version requires a **Node Web Service**, not a Static Site, because multiplayer uses WebSockets.

1. Upload the contents of this folder to the GitHub repository root.
2. In Render choose **New + → Web Service** and connect the repository.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. Deploy. The server serves the game and Socket.IO from the same HTTPS domain.

Alternatively, use **New + → Blueprint**; `render.yaml` defines the service.

## Controls
- WASD: move
- Mouse: look
- Left click: fire
- R: reload
- 1–4: switch AK-47 / M4A1 / AWP / Desert Eagle
- Android: virtual joystick, swipe look, FIRE and RELOAD

## Important scope notes
- Multiplayer is an online Socket.IO room (players need internet; Wi-Fi is one way to connect). It is a prototype: player positions and shots are synchronized, but authoritative hit validation, teams, matchmaking, anti-cheat and persistent accounts are not implemented.
- Weapons and soldier characters are procedural Three.js models, not imported photorealistic commercial assets.
- Dust II and Mirage are original compact arena layouts inspired by classic tactical FPS map structure, not exact reproductions.
- The supplied `file:///C:/...unitypackage` is a local Windows path and was not included in this ZIP. Unity `.unitypackage` assets are not directly importable into Three.js; export compatible GLB/GLTF/FBX models with appropriate licenses if you want to use them.
- Weapon asset links must be checked for download permissions and redistribution licenses before bundling them.
