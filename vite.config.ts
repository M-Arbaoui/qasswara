import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxies /api/warera/* to the local Hono backend (server/index.ts), started
// alongside this dev server via `npm run dev` (concurrently). See
// QASWARA_Backend_Migration.md for why this replaced the earlier Vercel
// serverless function approach.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api/warera": {
        target: `http://localhost:${process.env.WARERA_PROXY_PORT ?? 3001}`,
        changeOrigin: true,
      },
    },
  },
});
