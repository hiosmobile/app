import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fillIn } from "../../../scripts/offlineWorker.js";
import { updateApp } from "./keepOffline";

const HOME = "https://example.test/app/";
const source = readFileSync("src/app/offline/worker.js", "utf8");

// Runs the worker with a pretend cache and internet
function startWorker(files, saved = []) {
  const on = {};
  const store = new Map(saved.map((file) => [HOME + file, `saved ${file}`]));
  const cache = {
    keys: async () => [...store.keys()].map((url) => ({ url })),
    addAll: vi.fn(async (urls) => urls.forEach((url) => store.set(url, "new"))),
    match: async (url) => store.get(url),
    put: async (url, response) => store.set(url, response),
    delete: async ({ url }) => store.delete(url),
  };
  const self = {
    registration: { scope: HOME },
    addEventListener: (name, run) => (on[name] = run),
    skipWaiting: vi.fn(),
  };
  const online = vi.fn(async () => new Response("online"));
  new Function("self", "caches", "fetch", fillIn(source, "<p>the page</p>", files, WALLPAPERS))(
    self,
    { open: async () => cache },
    online,
  );
  const send = async (name, event = {}) => {
    let answer;
    on[name]({
      ...event,
      waitUntil: (work) => (answer = work),
      respondWith: (work) => (answer = work),
    });
    return answer;
  };
  const ask = (file, options = {}) =>
    send("fetch", {
      request: { url: HOME + file, method: "GET", mode: "cors", headers: new Headers(), ...options },
    });
  return { ask, cache, online, self, send, store };
}

const WALLPAPERS = { "assets/sky.webp": "assets/sky.webp?new" };
const FILES = ["assets/a-1.js", "assets/b-2.css", "assets/rose-3.webp", "assets/how-4.mp4", "index.html"];

describe("the offline worker", () => {
  it("only downloads what it needs and doesn't have", async () => {
    const { cache, send } = startWorker(FILES, ["assets/a-1.js"]);
    await send("install");
    expect(cache.addAll).toHaveBeenCalledWith([`${HOME}assets/b-2.css`]);
  });

  it("clears out files the new version doesn't use", async () => {
    const { send, store } = startWorker(FILES, ["assets/a-1.js", "assets/a-0.js", "assets/rose-3.webp"]);
    await send("activate");
    expect([...store.keys()]).toEqual([`${HOME}assets/a-1.js`, `${HOME}assets/rose-3.webp`]);
  });

  it("opens the app without the internet", async () => {
    const { ask, online } = startWorker(FILES, ["assets/a-1.js"]);
    const page = await ask("", { mode: "navigate" });
    expect(await page.text()).toBe("<p>the page</p>");
    expect(await ask("assets/a-1.js")).toBe("saved assets/a-1.js");
    expect(online).not.toHaveBeenCalled();
  });

  it("keeps a wallpaper once it's been seen", async () => {
    const { ask, store } = startWorker(FILES);
    await ask("assets/rose-3.webp");
    expect(store.has(`${HOME}assets/rose-3.webp`)).toBe(true);
  });

  it("swaps a wallpaper that changed but kept its name", async () => {
    const { ask, send, store } = startWorker(FILES, ["assets/sky.webp?old"]);
    await ask("assets/sky.webp");
    await send("activate");
    expect([...store.keys()]).toEqual([`${HOME}assets/sky.webp?new`]);
  });

  it("leaves everything else alone", async () => {
    const { ask } = startWorker(FILES);
    expect(await ask("version.json")).toBeUndefined();
    expect(await ask("assets/how-4.mp4")).toBeUndefined();
    expect(await ask("other/", { mode: "navigate" })).toBeUndefined();
    expect(await ask("assets/a-1.js", { method: "POST" })).toBeUndefined();
  });

  it("waits to be asked before replacing an open app", async () => {
    const { self, send } = startWorker(FILES);
    await send("install");
    expect(self.skipWaiting).not.toHaveBeenCalled();
    await send("message", { data: "update" });
    expect(self.skipWaiting).toHaveBeenCalled();
  });
});

describe("updateApp", () => {
  beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  const withRegistration = (registration) => ({ getRegistration: async () => registration });

  it("swaps to the new version, then restarts once", async () => {
    const next = Object.assign(new EventTarget(), { state: "installing" });
    const become = (state) => {
      next.state = state;
      next.dispatchEvent(new Event("statechange"));
    };
    next.postMessage = vi.fn(() => setTimeout(() => become("activated")));
    const reload = vi.fn(() => expect(next.state).toBe("activated"));
    setTimeout(() => become("installed"));
    await updateApp(reload, withRegistration({ update: async () => {}, installing: next }));
    expect(next.postMessage).toHaveBeenCalledWith("update");
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("restarts even if it can't swap", async () => {
    const reload = vi.fn();
    await updateApp(reload, undefined);
    await updateApp(reload, withRegistration(undefined));
    await updateApp(reload, withRegistration({ update: async () => {}, installing: null, waiting: null }));
    await updateApp(reload, withRegistration({ update: () => Promise.reject(new Error("offline")) }));
    expect(reload).toHaveBeenCalledTimes(4);
  });
});
