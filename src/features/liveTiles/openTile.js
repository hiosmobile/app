// src/features/liveTiles/openTile.js
// Grows a tile until it fills the screen, then shows the page behind it.
// Going back to Home shrinks the page into the tile it came from.
import "./openTile.css";

const GROW_MS = 250;
const SHRINK_MS = 280;
const FADE_MS = 200;
const SETTLE_MS = 60; // time for the next page to draw and reset its scroll
const EASING = "cubic-bezier(0.1, 0.9, 0.2, 1)";

let busy = false;
let last = null; // the tile Home was left by

const reducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const findTile = (id) =>
  document.querySelector(`[data-tile-id="${id}"], [data-widget-id="${id}"]`);

const scroller = () => document.querySelector(".main-content");

// How the splash looks when it is the same size as the tile
function tileFrame(el) {
  const box = el.getBoundingClientRect();
  const { innerWidth: w, innerHeight: h } = window;
  const inset = [box.top, w - box.right, h - box.bottom, box.left]
    .map((side) => `${Math.max(0, side)}px`)
    .join(" ");
  return {
    clip: { clipPath: `inset(${inset})` },
    icon: {
      translate: `${box.left + box.width / 2 - w / 2}px ${
        box.top + box.height / 2 - h / 2
      }px`,
      scale: "0.6",
    },
  };
}

const FULL = {
  clip: { clipPath: "inset(0px 0px 0px 0px)" },
  icon: { translate: "0px 0px", scale: "1" },
};

function addSplash(iconName) {
  const splash = document.createElement("div");
  splash.className = "hios-splash";
  splash.setAttribute("aria-hidden", "true");
  const icon = document.createElement("span");
  icon.className = "material-symbols-sharp";
  icon.textContent = iconName;
  splash.append(icon);
  document.body.append(splash);
  return { splash, icon };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Slow phones can take a while to draw a new page, so follow the real frames.
// The time limits are for hidden tabs, where frames and animations can stall.
const pageDrawn = () =>
  Promise.race([
    new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    ),
    wait(1000),
  ]);

const finished = (animation, duration) =>
  Promise.race([animation.finished.catch(() => {}), wait(duration + 700)]);

function play({ splash, icon }, from, to, duration) {
  const timing = { duration, easing: EASING, fill: "both" };
  icon.animate([from.icon, to.icon], timing);
  return finished(splash.animate([from.clip, to.clip], timing), duration);
}

async function fadeOut(splash) {
  const fade = splash.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: FADE_MS,
    fill: "both",
  });
  await finished(fade, FADE_MS);
  splash.remove();
  busy = false;
}

// Grow from any element, then call `go` to change page
export async function openFrom(el, icon, go) {
  if (busy) return;
  if (!el?.animate || reducedMotion()) {
    go();
    return;
  }
  busy = true;
  const parts = addSplash(icon);
  await play(parts, tileFrame(el), FULL, GROW_MS);
  go();
  await wait(SETTLE_MS);
  await pageDrawn();
  fadeOut(parts.splash);
}

export function openTile(id, icon, go) {
  if (busy) return;
  last = { id, icon, scroll: scroller()?.scrollTop || 0 };
  openFrom(findTile(id), icon, go);
}

export const cameFromTile = () => last !== null;

export const forgetTile = () => {
  last = null;
};

// Call as Home appears again
export async function closeToTile() {
  if (!last) return;
  const { id, icon, scroll } = last;
  last = null;

  const animated = !busy && !reducedMotion() && document.body.animate;
  const parts = animated ? addSplash(icon) : null;
  if (parts) busy = true;

  await wait(SETTLE_MS);
  scroller()?.scrollTo({ top: scroll, behavior: "instant" });
  if (!parts) return;

  await pageDrawn();
  const el = findTile(id);
  const box = el?.getBoundingClientRect();
  if (box && box.bottom > 0 && box.top < window.innerHeight) {
    await play(parts, FULL, tileFrame(el), SHRINK_MS);
  }
  fadeOut(parts.splash);
}
