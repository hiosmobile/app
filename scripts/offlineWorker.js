// Writes sw.js when the site is built, with the page and its files listed
import { readFileSync } from "node:fs";

const SOURCE = new URL("../src/app/offline/worker.js", import.meta.url);

// The rest, such as wallpapers, are kept once they've been seen
const isCore = (file) =>
  /\.(js|css)$/.test(file) ||
  /\/(icons|noto-sans-latin(-ext)?-wght-normal)-[\w-]{8}\.woff2$/.test(file) ||
  /\/logo-[\w-]{8}\.png$/.test(file);

export function fillIn(source, page, files) {
  const assets = files.filter(
    (file) => file.startsWith("assets/") && !file.endsWith(".mp4"),
  );
  const values = {
    PAGE: page,
    CORE_FILES: assets.filter(isCore),
    ALL_FILES: assets,
  };
  const lines = Object.entries(values).map(
    ([name, value]) => `const ${name} = ${JSON.stringify(value)};\n`,
  );
  return lines.join("") + source;
}

export const offlineWorker = () => ({
  name: "offline-worker",
  apply: "build",
  generateBundle: {
    order: "post",
    handler(_, bundle) {
      const page = bundle["index.html"]?.source;
      if (!page) this.error("Couldn't find index.html for sw.js");
      const source = fillIn(
        readFileSync(SOURCE, "utf8"),
        String(page),
        Object.keys(bundle).sort(),
      );
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  },
});
