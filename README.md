# NEON STRIKE 3D — Render deployment

This is a static Three.js browser game. No Node.js server or database is required.
Three.js is loaded from jsDelivr CDN, so players need an internet connection.

## Deploy on Render

1. Create a GitHub repository and upload the contents of this folder (`index.html`, `render.yaml`, `README.md`) to its root.
2. Open https://dashboard.render.com/
3. Choose **New + → Blueprint** and connect the repository, or choose **New + → Static Site**.
4. If creating a Static Site manually:
   - Build Command: leave empty
   - Publish Directory: `.`
5. Deploy. Render will provide an `onrender.com` HTTPS URL.

The included `render.yaml` configures a static site named `neon-strike-3d`.

## Controls

PC: WASD, mouse look, left mouse button to fire, R to reload, ESC to release mouse.
Android: on-screen joystick, swipe look area, FIRE and reload buttons.
