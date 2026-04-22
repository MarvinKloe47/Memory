import { defineConfig } from 'vite';

export default defineConfig({
  base: "/Memory/dist/",
  build: {
    rollupOptions: {
      input: {
        index: "index.html",
        settings: "pages/settings.html",
        game: "pages/game.html",
        gameOver: "pages/game-over.html",
        winner: "pages/winner.html"
      }
    }
  }
});