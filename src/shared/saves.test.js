// Fills in each form with a pretend database, and checks exactly what would be
// saved. The Firestore rules depend on these names, so if a change here is
// meant, update the rules too, then run `npx vitest run -u`.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";

const fake = vi.hoisted(() => ({ log: [], docs: {}, lists: {} }));
const drafts = vi.hoisted(() => ({}));

vi.mock("./firebase", () => ({ db: "db", auth: {}, storage: {} }));
vi.mock("firebase/firestore", () => {
  const snap = (path) => ({
    exists: () => path in fake.docs,
    data: () => fake.docs[path],
    metadata: { fromCache: false },
  });
  const list = (path) => {
    const docs = (fake.lists[path] || []).map(({ id, ...data }) => ({ id, data: () => data }));
    return { docs, forEach: (fn) => docs.forEach(fn) };
  };
  const save = (kind) => async (path, data) => {
    fake.log.push(data === undefined ? [kind, path] : [kind, path, data]);
  };
  const path = (db, ...parts) => parts.join("/");
  return {
    doc: path,
    collection: path,
    where: (...parts) => parts.join(" "),
    orderBy: (...parts) => `order ${parts.join(" ")}`,
    query: (from, ...rules) => [from, ...rules].join(" | "),
    serverTimestamp: () => "<now>",
    increment: (by) => `<add ${by}>`,
    arrayUnion: (item) => ({ "<append>": item }),
    getDoc: async (at) => snap(at),
    getDocs: async (at) => list(at),
    onSnapshot: (at, next) => {
      next(at.includes("|") ? list(at) : snap(at));
      return () => {};
    },
    addDoc: save("add"),
    updateDoc: save("update"),
    deleteDoc: save("delete"),
    setDoc: async (at, data, options) => {
      fake.log.push(["set", at, data, options]);
    },
    runTransaction: (db, run) =>
      run({
        get: async (at) => snap(at),
        set: (at, data, options) => fake.log.push(["set", at, data, options]),
        update: (at, data) => fake.log.push(["update", at, data]),
      }),
  };
});
vi.mock("./AuthContext", () => {
  const currentUser = { uid: "abcdef1234567", email: "guest@example.com", displayName: "Sam Lee" };
  return { useAuth: () => ({ currentUser }) };
});
vi.mock("./useDraft", () => ({
  useDraft: (name, initial) => [
    drafts[name] ?? (typeof initial === "function" ? initial() : initial),
    () => {},
  ],
}));
vi.mock("../features/rewards/offers", async (original) => ({
  ...(await original()),
  fetchOffersByLabel: async (label) =>
    label === "active-offer"
      ? [{ id: "o1", title: "Free tea", description: "", points: 30, expiryInfo: "" }]
      : [],
}));

import BookTable from "../features/ordering/BookTable";
import BreakfastCheckin from "../features/ordering/BreakfastCheckin";
import OrderFood from "../features/ordering/OrderFood";
import BookRoom from "../features/stays/BookRoom";
import HotelCheckin from "../features/stays/HotelCheckin";
import HotelCheckout from "../features/stays/HotelCheckout";
import MyActivity from "../features/bookings/MyActivity";
import HiRewards from "../features/rewards/HiRewards";
import { choosePlace } from "../features/weather/placeSync";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const USER = "users/abcdef1234567";
let root;

