// Windows 10 style "Reveal highlight": a light that follows the pointer (or
// shows where you tap) and picks out the edges of anything close to it.
//
// It draws on its own layer above the page, so the app's elements are never
// changed and the light isn't clipped by their overflow.
import { useEffect } from "react";
import "./revealHighlight.css";

// Add a selector here to give something else the effect
const TARGETS = [
  ".hios-live-tile",
  ".metro-list-btn",
  ".metro-tile-btn",
  ".form-select:not(:disabled)",
  ".sub-header-tab",
  ".hios-edit-action",
  ".hios-admin-row",
  ".hios-admin-stat",
  ".side-rail a",
  ".nav-item",
  ".bottom-nav-profile",
].join(",");

// How close the pointer must be before an edge starts to light up, in pixels
const REACH = 90;

export default function RevealHighlight() {
  useEffect(() => {
    const layer = document.createElement("div");
    layer.className = "hios-reveal-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    let frame = 0;
    let point = null;
    let stopAt = 0; // when a tap's fade out has finished

    const clear = () => {
      point = null;
      cancelAnimationFrame(frame);
      frame = 0;
      layer.classList.remove("is-on");
    };

    // Removes the boxes straight away, so none are left behind where a button was
    const hide = () => {
      clear();
      layer.replaceChildren();
    };

    // Runs every frame while the light shows, so it stays on its buttons when
    // the page scrolls or things move without the pointer moving
    const draw = (now) => {
      frame = 0;
      if (!point || (stopAt && now > stopAt)) return;
      const { x, y } = point;
      let used = 0;

      document.querySelectorAll(TARGETS).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;

        // Nearest point of the element to the pointer
        const nx = Math.min(Math.max(x, r.left + 2), r.right - 2);
        const ny = Math.min(Math.max(y, r.top + 2), r.bottom - 2);
        const distance = Math.hypot(x - nx, y - ny);
        if (distance > REACH) return;

        // Skip anything hidden behind a popup or the nav bar
        const hit = document.elementFromPoint(nx, ny);
        if (!hit || !el.contains(hit)) return;

        const box = layer.children[used] || layer.appendChild(
          document.createElement("div")
        );
        used += 1;
        const name = `hios-reveal${distance <= 2 ? " is-over" : ""}`;
        const css = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(el).borderRadius};--x:${x - r.left}px;--y:${y - r.top}px`;
        if (box.className !== name) box.className = name;
        if (box.dataset.css !== css) box.style.cssText = box.dataset.css = css;
      });

      while (layer.children.length > used) layer.lastChild.remove();
      frame = requestAnimationFrame(draw);
    };

    const show = (e) => {
      point = { x: e.clientX, y: e.clientY };
      stopAt = 0;
      layer.classList.add("is-on");
      if (!frame) frame = requestAnimationFrame(draw);
    };

    // Touch has no hover, so the light appears on tap and fades on release
    const release = (e) => {
      if (e.pointerType !== "mouse") {
        stopAt = performance.now() + 350;
        layer.classList.remove("is-on");
      }
    };

    document.addEventListener("pointermove", show, { passive: true });
    document.addEventListener("pointerdown", show, { passive: true });
    document.addEventListener("pointerup", release, { passive: true });
    document.addEventListener("pointercancel", hide, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("hashchange", hide);

    return () => {
      hide();
      document.removeEventListener("pointermove", show);
      document.removeEventListener("pointerdown", show);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("hashchange", hide);
      layer.remove();
    };
  }, []);

  return null;
}
