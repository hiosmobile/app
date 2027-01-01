// Keeps the app on the device, so it opens straight away and without internet.
// scripts/offlineWorker.js fills in the capitals and saves this as sw.js.
/* global PAGE, CORE_FILES, ALL_FILES */
const CACHE = "hios-files";

const inFull = (file) => new URL(file, self.registration.scope).href;
const home = inFull("./");
// Each file's address, and the name it's saved under. That name changes with
// its contents, so an old version keeps working beside a new one until it's
// closed, and a new one only downloads what changed.
const all = new Map(
  Object.entries(ALL_FILES).map(([file, savedAs]) => [inFull(file), inFull(savedAs)]),
);
const current = new Set(all.values());

async function download() {
  const cache = await caches.open(CACHE);
  const have = new Set((await cache.keys()).map((request) => request.url));
  await cache.addAll(CORE_FILES.map(inFull).filter((url) => !have.has(url)));
}

async function clearOld() {
  const cache = await caches.open(CACHE);
  const old = (await cache.keys()).filter((request) => !current.has(request.url));
  await Promise.all(old.map((request) => cache.delete(request)));
}

async function findFile(request, savedAs) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(savedAs);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.status === 200) {
    await cache.put(savedAs, response.clone()).catch(() => {}); // the device may be full
  }
  return response;
}

self.addEventListener("install", (event) => event.waitUntil(download()));
self.addEventListener("activate", (event) => event.waitUntil(clearOld()));

// "Update now" doesn't wait for the old version to close
self.addEventListener("message", (event) => {
  if (event.data === "update") self.skipWaiting();
});

// Anything else, such as version.json and the database, goes online as usual
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = request.url.split(/[?#]/)[0];
  if (request.mode === "navigate") {
    if (url === home || url === `${home}index.html`) {
      event.respondWith(
        new Response(PAGE, {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }),
      );
    }
  } else if (all.has(url) && !request.headers.has("range")) {
    event.respondWith(findFile(request, all.get(url)));
  }
});
