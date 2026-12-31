// Right-click menu for a live tile, also opened by the keyboard's menu key
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const EDGE = 8;

export default function TileMenu({ x, y, label, items, onClose }) {
  const menuRef = useRef(null);
  const [pos, setPos] = useState({ left: x, top: y });

  // Keep the whole menu on screen, then hand focus back when it closes
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const opener = document.activeElement;
    setPos({
      left: Math.max(EDGE, Math.min(x, window.innerWidth - menu.offsetWidth - EDGE)),
      top: Math.max(EDGE, Math.min(y, window.innerHeight - menu.offsetHeight - EDGE)),
    });
    menu.querySelector("button")?.focus({ preventScroll: true });
    return () => opener?.focus?.({ preventScroll: true });
  }, [x, y]);

  useEffect(() => {
    window.addEventListener("resize", onClose);
    window.addEventListener("scroll", onClose, true);
    return () => {
      window.removeEventListener("resize", onClose);
      window.removeEventListener("scroll", onClose, true);
    };
  }, [onClose]);

  const handleKeyDown = (e) => {
    // Escape should only close the menu, not end editing as well
    e.stopPropagation();
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      onClose();
      return;
    }
    const buttons = [...menuRef.current.querySelectorAll("button")];
    const at = buttons.indexOf(document.activeElement);
    const next = {
      ArrowDown: (at + 1) % buttons.length,
      ArrowUp: (at - 1 + buttons.length) % buttons.length,
      Home: 0,
      End: buttons.length - 1,
    }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      buttons[next].focus();
    }
  };

  return createPortal(
    <div
      className="hios-tile-menu-backdrop"
      onClick={onClose}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        ref={menuRef}
        className="hios-tile-menu"
        role="menu"
        aria-label={label}
        style={pos}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            role={item.checked === undefined ? "menuitem" : "menuitemradio"}
            aria-checked={item.checked}
            tabIndex={-1}
            onClick={() => {
              onClose();
              item.onClick();
            }}
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              {item.checked ? "check" : item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </div>
    </div>,
    document.body
  );
}
