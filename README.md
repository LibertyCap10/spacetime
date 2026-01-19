# SpaceTime (Superhot Clone) — v1.0.0

A web-based Superhot-inspired prototype built with **SvelteKit + Tailwind + Three.js (via Threlte) + Rapier**.

## Features
- Time-moves-when-you-move core mechanic (enemies + bullets scale by your input)
- Desktop controls (WASD + mouse look + click)
- Mobile dual-stick touch controls
- External controller support (Web Gamepad API; works with Xbox controllers + Backbone / iOS compatible controllers when the browser exposes them)
- PWA (installable) for offline-ish play (assets cached by service worker)
- Main menu, pause menu (toggle touch UI, reset, exit)

## Run locally

```bash
npm install
npm run dev
```

## Build / Deploy (Vercel)

```bash
npm run build
```

Deploy as a standard SvelteKit Vercel project.

## Controls
- **Desktop**: WASD move, mouse look, Left click shoot, Right click / E pickup, Space throw, Esc pause, R reset
- **Controller**: Left stick move, Right stick look, RT or A shoot, X or LB pickup, A throw (when holding), Start pause
- **Mobile**: left stick move, right stick look, buttons for pickup/shoot/throw/pause
