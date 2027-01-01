import { expect, it } from "vitest";
import { asShown, plainColor, topStrip } from "./systemBar";

it("matches the wallpaper's filter", () => {
  expect(asShown([100, 100, 100])).toBe("rgb(92, 92, 92)");
  expect(asShown([255, 255, 255])).toBe("rgb(235, 235, 235)");
  expect(asShown([0, 100, 255])).toMatch(/^rgb\(0, /);
});

it("looks at the part of the picture that's on screen", () => {
  // A tall phone shows the middle of a wide picture, all the way up
  expect(topStrip(640, 480, 400, 800)).toEqual([200, 0, 240, 480 * 0.03]);
  // A wide window cuts off the top
  expect(topStrip(640, 480, 1280, 480)).toEqual([0, 120, 640, 240 * 0.03]);
});

it("turns mixed colours into plain ones", () => {
  expect(plainColor("color(srgb 0.345098 0.433529 0.55)")).toBe("rgb(88, 111, 140)");
  expect(plainColor("rgb(1, 2, 3)")).toBe("rgb(1, 2, 3)");
});
