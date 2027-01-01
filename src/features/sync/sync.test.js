import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

const db = vi.hoisted(() => ({ getDoc: vi.fn(), setDoc: vi.fn(() => Promise.resolve()) }));
vi.mock("../../firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({ doc: () => "ref", getDoc: db.getDoc, setDoc: db.setDoc }));
import { useAccountCopy } from "./useAccountCopy";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
const report = vi.fn();
const Probe = ({ on = true }) => {
  const [value, setValue] = useState({ colour: "blue" });
  useEffect(() => report(value.colour, setValue), [value.colour]);
  useAccountCopy({ uid: "u", on, field: "theme", value, read: (d) => d.theme, apply: setValue });
  return null;
};
const show = (props) => act(async () => root.render(createElement(Probe, props)));
const pick = (colour) => act(async () => report.mock.lastCall[1]({ colour }));
const account = (colour) => db.getDoc.mockResolvedValue({ data: () => ({ theme: { colour } }) });

describe("useAccountCopy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    root = createRoot(document.createElement("div"));
  });
  afterEach(() => act(async () => root.unmount()));

  it("uses the account's settings, without saving this device's over them", async () => {
    account("red");
    await show();
    expect(report.mock.lastCall[0]).toBe("red");
    expect(db.setDoc).not.toHaveBeenCalled();
  });

  it("never saves when the account couldn't be read", async () => {
    db.getDoc.mockRejectedValue(new Error("offline"));
    await show();
    await pick("green");
    expect(db.setDoc).not.toHaveBeenCalled();
  });

  it("does nothing at all when sync is off", async () => {
    await show({ on: false });
    await pick("green");
    expect(db.getDoc).not.toHaveBeenCalled();
    expect(db.setDoc).not.toHaveBeenCalled();
  });

  it("takes the account's settings when sync is turned back on", async () => {
    account("red");
    await show({ on: false });
    await pick("green");
    await show({ on: true });
    expect(report.mock.lastCall[0]).toBe("red");
    expect(db.setDoc).not.toHaveBeenCalled();
  });

  it("saves a change made after loading", async () => {
    account("red");
    await show();
    await pick("green");
    expect(db.setDoc).toHaveBeenCalledWith("ref", { theme: { colour: "green" } }, { merge: true });
  });
});
