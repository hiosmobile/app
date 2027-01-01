// What each home page widget shows, and what happens when it's tapped
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement as h, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, useLocation } from "react-router-dom";

const fake = vi.hoisted(() => ({ account: {}, saved: [], weather: {}, offers: {}, usual: {} }));
vi.mock("../../../shared/userDb", () => ({
  readUser: async () => fake.account,
  watchUser: (uid, onData) => {
    onData(fake.account);
    return () => {};
  },
  saveUser: async (uid, fields) => fake.saved.push(fields),
}));
vi.mock("../../../shared/firebase", () => ({ db: {}, auth: {}, storage: {} }));
vi.mock("firebase/firestore", () => ({}));
vi.mock("../../../shared/AuthContext", () => {
  const currentUser = { uid: "abcdef1234567" };
  return { useAuth: () => ({ currentUser }) };
});
vi.mock("../../rewards/useMemberQr", () => ({ useMemberQr: (code) => `${code}.png` }));
vi.mock("../../weather/useWeather", () => ({ useWeather: () => fake.weather }));
vi.mock("../../rewards/useOffers", () => ({ useOffers: () => fake.offers }));
vi.mock("../../ordering/useUsualOrder", () => ({ useUsualOrder: () => fake.usual }));

import DateWidget from "./DateWidget";
import OffersWidget from "./OffersWidget";
import PointsBalanceWidget from "./PointsBalanceWidget";
import RewardsCodeWidget from "./RewardsCodeWidget";
import UsualWidget from "./UsualWidget";
import WeatherWidget from "./WeatherWidget";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let page;
let address;

const Address = () => {
  const location = useLocation();
  useEffect(() => {
    address = location;
  }, [location]);
  return null;
};
const show = async (Widget, props) => {
  await act(async () => root.render(h(MemoryRouter, null, h(Address), h(Widget, props))));
  return page.textContent;
};
const press = async (text) => {
  const button = [...page.querySelectorAll("button")].find((b) => b.textContent.includes(text));
  await act(async () => button.click());
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2030, 0, 15, 10) });
  localStorage.clear();
  Object.assign(fake, { account: {}, saved: [] });
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(async () => {
  await act(async () => root.unmount());
  page.remove();
  vi.useRealTimers();
});

describe("member pass", () => {
  const offer = (title, hours) => ({
    title,
    cardExpiresAt: new Date(Date.now() + hours * 3600000).toISOString(),
  });

  it("shows the account's code and the offers still on the card", async () => {
    fake.account = {
      membershipCode: "HELLO",
      redeemedOffers: [offer("Free Cake", 2), offer("Old Tea", -1), offer("Free Tea", 5)],
    };
    const text = await show(RewardsCodeWidget);
    expect(text).toContain("HELLO");
    expect(text).toContain("2 on your card");
    expect(text).toContain("free cakeexpires in 2h 0m");
    expect(text).not.toContain("old tea");
    expect(page.querySelector("img").getAttribute("src")).toBe("HELLO.png");
    expect(fake.saved).toEqual([]);
  });

  it("gives an account without a code one", async () => {
    expect(await show(RewardsCodeWidget)).toContain("ABCDEF1234");
    expect(fake.saved).toEqual([{ membershipCode: "ABCDEF1234" }]);
  });

  it("uses what a page gives it, and can open full screen", async () => {
    const onOpen = vi.fn();
    const text = await show(RewardsCodeWidget, { code: "GIVEN", redeemedOffers: [], onOpen });
    expect(text).toContain("GIVEN");
    expect(text).toContain("offers you add show up here.");
    expect(fake.saved).toEqual([]);
    await press("show full screen");
    await vi.waitFor(() => expect(onOpen).toHaveBeenCalledOnce());
  });
});

