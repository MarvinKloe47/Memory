# Memory

A small memory card game built with Vite, TypeScript, and SCSS. The app includes
start, settings, game, game-over, and winner screens with theme support stored
in session storage.

## Features
- Theme-based visuals and assets
- Settings flow (theme, player, board size)
- Game screen with score tracking and turn display
- Game-over and winner screens
- Session storage for settings and scores

## Tech Stack
- Vite
- TypeScript
- SCSS

## Getting Started
1. Install dependencies:
	```sh
	npm install
	```
2. Start the dev server:
	```sh
	npm run dev
	```

## Scripts
- `npm run dev` - Start the Vite dev server
- `npm run build` - Type-check and build for production
- `npm run preview` - Preview the production build

## Project Structure
- `index.html` - Start screen
- `settings.html` - Settings screen
- `game.html` - Game screen
- `game-over.html` - Game-over screen
- `winner.html` - Winner screen
- `src/scripts/` - Page logic and shared helpers
- `src/styles/` - Global styles, components, and page styles
- `src/assets/` - Images and theme assets

## Notes
- The Vite base path is set in `vite.config.ts` to `/projects/banana/`. If you
  deploy to a different path, update the `base` value accordingly.