const wait = (ms) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));
const show = async (page, props) => {
  const at = document.body.appendChild(document.createElement("div"));
  root = createRoot(at);
  await act(async () => root.render(createElement(MemoryRouter, null, createElement(page, props))));
  await wait(20);
};
const press = async (text) => {
  const button = [...document.querySelectorAll("button")].find((b) =>
    b.textContent.trim().startsWith(text)
  );
  if (!button) throw new Error(`no "${text}" button in: ${document.body.textContent}`);
  await act(async () => button.click());
  await wait(200); // buttons wait for their ripple
};
const send = async () => {
  await act(async () =>
    document
      .querySelector("form")
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  );
  await wait(20);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2030-03-04T10:00:00Z") });
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  fake.log = [];
  fake.docs = { [USER]: { rewardPoints: 150, membershipCode: "ABC" } };
  fake.lists = {};
  Object.keys(drafts).forEach((name) => delete drafts[name]);
});
afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("what the forms save", () => {
  it("books a table and adds the points", async () => {
    drafts["bookTable.formData"] = {
      branch: "Inverness", name: "Sam Lee", partySize: "4",
      date: "2030-03-08", time: "19:00", notes: "",
    };
    await show(BookTable);
    await send();
    expect(fake.log).toMatchSnapshot();
  });

  it("checks in for breakfast", async () => {
    drafts["breakfast.formData"] = {
      roomNo: "12", firstName: "Sam", lastName: "Lee", date: "2030-03-08",
      time: "08:00", breakfastType: ["Breakfast rolls", "Other"], specialRequest: "jam",
    };
    await show(BreakfastCheckin);
    await send();
    expect(fake.log).toMatchSnapshot();
  });

  it("orders food and spends points", async () => {
    drafts["orderFood.formData"] = {
      branch: "Inverness", orderName: "Sam", tableNumber: "7",
      hasAllergens: "Yes", allergenDetails: "nuts", notes: "no ice",
    };
    drafts["orderFood.redeemPoints"] = true;
    const line = { lineKey: "a", id: "a", menu: "barista", name: "Toast", unitPrice: 10, qty: 2 };
    await show(OrderFood, {
      cart: [line, { ...line, lineKey: "b", id: "b", name: "Tea", qty: 1, isDrink: true }],
      onClearCart() {},
    });
    await send();
    expect(fake.log).toMatchSnapshot();
  });

  it("books a room", async () => {
    drafts["bookRoom.formData"] = {
      location: "Inverness", checkIn: "2030-03-08", checkOut: "2030-03-10",
      adults: "2", children: "1", roomType: "Family En-suite", accessible: "No",
      firstName: "Sam", lastName: "Lee", email: "guest@example.com", phone: "123", requests: "cot",
    };
    await show(BookRoom);
    await send();
    expect(fake.log).toMatchSnapshot();
  });

  it("checks in to and out of a hotel", async () => {
    drafts["hotelCheckin.formData"] = {
      location: "Inverness", bookingRef: "R1", lastName: "Lee", arrivalDate: "2030-03-08",
      arrivalTime: "15:00", vehicleReg: "AB1", specialRequests: "",
    };
    drafts["hotelCheckout.formData"] = {
      location: "Inverness", roomNumber: "12", lastName: "Lee",
      departureTime: "11:00", experience: "Good", comments: "ta",
    };
    await show(HotelCheckin);
    await send();
    await act(async () => root.unmount());
    await show(HotelCheckout);
    await send();
    expect(fake.log).toMatchSnapshot();
  });
});

describe("what changing a booking saves", () => {
  const shared = { status: "pending", email: "guest@example.com", date: "2030-03-08", time: "19:00" };
  const records = {
    restaurant_bookings: { branch: "Inverness", partySize: 4 },
    breakfast_checkin: { roomNumber: "12", breakfastType: ["Other"], additionalNotes: "jam" },
    hotel_bookings: {
      location: "Inverness", startDate: "2030-03-08", endDate: "2030-03-10", adults: 2,
      children: 1, roomType: "Family En-suite", accessibleRoom: "No", additionalNotes: "cot",
    },
    hotel_checkin: { location: "Inverness", additionalNotes: "late" },
    hotel_checkout: { location: "Inverness", roomNumber: "12", additionalNotes: "ta" },
    restaurant_orders: { restaurant: "Inverness", menu: "barista", foodItems: "Toast", drinkItems: "Tea", tableNumber: "7" },
  };

  it.each(Object.keys(records))("%s", async (name) => {
    fake.lists[`${name} | email == guest@example.com`] = [{ id: "r1", ...shared, ...records[name] }];
    await show(MyActivity, { targetCollection: name });
    await act(async () => document.querySelector(".hios-history button").click());
    await press("edit");
    await send();
    await press("cancel");
    await press("delete_forever");
    expect(fake.log).toMatchSnapshot();
  });
});

describe("what the account saves", () => {
  it("sets up a new member's rewards", async () => {
    fake.docs = {};
    await show(HiRewards);
    expect(fake.log).toMatchSnapshot();
  });

  it("adds an offer to the card", async () => {
    await show(HiRewards);
    await press("local_activity");
    await press("confirm");
    expect(fake.log).toMatchSnapshot();
  });

  it("shares a weather place", () => {
    choosePlace({ lat: 1, lon: 2, name: "Inverness", extra: true }, "abcdef1234567");
    expect(fake.log).toMatchSnapshot();
  });
});
