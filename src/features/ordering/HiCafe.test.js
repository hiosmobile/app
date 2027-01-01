// Links from elsewhere in the app can choose which HiCafe tab to open
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, MemoryRouter, useNavigate } from "react-router-dom";

vi.mock("./BookTable", () => ({ default: () => "book page" }));
vi.mock("./MenuBrowser", () => ({ default: () => "menu page" }));
vi.mock("./OrderFood", () => ({ default: () => "order page" }));
vi.mock("../bookings/MyActivity", () => ({ default: () => "" }));

import HiCafe from "./HiCafe";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let page;
let go;

function Links() {
  const navigate = useNavigate();
  return h("button", { id: "link", onClick: () => navigate(...go) });
}
const open = (address) =>
  act(async () =>
    root.render(h(MemoryRouter, { initialEntries: [address] }, h(Links), h(HiCafe)))
  );
const follow = async (...link) => {
  go = link;
  await act(async () => page.querySelector("#link").click());
};
const tap = (n) => act(async () => page.querySelectorAll('[role="tab"]')[n].click());
const body = () => page.querySelector(".hios-pivot-body").textContent;

beforeEach(() => {
  localStorage.clear();
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(async () => {
  await act(async () => root.unmount());
  page.remove();
});

it("opens on booking, or the tab in the address", async () => {
  await open("/restaurant/hicafe");
  expect(body()).toContain("book page");
  await act(async () => root.unmount());
  root = createRoot(page);
  await open("/restaurant/hicafe?tab=menu");
  expect(body()).toContain("menu page");
});

it("follows a link while it's already open, even to the same tab twice", async () => {
  await open("/restaurant/hicafe");
  await follow("/restaurant/hicafe", { state: { initialTab: "order" } });
  expect(body()).toContain("order page");
  await tap(0);
  expect(body()).toContain("book page");
  await follow("/restaurant/hicafe", { state: { initialTab: "order" } });
  expect(body()).toContain("order page");
});

it("stays put when a link doesn't name a tab", async () => {
  await open("/restaurant/hicafe");
  await tap(1);
  await follow("/restaurant/hicafe");
  expect(body()).toContain("menu page");
});

it("follows an address typed or linked from outside the app", async () => {
  const visit = (address) =>
    act(async () => {
      window.location.hash = address;
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
  await visit("/restaurant/hicafe");
  await act(async () => root.render(h(HashRouter, null, h(HiCafe))));
  expect(body()).toContain("book page");
  await visit("/restaurant/hicafe?tab=menu");
  expect(body()).toContain("menu page");
});
