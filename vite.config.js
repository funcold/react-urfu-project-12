import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const target = "http://127.0.0.1:5001";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": target, "/socket.io": { target, ws: true } } },
});
