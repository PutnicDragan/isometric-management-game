# Isometric Management Game

A small isometric management game built with Phaser 4, TypeScript, Vite, and a lightweight ECS. Construct houses, lumber camps, and farms on an 8×8 map, then balance resources and population across daily production cycles.

## Development

Requires Node.js 22 or newer.

```sh
npm install
npm run dev
```

The development server binds to `127.0.0.1`.

## Controls

- Press `1`, `2`, or `3`, or use the building panel, to select a house, lumber camp, or farm.
- Click a map tile to construct the selected building.
- Press `Space` or use **End day** to produce resources and consume food.
- Press `Escape` to cancel building selection.

Houses add residents and increase tax income. Lumber camps produce wood, farms produce food, and every resident consumes food each day. A food shortage causes a resident to leave.

## Automation

- `npm run typecheck` checks TypeScript types.
- `npm test` runs the ECS, game-system, and isometric-coordinate tests.
- `npm run build` creates a production build in `dist`.
- `npm run check` runs all checks.

## Architecture

The game uses a small dependency-free ECS:

- `src/ecs/World.ts` provides entities, components, queries, events, and system lifecycle.
- `src/game/components.ts` defines component contracts and keys.
- `src/game/systems/` contains independent input, selection, construction, production, rendering, and UI systems.
- `src/game/rendering/` contains Phaser drawing and UI views.
- `src/scenes/GameScene.ts` only composes the world and systems.

Game rules are event-driven and tested without Phaser so they can be changed independently of rendering.
