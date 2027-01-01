import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { offlineWorker } from "./scripts/offlineWorker.js";

const { version } = JSON.parse(readFileSync("./package.json", "utf8"));
const built = new Date().toISOString();

// Puts version.json on the website, so an app that's already open can tell
// when a newer one has been put up. See src/features/settings/version.js.
const versionFile = () => {
  const source = JSON.stringify({ version, built });
  return {
    name: "version-file",
    config: () => ({
      define: {
        __APP_VERSION__: JSON.stringify(version),
        __APP_BUILT__: JSON.stringify(built),
      },
    }),
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "version.json", source });
    },
    configureServer(server) {
      server.middlewares.use("/version.json", (req, res) => {
        res.setHeader("content-type", "application/json");
        res.end(source);
      });
    },
  };
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), versionFile(), offlineWorker()],
  base: "./",
  build: {
    cssMinify: false,
  },
  test: {
    environment: 'jsdom',
    globals: true,
  }
});
