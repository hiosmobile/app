// Uses the home page with a pretend account, and checks what it shows and saves
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";

const account = vi.hoisted(() => ({ data: undefined, saved: [] }));
vi.mock("../../shared/userDb", () => ({
  readUser: async () => account.data,
  watchUser: (uid, onData) => {
    onData(account.data || {}, { fromCache: false });
    return () => {};
  },
  saveUser: async (uid, fields) => account.saved.push(fields),
}));
vi.mock("../../shared/firebase", () => ({ db: {}, auth: {}, storage: {} }));
vi.mock("firebase/firestore", () => ({}));
vi.mock("../../shared/AuthContext", () => {
  const currentUser = { uid: "abcdef1234567", email: "guest@example.com", displayName: "Sam Lee" };
  return { useAuth: () => ({ currentUser }) };
});
vi.mock("../rewards/useOffers", () => ({
  useOffers: () => ({ offers: [], loading: false, error: false }),
}));
vi.mock("../ordering/useUsualOrder", () => ({
  useUsualOrder: () => ({ usual: null, loading: false, error: false }),
}));
vi.mock("../bookings/useBookings", async (original) => ({
  ...(await original()),
  useBookings: () => ({ events: [], loading: false, error: false }),
}));
vi.mock("../weather/useWeather", () => ({
  useWeather: () => ({ place: { name: "Inverness" }, weather: null, error: true }),
}));
vi.mock("../rewards/useMemberQr", () => ({ useMemberQr: () => "qr.png" }));

import { ThemeContext } from "../../design/ThemeContext";
import Home from "./Home";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const LAYOUT = "hiosDashboardLayout";
const MODE = "hios.dashboard.mode.v1";
let root;

const wait = (ms) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));
const open = async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")));
  const page = createElement(MemoryRouter, null, createElement(Home));
  await act(async () =>
    root.render(createElement(ThemeContext.Provider, { value: { access: {} } }, page))
  );
  await wait(20);
};
const cards = () =>
  [...document.querySelectorAll("[data-widget-id]")].map((el) => el.dataset.widgetId);
const tiles = () =>
  [...document.querySelectorAll("[data-tile-id]")].map((el) => el.dataset.tileId);
