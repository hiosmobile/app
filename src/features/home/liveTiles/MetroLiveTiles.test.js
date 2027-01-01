// Live tiles turn over now and then, and stop while the page is being edited
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";

vi.mock("../../../shared/firebase", () => ({ db: {}, auth: {}, storage: {} }));
vi.mock("firebase/firestore", () => ({}));
vi.mock("../../rewards/useOffers", () => ({
  useOffers: () => ({ offers: [{ id: 1, title: "free cake", points: 50 }] }),
}));
vi.mock("../../ordering/useUsualOrder", () => ({ useUsualOrder: () => ({}) }));
vi.mock("../../bookings/useBookings", async (original) => ({
  ...(await original()),
  useBookings: () => ({ events: [] }),
}));
vi.mock("../../weather/useWeather", () => ({ useWeather: () => ({}) }));

import MetroLiveTile from "./MetroLiveTiles";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let page;

const show = (props) =>
  act(async () =>
    root.render(h(MetroLiveTile, { tile: { id: "offers", w: 2, h: 2 }, ...props }))
  );
const wait = (seconds) => act(async () => vi.advanceTimersByTime(seconds * 1000));
const isTurned = () => page.querySelector(".hios-cube-inner").classList.contains("is-turned");

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0); // the shortest waits
  window.matchMedia = () => ({ matches: false });
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(async () => {
  await act(async () => root.unmount());
  page.remove();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("turns over, then back again", async () => {
  await show();
  expect(isTurned()).toBe(false);
  await wait(15);
  expect(isTurned()).toBe(true);
  await wait(8);
  expect(isTurned()).toBe(false);
});

it("goes back to its main face for editing, and starts afresh after", async () => {
  await show();
  await wait(15);
  await show({ editMode: true });
  expect(isTurned()).toBe(false);
  await wait(60);
  expect(isTurned()).toBe(false);
  await show({ editMode: false });
  expect(isTurned()).toBe(false);
  await wait(15);
  expect(isTurned()).toBe(true);
});

it("doesn't say 0 points before the account has loaded", async () => {
  const tile = { id: "pointsBalance", w: 2, h: 2 };
  await show({ tile, userProfile: null });
  expect(page.textContent).toContain("--");
  expect(page.textContent).not.toMatch(/\d ?pts|£0/);
  await show({ tile, userProfile: { rewardPoints: 250 } });
  expect(page.textContent).toContain("250");
});
