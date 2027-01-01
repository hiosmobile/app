// Makes the small icon font from the icons the code uses. Run `npm run icons`
// after using a new one. It needs the internet, but the app's build doesn't.
import { Buffer } from "node:buffer";
import { mkdirSync, writeFileSync } from "node:fs";
import { findWords } from "./iconNames.js";

const FOLDER = "src/design/icons";
const ALL_ICONS =
  "https://raw.githubusercontent.com/google/material-design-icons/master/variablefont/MaterialSymbolsSharp%5BFILL%2CGRAD%2Copsz%2Cwght%5D.codepoints";
const FONT =
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Sharp:opsz,wght,FILL,GRAD@20..48,100..700,1,0";

// Google only sends the small kind of font file to browsers it knows
const headers = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
};

async function get(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response;
}

const list = await (await get(ALL_ICONS)).text();
const real = new Set(list.split("\n").map((line) => line.split(" ")[0]));

// Some are ordinary words that are also icons. They cost next to nothing
const names = [...findWords()].filter((word) => real.has(word)).sort();

const css = await (await get(`${FONT}&icon_names=${names.join(",")}`)).text();
const files = [...css.matchAll(/url\((https:[^)]+)\) format\('woff2'\)/g)];
if (files.length !== 1) throw new Error("Google's answer isn't one woff2 font");
const font = Buffer.from(await (await get(files[0][1])).arrayBuffer());

mkdirSync(FOLDER, { recursive: true });
writeFileSync(`${FOLDER}/icons.woff2`, font);
writeFileSync(`${FOLDER}/icons.json`, `${JSON.stringify(names, null, 2)}\n`);
console.log(`${names.length} icons, ${Math.round(font.length / 1024)} KB`);
