# NEXORA GAMING

A React, TypeScript, and Vite game dashboard with exactly three destinations:
Car Racing, Bike Racing, and Chess.

## Getting started

1. Copy `.env.example` to `.env` if you plan to connect the backend.
2. Install dependencies with `npm install`.
3. Start the frontend with `npm run dev`.
4. Verify and build with `npm run build`.

## Included experiences

- **Dashboard:** responsive navigation, global game search, cinematic featured
  game, and cards for the three available games.
- **Car Racing and Bike Racing:** selectable race modes, local vehicle and paint
  setup, track selection, and a playable five-lap Canvas arcade race. Use
  `W`/`Arrow Up` to accelerate, `S`/`Arrow Down` to brake and reverse,
  `A`/`Arrow Left` and `D`/`Arrow Right` to steer, and `Space` for nitro.
  Car-to-car impacts reduce speed; a bike impact ends the race. Bike Stunt Mode
  also uses `Shift`; mobile touch controls include steering, accelerator, brake,
  and nitro.
- **Chess:** standard legal moves, local pass-and-play, a depth-2 local opponent,
  selectable pawn promotion, check/checkmate/draw results, time controls, and
  move history, powered by `chess.js`.
- **Settings and Help:** browser-local preferences and support navigation.

The racing screen is a 2.5D Canvas arcade experience, not a full 3D simulator.
Online multiplayer and production Unity/Unreal game clients are not connected;
the interface identifies those backend/client-dependent features as offline.
