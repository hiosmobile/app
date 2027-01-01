// src/utils/lazyPage.js
// Loads a page's code the first time it's opened.
import { lazy } from "react";
import PageMissing from "../../components/PageMissing";

const RELOADED_KEY = "hios-page-reload";
const RELOAD_GAP_MS = 30000;

// Publishing a new version removes the old pages, so an app that was already
// open has to restart to find them. The gap stops it restarting over and over.
export function recover(now = Date.now(), reload = () => window.location.reload()) {
  const last = Number(sessionStorage.getItem(RELOADED_KEY)) || 0;
  if (navigator.onLine === false || now - last < RELOAD_GAP_MS) {
    return { default: PageMissing };
  }
  sessionStorage.setItem(RELOADED_KEY, String(now));
  reload();
  return new Promise(() => {}); // keeps the loading dots up until it restarts
}

const loaders = [];

// `name` is for files that hold more than one page
export function lazyPage(load, name = "default") {
  loaders.push(load);
  return lazy(() =>
    load().then(
      (file) => ({ default: file[name] }),
      () => recover()
    )
  );
}

// Fetches the other pages once the app has settled, so they open at once
export function loadPagesSoon() {
  const timer = setTimeout(() => {
    loaders.forEach((load) => load().catch(() => {}));
  }, 2500);
  return () => clearTimeout(timer);
}
