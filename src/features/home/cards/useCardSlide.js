// Slides each card from where it was to its new place. Call `remember` just
// before the order changes, and `slide` once the cards have moved.
import { useCallback, useRef } from "react";

export function useCardSlide() {
  const itemRefs = useRef(new Map());
  const prevRectsRef = useRef(new Map());

  const trackCard = useCallback((id, node) => {
    if (node) itemRefs.current.set(id, node);
    else itemRefs.current.delete(id);
  }, []);

  const remember = useCallback(() => {
    const map = new Map();
    itemRefs.current.forEach((el, id) => {
      if (el) map.set(id, el.getBoundingClientRect());
    });
    prevRectsRef.current = map;
  }, []);

  const slide = useCallback(() => {
    if (prevRectsRef.current.size === 0) return;

    itemRefs.current.forEach((el, id) => {
      if (!el) return;
      const prevRect = prevRectsRef.current.get(id);
      if (!prevRect) return;
      const nextRect = el.getBoundingClientRect();
      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;

      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.style.transition = "none";
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        el.getBoundingClientRect();
        el.style.transition = "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "translate3d(0, 0, 0)";
      }
    });

    prevRectsRef.current.clear();
  }, []);

  return { trackCard, remember, slide };
}
