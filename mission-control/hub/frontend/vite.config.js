import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// In dev, proxy /api to the hub backend so the browser never hits CORS.
// HUB_BACKEND defaults to localhost:4000 for `npm run dev`.
var backend = process.env.HUB_BACKEND || "http://localhost:4000";
export default defineConfig({
    plugins: [react()],
    server: {
        port: 3000,
        proxy: {
            "/api": { target: backend, changeOrigin: true },
        },
    },
});
