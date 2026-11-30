import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: './',
  build: {
    outDir: "dist/client",
    rollupOptions: { input: ['index.html', 'wish-tree.html', 'sphere-game.html', 'capybara-radio.html', 'radio-widget.html'] },
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react()],
});
