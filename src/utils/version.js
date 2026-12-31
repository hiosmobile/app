// src/utils/version.js
// package.json holds the version. The Android build reads the same one.
import { version } from "../../package.json";

export const APP_VERSION = version;

// "v1.0.0-beta.4.1" becomes { main: [1, 0, 0], pre: ["beta", "4", "1"] }
function parse(text) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([\w.-]+))?/.exec(text || "");
  if (!match) return null;
  return {
    main: match.slice(1, 4).map(Number),
    pre: match[4] ? match[4].split(".") : [],
  };
}

export const isVersion = (text) => parse(text) !== null;

// Above 0 when a is newer, below 0 when b is, and 0 when they're the same
export function compareVersions(a, b) {
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i += 1) {
    if (x.main[i] !== y.main[i]) return x.main[i] - y.main[i];
  }
  // A finished version beats its own betas
  if (!x.pre.length || !y.pre.length) return y.pre.length - x.pre.length;
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i += 1) {
    const [p, q] = [x.pre[i], y.pre[i]];
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    const order = p.localeCompare(q, "en", { numeric: true });
    if (order) return order;
  }
  return 0;
}
