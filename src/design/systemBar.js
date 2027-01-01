// Colours the phone's status bar to match whatever is at the top of the page.
// Android's bottom bar can't change while the app is open. It always uses
// theme_color from public/manifest.json.
import { useEffect, useLayoutEffect, useRef } from "react";

const KEY = "hiosBar"; // index.html reads this too, so it's right from the start

let pageColor = null;
const covers = []; // full-screen pages with their own colour, newest last

function paint() {
  const color = covers.at(-1)?.color ?? pageColor;
  if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
}

function saved() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

function setPage(name, color) {
  pageColor = color;
  localStorage.setItem(KEY, JSON.stringify({ name, color }));
  paint();
}

// Mixed colours come back as "color(srgb 0.3 0.4 0.5)", which not every
// browser can use for its bars
export const plainColor = (color) => {
  const parts = color.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/);
  if (!parts) return color;
  return `rgb(${parts.slice(1).map((part) => Math.round(part * 255)).join(", ")})`;
};

const backgroundOf = (element) => plainColor(getComputedStyle(element).backgroundColor);

// The wallpaper's own filter: saturate(110%) brightness(0.92). See page.css
export function asShown([r, g, b]) {
  const grey = 0.213 * r + 0.715 * g + 0.072 * b;
  const shown = [r, g, b].map((value) =>
    Math.round(Math.min(255, Math.max(0, grey + (value - grey) * 1.1) * 0.92)),
  );
  return `rgb(${shown.join(", ")})`;
}

// The strip along the top of a picture that fills the screen from its middle
export function topStrip(width, height, screenWidth, screenHeight) {
  const scale = Math.max(screenWidth / width, screenHeight / height);
  const w = screenWidth / scale;
  const h = screenHeight / scale;
  return [(width - w) / 2, (height - h) / 2, w, Math.max(1, h * 0.03)];
}

async function topColor(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 8;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.imageSmoothingQuality = "high";
  const strip = topStrip(image.naturalWidth, image.naturalHeight, innerWidth, innerHeight);
  context.drawImage(image, ...strip, 0, 0, 8, 8);
  const { data } = context.getImageData(0, 0, 8, 8);
  const average = [0, 1, 2].map((part) => {
    let total = 0;
    for (let i = part; i < data.length; i += 4) total += data[i];
    return total / 64;
  });
  return asShown(average);
}

// `wallpaper` is a picture's file name, or null for a plain background.
// Changing anything in `watch` can change the plain colour.
export function useBarColor(wallpaper, watch) {
  useLayoutEffect(() => {
    if (!wallpaper) {
      setPage(null, backgroundOf(document.body));
      return;
    }
    const last = saved();
    if (last.name === wallpaper && last.color) {
      setPage(wallpaper, last.color);
      return;
    }
    let current = true;
    topColor(`assets/backgrounds/small/${wallpaper}`)
      .then((color) => current && setPage(wallpaper, color))
      .catch((err) => console.error("Couldn't match the status bar:", err));
    return () => {
      current = false;
    };
  }, [wallpaper, watch]);
}

// For a page that covers the wallpaper. Put the ref on its outside element
export function useCoverBar() {
  const ref = useRef(null);
  // Not a layout effect, as the theme has to be on the page first
  useEffect(() => {
    if (!ref.current) return;
    const cover = { color: backgroundOf(ref.current) };
    covers.push(cover);
    paint();
    return () => {
      covers.splice(covers.indexOf(cover), 1);
      paint();
    };
  }, []);
  return ref;
}
