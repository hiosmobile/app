// Finds icon names in the code
import { readdirSync, readFileSync } from "node:fs";

const code = () =>
  readdirSync("src", { recursive: true })
    .filter((file) => /\.jsx?$/.test(file) && !file.includes(".test."))
    .map((file) => readFileSync(`src/${file}`, "utf8"));

const findAll = (patterns) =>
  new Set(
    code().flatMap((text) =>
      patterns.flatMap((pattern) => [...text.matchAll(pattern)].map((m) => m[1])),
    ),
  );

// Every word that could be an icon, as some are picked while the app runs
export const findWords = () =>
  findAll([/["'`]([a-z0-9_]+)["'`]/g, />\s*([a-z0-9_]+)\s*</g]);

// Only the ones that are definitely icons
export const findIcons = () =>
  findAll([
    /\bicon(?:=|: )"([a-z0-9_]+)"/g,
    /material-symbols-sharp[^>]*>\s*([a-z0-9_]+)\s*</g,
  ]);
