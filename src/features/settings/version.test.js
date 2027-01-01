import { afterEach, describe, expect, it, vi } from "vitest";
import pkg from "../../../package.json";
import lock from "../../../package-lock.json";
import { APP_VERSION, fetchLiveVersion, isNewer } from "./version";

afterEach(() => vi.unstubAllGlobals());

const answer = (body, ok = true) =>
  vi.stubGlobal("fetch", async () => ({ ok, status: ok ? 200 : 404, json: async () => body }));

describe("versions", () => {
  it("is the same everywhere", () => {
    expect(APP_VERSION).toBe(pkg.version);
    expect(lock.version).toBe(pkg.version);
  });

  it("only counts a later build as an update", () => {
    const mine = "2026-12-31T12:00:00.000Z";
    expect(isNewer({ built: "2026-12-31T12:00:01.000Z" }, mine)).toBe(true);
    expect(isNewer({ built: mine }, mine)).toBe(false);
    expect(isNewer({ built: "2026-12-30T12:00:00.000Z" }, mine)).toBe(false);
  });

  it("turns down a missing or broken file", async () => {
    answer({}, false);
    await expect(fetchLiveVersion()).rejects.toThrow("404");
    answer({ version: "2.2.1" });
    await expect(fetchLiveVersion()).rejects.toThrow("isn't right");
  });
});
