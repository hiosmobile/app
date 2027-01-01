import { useEffect, useRef, useState } from "react";
import { Card } from "./Cards";

/**
 * Pivot - Windows Phone style section headers on a glass card.
 * Tap a word, use the arrow keys, or swipe the content sideways.
 *
 * <Pivot tabs={[{ id, label, description }]} value={id} onChange={setId}>
 *   {content for the current tab}
 * </Pivot>
 */

// Swipes that start on these belong to the control, not the pivot
const ownsHorizontalSwipe = (node, stopAt) => {
  for (let el = node; el && el !== stopAt; el = el.parentElement) {
    if (el.matches("input, textarea, select, .hios-no-swipe")) return true;
    const scrolls = /auto|scroll/.test(getComputedStyle(el).overflowX);
    if (scrolls && el.scrollWidth > el.clientWidth + 1) return true;
  }
  return false;
};

export const Pivot = ({
  tabs,
  value,
  onChange,
  className = "",
  swipe = true, // turn off where a swipe could lose embedded form entries
  children,
}) => {
  const startRef = useRef(null);
  const typedRef = useRef(false);
  const tabRefs = useRef([]);
  const index = Math.max(0, tabs.findIndex((tab) => tab.id === value));
  const current = tabs[index];

  // Which way to slide, however the tab was changed
  const [seen, setSeen] = useState({ index, direction: null });
  if (seen.index !== index) {
    setSeen({ index, direction: index > seen.index ? "next" : "prev" });
  }
  const { direction } = seen;

  useEffect(() => {
    typedRef.current = false;
    // On narrow screens, keep the current word in view
    const header = tabRefs.current[index];
    const row = header?.parentElement;
    if (!row) return;
    const left = header.offsetLeft - row.offsetLeft;
    const overflowsRight = left + header.offsetWidth > row.scrollLeft + row.clientWidth;
    if (left < row.scrollLeft || overflowsRight) {
      row.scrollTo({ left, behavior: "smooth" });
    }
  }, [index]);

  // Once something has been filled in, a stray swipe mustn't throw it away
  const markTyped = () => {
    typedRef.current = true;
  };

  const goTo = (next) => {
    if (next < 0 || next >= tabs.length || next === index) return;
    onChange(tabs[next].id);
  };

  const handleKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + tabs.length) % tabs.length;
    goTo(next);
    tabRefs.current[next]?.focus();
  };

  const handlePointerDown = (e) => {
    startRef.current =
      !swipe ||
      e.pointerType === "mouse" ||
      typedRef.current ||
      // Popups drawn outside the page still report their events here
      !e.currentTarget.contains(e.target) ||
      ownsHorizontalSwipe(e.target, e.currentTarget)
        ? null
        : { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e) => {
    const start = startRef.current;
    startRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    // Mostly sideways, and far enough to be deliberate
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    goTo(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="hios-pivot">
      <Card className={className} bodyClass="py-3">
        <div className="hios-pivot-headers" role="tablist">
          {tabs.map((tab, i) => (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={i === index}
              tabIndex={i === index ? 0 : -1}
              className={`hios-pivot-header ${i === index ? "is-active" : ""}`}
              onClick={() => goTo(i)}
              onKeyDown={handleKeyDown}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {current?.description && (
          // Keyed by tab, so the new text animates in on each change
          <p
            key={value}
            className={`hios-pivot-description ${direction ? "is-changing" : ""}`}
          >
            {current.description}
          </p>
        )}
      </Card>

      <div
        className="hios-pivot-body"
        role="tabpanel"
        aria-label={current?.label}
        onChangeCapture={markTyped}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          startRef.current = null;
        }}
      >
        <div
          key={value}
          className={direction ? `hios-pivot-slide-${direction}` : undefined}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
