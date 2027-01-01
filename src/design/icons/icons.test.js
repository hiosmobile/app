import { expect, it } from "vitest";
import { findIcons } from "../../../scripts/iconNames.js";
import icons from "./icons.json";

it("has every icon the app uses. If not, run `npm run icons`", () => {
  const used = [...findIcons()];
  expect(used.length).toBeGreaterThan(80);
  expect(used.filter((name) => !icons.includes(name))).toEqual([]);
});
