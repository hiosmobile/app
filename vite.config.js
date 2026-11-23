import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/app/",
  build: {
    cssMinify: false,
  },
  test: {
    environment: 'jsdom',
    globals: true,
  }
});