const press = async (text) => {
  const button = [...document.querySelectorAll("button")].find((b) =>
    b.textContent.trim().endsWith(text)
  );
  if (!button) throw new Error(`no "${text}" button`);
  await act(async () => button.click());
  await wait(200); // buttons wait for their ripple
};
const customiseCards = async () => {
  await press("tune");
  await press("Edit widgets");
  await wait(320); // the menu slides away first
};
const pointer = (type, target) =>
  act(async () => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, { pointerId: 1, clientX: 5, clientY: 5 });
    target.dispatchEvent(event);
  });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2030, 2, 4, 10) });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} unobserve() {} });
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  localStorage.clear();
  account.data = { rewardPoints: 150, membershipCode: "ABC" };
  account.saved = [];
});
afterEach(async () => {
  await act(async () => root.unmount());
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("live tiles", () => {
  it("is what new people see, with a tip until they choose", async () => {
    await open();
    expect(tiles()).toContain("greeting");
    expect(tiles()).toHaveLength(14);
    expect(document.body.textContent).toContain("your home page uses live tiles");
    await press("keep tiles");
    expect(document.body.textContent).not.toContain("your home page uses live tiles");
    expect(localStorage.getItem(MODE)).toBe("compact-tiles");
    expect(account.saved).toEqual([{ dashboardLayoutMode: "compact-tiles" }]);
  });

  it("can switch to cards", async () => {
    await open();
    await press("switch to cards");
    expect(cards()).toEqual([
      "rewardsCode", "pointsBalance", "weather", "calendar", "offers", "myUsual",
    ]);
    expect(account.saved).toEqual([{ dashboardLayoutMode: "comfortable" }]);
  });

  it("uses the layout saved in the account", async () => {
    account.data = {
      dashboardLayout: ["weather", "quickActions", "gone"],
      dashboardLayoutMode: "compact-tiles",
      liveTilesLayoutsV5: { mobile: [{ id: "weather", x: 0, y: 3, w: 2, h: 2 }] },
    };
    await open();
    expect(tiles().sort()).toEqual(["greeting", "pinBarista", "pinProfile", "pinVisit", "weather"]);
    expect(JSON.parse(localStorage.getItem(LAYOUT))).toEqual([
      "weather", "pinVisit", "pinBarista", "pinProfile",
    ]);
    expect(JSON.parse(localStorage.getItem("hios.liveTiles.layouts.v10"))).toMatchSnapshot();
    expect(account.saved).toEqual([]);
  });

  it("keeps this device's tiles when the account has none saved", async () => {
    localStorage.setItem(LAYOUT, JSON.stringify(["weather", "pinHelp"]));
    await open();
    expect(tiles().sort()).toEqual(["greeting", "pinHelp", "weather"]);
  });

  it("forgets which tile was picked once editing ends", async () => {
    const picked = () => document.querySelectorAll(".hios-live-tile.is-selected").length;
    const customise = () =>
      act(async () => document.querySelector(".hios-customise-btn").click());
    await open();
    await customise();
    await act(async () => document.querySelector('[data-tile-id="weather"]').click());
    expect(picked()).toBe(1);
    await press("done");
    await customise();
    expect(picked()).toBe(0);
  });
});

describe("cards", () => {
  beforeEach(() => {
    localStorage.setItem(MODE, "comfortable");
    localStorage.setItem(LAYOUT, JSON.stringify(["weather", "calendar", "offers"]));
  });
  const savedLists = () => account.saved.map((fields) => fields.dashboardLayout);

  it("greets people and shows their cards", async () => {
    await open();
    expect(document.querySelector("h1").textContent).toBe("Good Morning, Sam!");
    expect(cards()).toEqual(["weather", "calendar", "offers"]);
  });

  it("removes, adds and resets", async () => {
    await open();
    await customiseCards();
    await act(async () => document.querySelector('[title="Remove widget"]').click());
    expect(cards()).toEqual(["calendar", "offers"]);

    await press("add (4)");
    await press("my usual");
    expect(cards()).toEqual(["calendar", "offers", "myUsual"]);

    await press("reset");
    expect(cards()).toHaveLength(6);
    await press("done");
    expect(document.querySelector('[title="Remove widget"]')).toBeNull();

    expect(savedLists().slice(0, 2)).toEqual([
      ["calendar", "offers"],
      ["calendar", "offers", "myUsual"],
    ]);
    expect(account.saved).toMatchSnapshot();
  });

  it("moves a card by dragging it onto another", async () => {
    await open();
    await customiseCards();
    const [first, , last] = document.querySelectorAll("[data-widget-id]");
    document.elementFromPoint = () => last;
    await pointer("pointerdown", first.firstChild);
    await pointer("pointermove", window);
    await pointer("pointerup", window);
    expect(cards()).toEqual(["calendar", "offers", "weather"]);
    expect(savedLists()).toEqual([["calendar", "offers", "weather"]]);
  });

  it("offers to add some when there are none left", async () => {
    localStorage.setItem(LAYOUT, "[]");
    await open();
    expect(document.body.textContent).toContain("your dashboard has no widgets.");
    await press("add widgets");
    await press("weather");
    expect(cards()).toEqual(["weather"]);
  });

  it("keeps changes to itself when sync is off", async () => {
    localStorage.setItem("hiosSyncHome", "false");
    await open();
    await customiseCards();
    await act(async () => document.querySelector('[title="Remove widget"]').click());
    expect(JSON.parse(localStorage.getItem(LAYOUT))).toEqual(["calendar", "offers"]);
    expect(account.saved).toEqual([]);
  });
});
