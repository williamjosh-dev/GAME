# Little Platformer

A small browser platformer starter built with Phaser, TypeScript, and Vite. The player, platforms, and exit are drawn in code, so you can start changing the game without needing image assets.

## Run it

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

## Controls

- Move: Left/Right arrows or A/D
- Jump: Up arrow, W, or Space
- Restart: R

## Where to build

- `src/game/PlatformerScene.ts` — level layout, movement, collisions, and win state
- `src/main.ts` — Phaser game configuration
- `src/style.css` — page and game layout

The level is assembled from simple generated textures. Replace these with sprites and add new scenes as the game grows.
