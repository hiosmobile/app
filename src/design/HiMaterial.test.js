// The parts every page is built from: what they do when they're used
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import {
  JoinedList,
  MenuActionBtn,
  Modal,
  Pivot,
  RangeSlider,
  RippleButton,
  Switch,
} from "./HiMaterial";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let page;

const show = (element) => act(async () => root.render(element));
const find = (selector) => page.querySelector(selector);
const click = (el) => act(async () => el.click());
const fill = (value) =>
  act(async () => {
    // Set it the way a browser does, or React doesn't notice
    const input = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    input.set.call(find("input"), value);
    find("input").dispatchEvent(new Event("input", { bubbles: true }));
  });

beforeEach(() => {
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(async () => {
  await act(async () => root.unmount());
  page.remove();
  vi.useRealTimers();
});

describe("buttons", () => {
  it("ripples, and passes other settings on to the button", async () => {
    const onClick = vi.fn();
    await show(h(RippleButton, { onClick, type: "button", "aria-label": "go" }, "go"));
    await click(find("button"));
    expect(onClick).toHaveBeenCalledOnce();
    expect(find("button").getAttribute("aria-label")).toBe("go");
    expect(find(".ripple-effect")).not.toBeNull();
  });

  it("lets the ripple show before a menu button opens its page", async () => {
    vi.useFakeTimers();
    const onClick = vi.fn();
    await show(h(MenuActionBtn, { icon: "home", text: "home", onClick }));
    await click(find("button"));
    expect(onClick).not.toHaveBeenCalled();
    await act(async () => vi.advanceTimersByTime(150));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("lists", () => {
  const joins = async (count) => {
    const items = Array.from({ length: count }, (_, i) => h("p", { key: i }));
    await show(h(JoinedList, null, items));
    return [...page.querySelectorAll("p")].map((p) => p.className);
  };

  it("joins the corners of whatever is in them", async () => {
    expect(await joins(1)).toEqual(["full m-0"]);
    expect(await joins(3)).toEqual(["joinTop m-0", "joinMiddle m-0", "joinBottom m-0"]);
  });
});

describe("inputs", () => {
  it("hands back the new value, not the event", async () => {
    const onSwitch = vi.fn();
    await show(h(Switch, { label: "sync", checked: false, onChange: onSwitch }));
    await click(find("input"));
    expect(onSwitch).toHaveBeenCalledWith(true);

    const onSlide = vi.fn();
    await show(h(RangeSlider, { label: "size", value: 10, onChange: onSlide }));
    await fill("40");
    expect(onSlide).toHaveBeenCalledWith(40);
  });
});

describe("pop-ups", () => {
  it("close from outside, but not from inside", async () => {
    const onClose = vi.fn();
    await show(h(Modal, { isOpen: true, onClose, title: "hello" }, "text"));
    await click(find(".metro-modal-content"));
    expect(onClose).not.toHaveBeenCalled();
    await click(find(".metro-modal-overlay"));
    expect(onClose).toHaveBeenCalledOnce();

    await show(h(Modal, { isOpen: false, onClose, title: "hello" }, "text"));
    expect(page.innerHTML).toBe("");
  });
});

describe("pivot", () => {
  const tabs = ["one", "two", "three"].map((id) => ({ id, label: id }));
  const open = async (value, props) => {
    const onChange = vi.fn();
    await show(h(Pivot, { tabs, value, onChange, ...props }, h("input")));
    return onChange;
  };
  const swipe = (dx, dy = 0) =>
    act(async () => {
      const body = find(".hios-pivot-body");
      const at = (type, clientX, clientY) => {
        const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
        body.dispatchEvent(event);
      };
      at("pointerdown", 200, 200);
      at("pointerup", 200 + dx, 200 + dy);
    });

  it("changes when a word is tapped", async () => {
    const onChange = await open("one");
    await click(page.querySelectorAll('[role="tab"]')[2]);
    expect(onChange.mock.calls).toEqual([["three"]]);
  });

  it("goes round with the arrow keys", async () => {
    const onChange = await open("one");
    await act(async () =>
      find('[role="tab"]').dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })
      )
    );
    expect(onChange.mock.calls).toEqual([["three"]]);
  });

  it("changes on a sideways swipe, and stops at the ends", async () => {
    const onChange = await open("one");
    await swipe(-30);
    await swipe(-100, 100);
    await swipe(100);
    expect(onChange).not.toHaveBeenCalled();
    await swipe(-100);
    expect(onChange.mock.calls).toEqual([["two"]]);
  });

  it("ignores swipes once something is filled in, or when they're off", async () => {
    const off = await open("two", { swipe: false });
    await swipe(-100);
    expect(off).not.toHaveBeenCalled();

    const typed = await open("two");
    await fill("hello");
    await swipe(-100);
    expect(typed).not.toHaveBeenCalled();
  });
});
