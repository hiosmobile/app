// Shown under the customise button until someone picks a home page layout
import React, { useLayoutEffect, useRef, useState } from "react";
import "./layoutTip.css";

export default function LayoutTip({ onKeep, onSwitch }) {
  const tipRef = useRef(null);
  const [spot, setSpot] = useState(null);

  // Sit below the greeting, with the arrow under its customise button
  useLayoutEffect(() => {
    const board = tipRef.current.parentElement;
    const place = () => {
      const tile = board.querySelector('[data-tile-id="greeting"]');
      if (!tile) return;
      const button = tile.querySelector(".hios-customise-btn");
      const middle = button
        ? button.offsetLeft + button.offsetWidth / 2
        : tile.offsetWidth / 2;
      const arrow = tile.offsetLeft + middle;
      const width = tipRef.current.offsetWidth;
      const left = Math.max(
        0,
        Math.min(arrow - width / 2, board.clientWidth - width)
      );
      setSpot({
        top: tile.offsetTop + tile.offsetHeight + 8,
        left,
        "--arrow": `${arrow - left}px`,
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(board);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={tipRef}
      className="hios-layout-tip"
      aria-labelledby="layout-tip-title"
      style={spot || { visibility: "hidden" }}
    >
      <h2 id="layout-tip-title">your home page uses live tiles</h2>
      <p>
        They turn over to show your points, bookings and the weather. To change
        this later, tap customise, then mode.
      </p>
      <div>
        <button type="button" onClick={onKeep}>
          keep tiles
        </button>
        <button type="button" onClick={onSwitch}>
          switch to cards
        </button>
      </div>
    </section>
  );
}
