import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Em dev usa o backend local (npm run dev:backend).
      // Para apontar para producao: VITE_API_TARGET=https://relatorioeconomiapdf.onrender.com npm run dev
      "/api": {
        target: process.env.VITE_API_TARGET || "http://localhost:5050",
        changeOrigin: true,
      },
    },
  },
});
