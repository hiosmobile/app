// src/utils/version.js
// Both are filled in by vite.config.js when the site is built.
// The version comes from package.json.
/* global __APP_VERSION__, __APP_BUILT__ */
export const APP_VERSION = __APP_VERSION__;
export const APP_BUILT = __APP_BUILT__;

// What's on the website now, which can be newer than the copy that's open
export async function fetchLiveVersion(signal) {
  const response = await fetch("./version.json", { signal, cache: "no-store" });
  if (!response.ok) throw new Error(`The website answered ${response.status}`);
  const live = await response.json();
  if (!live.version || Number.isNaN(Date.parse(live.built))) {
    throw new Error("version.json isn't right");
  }
  return live;
}

// Goes by build time, so changes put up under the same version still count
export const isNewer = (live, built = APP_BUILT) =>
  Date.parse(live.built) > Date.parse(built);
