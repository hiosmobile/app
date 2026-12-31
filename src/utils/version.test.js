import { describe, expect, it } from "vitest";
import pkg from "../../package.json";
import lock from "../../package-lock.json";
import { APP_VERSION, compareVersions, isVersion } from "./version";

describe("versions", () => {
  it("is the same everywhere", () => {
    expect(APP_VERSION).toBe(pkg.version);
    expect(lock.version).toBe(pkg.version);
    expect(isVersion(APP_VERSION)).toBe(true);
  });

  it("puts them in order", () => {
    const newestFirst = [
      "v2.10.0",
      "2.2.1",
      "v1.0.0",
      "v1.0.0-beta.10",
      "v1.0.0-beta.4.1",
      "v1.0.0-beta.4",
    ];
    const mixed = [3, 0, 5, 1, 4, 2].map((i) => newestFirst[i]);
    expect(mixed.sort((a, b) => compareVersions(b, a))).toEqual(newestFirst);
  });

  it("ignores the v", () => {
    expect(compareVersions("v2.2.1", "2.2.1")).toBe(0);
  });
});
