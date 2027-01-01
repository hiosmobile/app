import React, { useEffect, useRef, useState } from "react";
import { Card } from "../../design/HiMaterial";

export default function ThemeCarousel({
  title,
  packKey,
  themes,
  activeValue,
  isEnabled,
  onSelect,
  getThumbnailUrl,
  cardClassName,
  delayClass,
  activeTab,
}) {
  const stripRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = () => {
    const el = stripRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 4) {
      setScrollProgress(1);
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setScrollProgress(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
  };

  useEffect(() => {
    // Also runs once at the start
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(stripRef.current);
    return () => observer.disconnect();
  }, [activeTab, themes.length]);

  const scrollByStep = (direction) => {
    const el = stripRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const activeTheme = themes.find((t) => t.value === activeValue);
  const showNavButtons = canScrollLeft || canScrollRight;
  const subtitleText = !isEnabled
    ? "wallpapers off"
    : activeTheme
    ? activeTheme.label
    : `${themes.length} ${themes.length === 1 ? "item" : "items"}`;

  return (
    <Card
      className={`h-100 ${cardClassName || ""} ${delayClass || ""} text-start`}
      bodyClass="d-flex flex-column h-100"
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: "10px",
          marginBottom: "8px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: "8px",
            minWidth: 0,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: "var(--text-title)",
              fontWeight: 300,
              letterSpacing: "-0.02em",
              textTransform: "lowercase",
              color: "var(--onBackground)",
            }}
          >
            {title}
          </span>
          <span
            style={{
              fontSize: "var(--text-small)",
              fontWeight: 400,
              opacity: 0.72,
              textTransform: "lowercase",
              whiteSpace: "nowrap",
            }}
          >
            {subtitleText}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "2px",
            flexShrink: 0,
            visibility: showNavButtons ? "visible" : "hidden",
          }}
        >
          <button
            type="button"
            aria-label={`scroll ${packKey} left`}
            disabled={!canScrollLeft}
            onClick={() => scrollByStep(-1)}
            style={{
              width: "28px",
              height: "28px",
              borderRadius: 0,
              border: "1px solid var(--outline)",
              background: canScrollLeft
                ? "var(--secondaryContainer)"
                : "transparent",
              color: "var(--onSecondaryContainer)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: canScrollLeft ? 1 : 0.3,
              cursor: canScrollLeft ? "pointer" : "default",
            }}
          >
            <span
              className="material-symbols-sharp"
              style={{ fontSize: "var(--icon-small)" }}
            >
              chevron_left
            </span>
          </button>
          <button
            type="button"
            aria-label={`scroll ${packKey} right`}
            disabled={!canScrollRight}
            onClick={() => scrollByStep(1)}
            style={{
              width: "28px",
              height: "28px",
              borderRadius: 0,
              border: "1px solid var(--outline)",
              background: canScrollRight
                ? "var(--secondaryContainer)"
                : "transparent",
              color: "var(--onSecondaryContainer)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: canScrollRight ? 1 : 0.3,
              cursor: canScrollRight ? "pointer" : "default",
            }}
          >
            <span
              className="material-symbols-sharp"
              style={{ fontSize: "var(--icon-small)" }}
            >
              chevron_right
            </span>
          </button>
        </div>
      </div>

      <div
        ref={stripRef}
        onScroll={updateScrollState}
        style={{
          display: "flex",
          gap: "4px",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
          marginTop: "auto",
        }}
      >
        {themes.map((theme) => {
          const isActive = isEnabled && activeValue === theme.value;

          return (
            <button
              key={theme.value}
              type="button"
              onClick={() => onSelect(theme.value)}
              style={{
                position: "relative",
                flex: "0 0 192px",
                height: "124px",
                padding: 0,
                border: isActive
                  ? "2px solid var(--primary)"
                  : "1px solid color-mix(in srgb, var(--outline) 40%, transparent)",
                borderRadius: 0,
                overflow: "hidden",
                cursor: "pointer",
                scrollSnapAlign: "start",
                backgroundColor: "var(--secondaryContainer)",
                backgroundImage: getThumbnailUrl(theme.value),
                backgroundSize: "cover",
                backgroundPosition: "center",
                textAlign: "left",
              }}
            >
              {isActive && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: "5px",
                    backgroundColor: "var(--primary)",
                    zIndex: 2,
                  }}
                />
              )}

              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                }}
              >
                <div
                  style={{
                    backgroundColor: isActive
                      ? "color-mix(in srgb, var(--primary) 90%, #000000 10%)"
                      : "rgba(0, 0, 0, 0.72)",
                    color: isActive ? "var(--onPrimary)" : "#ffffff",
                    padding: isActive ? "7px 10px 7px 12px" : "7px 10px",
                    fontSize: "var(--text-body)",
                    fontWeight: isActive ? 600 : 300,
                    letterSpacing: "-0.02em",
                    textTransform: "lowercase",
                    lineHeight: 1.15,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {theme.label}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        style={{
          height: "2px",
          borderRadius: 0,
          backgroundColor: showNavButtons
            ? "color-mix(in srgb, var(--outline) 28%, transparent)"
            : "transparent",
          marginTop: "6px",
          overflow: "hidden",
        }}
      >
        {showNavButtons && (
          <div
            style={{
              height: "100%",
              width: `${Math.max(18, scrollProgress * 100)}%`,
              borderRadius: 0,
              backgroundColor: "var(--primary)",
              transition: "width 0.12s ease-out",
            }}
          />
        )}
      </div>
    </Card>
  );
}
