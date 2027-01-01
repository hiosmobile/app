import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_MODE, pickedMode } from "./layoutMode";
import { MODE_STORAGE_KEY } from "./tileRegistry";

describe("home page layout", () => {
  beforeEach(() => localStorage.clear());

  it("starts with live tiles, and knows nobody has picked yet", () => {
    expect(DEFAULT_MODE).toBe("compact-tiles");
    expect(pickedMode()).toBe(null);
  });

  it("keeps cards for anyone who chose them", () => {
    localStorage.setItem(MODE_STORAGE_KEY, "comfortable");
    expect(pickedMode()).toBe("comfortable");
  });

  it("ignores a layout it doesn't know", () => {
    localStorage.setItem(MODE_STORAGE_KEY, "sideways");
    expect(pickedMode()).toBe(null);
  });
});