describe("points balance", () => {
  it("counts up to £5 off", async () => {
    const text = await show(PointsBalanceWidget, { points: 40 });
    expect(text).toContain("60 ptsuntil £5 off");
    expect(text).toContain("40 / 100 pts");
    expect(page.innerHTML).toContain("width: 40%");
  });

  it("says when the points can be spent", async () => {
    const text = await show(PointsBalanceWidget, { points: 150 });
    expect(text).toContain("£5off your next order");
    expect(text).toContain("tick “use” in your basket");
  });

  it("counts towards the next offer", async () => {
    const nextOffer = { points: 200, title: "free lunch" };
    const text = await show(PointsBalanceWidget, { points: 150, nextOffer });
    expect(text).toContain("150 / 200 pts");
    expect(text).toContain("next: free lunch");
  });

  it("shows dashes while it loads", async () => {
    expect(await show(PointsBalanceWidget, { points: null })).toContain("– / 100 pts");
  });

  it("finds the points itself on the home page, and opens rewards", async () => {
    fake.account = { rewardPoints: 30 };
    expect(await show(PointsBalanceWidget)).toContain("30 / 100 pts");
    await act(async () => page.querySelector(".card").click());
    expect(address.pathname).toBe("/hirewards");
  });
});

describe("weather", () => {
  const place = { name: "Inverness" };

  it("shows the weather now", async () => {
    const now = { temperature: 11.6, text: "drizzle", wind: 9, icon: "rainy" };
    fake.weather = { place, forecast: { now } };
    expect(await show(WeatherWidget)).toBe("Inverness12°Cdrizzlewind: 9 km/hrainy");
  });

  it("says when it's loading or didn't load", async () => {
    fake.weather = { place };
    expect(await show(WeatherWidget)).toBe("Invernesssync");
    fake.weather = { place, failed: true };
    expect(await show(WeatherWidget)).toBe("InvernessThe weather didn't load.");
  });
});

describe("calendar", () => {
  it("marks today, and goes back over the new year", async () => {
    expect(await show(DateWidget)).toContain("january 2030");
    const today = [...page.querySelectorAll("div")].filter(
      (el) => el.style.backgroundColor === "var(--primary)"
    );
    expect(today.map((el) => el.textContent)).toEqual(["15"]);
    await press("arrow_back");
    expect(page.textContent).toContain("december 2029");
    await press("arrow_forward");
    expect(page.textContent).toContain("january 2030");
  });
});

describe("offers", () => {
  it("lists the first three", async () => {
    const offers = [1, 2, 3, 4].map((n) => ({
      id: n,
      title: `offer ${n}`,
      points: n === 1 ? null : n * 10,
      expiryInfo: "friday",
    }));
    fake.offers = { offers };
    const text = await show(OffersWidget);
    expect(text).toContain("4 available");
    expect(text).toContain("offer 1expires: friday");
    expect(text).toContain("offer 330 points · expires: friday");
    expect(text).not.toContain("offer 4");
    await press("view and redeem");
    expect(address.pathname).toBe("/hirewards");
  });

  it("says why there are none", async () => {
    fake.offers = { offers: [], loading: true };
    expect(await show(OffersWidget)).toContain("loading offers...");
    fake.offers = { offers: [], error: true };
    expect(await show(OffersWidget)).toContain("offers couldn't be loaded.");
    fake.offers = { offers: [] };
    expect(await show(OffersWidget)).toContain("no offers to redeem right now.");
  });
});

describe("my usual", () => {
  it("puts the usual order in the basket, without sending it", async () => {
    const items = [
      { lineKey: "a", qty: 2, name: "latte", isDrink: true, variantLabel: "large" },
      { lineKey: "b", qty: 1, name: "toast" },
    ];
    fake.usual = { usual: { items, times: 3 } };
    const text = await show(UsualWidget);
    expect(text).toContain("ordered 3×");
    expect(text).toContain("2× latte");
    await press("add to basket");
    expect(JSON.parse(localStorage.getItem("hicafe_cart"))).toEqual(items);
    expect(address).toMatchObject({
      pathname: "/restaurant/hicafe",
      state: { initialTab: "order" },
    });
  });

  it("offers the menu when there isn't one yet", async () => {
    fake.usual = { usual: null };
    expect(await show(UsualWidget)).toContain("your most frequent hicafe™ order");
    await press("browse the menu");
    expect(address.pathname).toBe("/restaurant/hicafe");
    expect(localStorage.getItem("hicafe_cart")).toBeNull();
  });
});
