import { beforeEach, describe, expect, it } from "vitest";
import { loadAccess, saveAccess, showAccess } from "./accessibility";

describe("ease of access settings", () => {
  beforeEach(() => localStorage.clear());

  it("keeps high contrast on for people who already use it", () => {
    localStorage.setItem("hiosHighContrastEnabled", "true");
    expect(loadAccess().highContrast).toBe(true);
  });

  it("fills in settings added since they were saved", () => {
    localStorage.setItem("hiosAccessibility", '{"boldText":true}');
    expect(loadAccess()).toMatchObject({ boldText: true, textSize: "normal" });
  });

  it("puts the page back to normal when everything is off", () => {
    const off = loadAccess();
    showAccess({ ...off, textSize: "large", reduceMotion: true });
    expect(document.documentElement.style.fontSize).toBe("115%");
    expect(document.body.className).toContain("reduce-motion");
    saveAccess(off);
    showAccess(loadAccess());
    expect(document.documentElement.style.fontSize).toBe("");
    expect(document.body.className).not.toContain("reduce-motion");
  });
});
