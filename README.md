# NEON STRIKE 3D — V3 REALISTIC

Browser FPS prototype for Render (Node.js + Express + Socket.IO).

## Run locally

```bash
npm install
npm start
```

Open http://localhost:10000

## Render

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/health`

## V3 visual update

- Locally generated, tileable surface maps for sand, concrete, asphalt and corrugated metal; generated in-browser so the game does not depend on third-party texture hosting.
- More detailed humanoid bot silhouettes with helmet, vest, rifle, separate limbs and simple walk-cycle animation.
- Existing weapon selection, maps, bots, HUD and Socket.IO multiplayer prototype retained.

The surface materials are newly generated procedural artwork. Poly Haven and ambientCG are suggested sources for future CC0 photogrammetry/PBR upgrades; this archive does not bundle downloaded assets from those libraries.

## Current limitations

This remains a lightweight browser FPS prototype. Bot/player models are built from Three.js geometry rather than imported photorealistic character rigs; weapon models remain procedural. Multiplayer is a basic position/event sync prototype, not authoritative competitive networking.
