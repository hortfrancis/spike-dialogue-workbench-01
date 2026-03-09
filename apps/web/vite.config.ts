import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/health": { target: "http://localhost:3011", changeOrigin: true },
      "/voices": { target: "http://localhost:3011", changeOrigin: true },
      "/generate-dialogue-line": { target: "http://localhost:3011", changeOrigin: true },
      "/generated-files": { target: "http://localhost:3011", changeOrigin: true },
      "/audio": { target: "http://localhost:3011", changeOrigin: true },
    },
  },
});
