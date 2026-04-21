import { defineConfig } from 'vite';

export default defineConfig({
  base: "/Memory/dist/",
  build: {
    rollupOptions: {
      input: {
        index: "index.html",
        settings: "settings.html",
        game: "game.html",
        gameOver: "game-over.html",
        winner: "winner.html"
      }
    }
  }
});