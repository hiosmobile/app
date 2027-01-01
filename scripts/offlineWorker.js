// Writes sw.js when the site is built, with the page and its files listed
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

const SOURCE = new URL("../src/app/offline/worker.js", import.meta.url);

// The rest, such as wallpapers, are kept once they've been seen
const isCore = (file) =>
  /\.(js|css)$/.test(file) ||
  /\/(icons|noto-sans-latin(-ext)?-wght-normal)-[\w-]{8}\.woff2$/.test(file) ||
  /\/logo-[\w-]{8}\.png$/.test(file);

// Files in public/assets keep their names when they change, so they're saved
// under a name with their contents' fingerprint on the end
const publicFiles = () =>
  Object.fromEntries(
    readdirSync("public/assets", { recursive: true })
      .filter((file) => file.endsWith(".webp"))
      .map((file) => {
        const hash = createHash("sha256").update(readFileSync(`public/assets/${file}`));
        return [`assets/${file}`, `assets/${file}?${hash.digest("hex").slice(0, 8)}`];
      }),
  );

export function fillIn(source, page, files, unnamed = {}) {
  const assets = files.filter(
    (file) => file.startsWith("assets/") && !file.endsWith(".mp4"),
  );
  const values = {
    PAGE: page,
    CORE_FILES: assets.filter(isCore),
    ALL_FILES: { ...Object.fromEntries(assets.map((file) => [file, file])), ...unnamed },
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
        publicFiles(),
      );
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  },
});
