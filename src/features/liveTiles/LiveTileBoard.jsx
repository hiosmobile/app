// src/features/liveTiles/LiveTileBoard.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BREAKPOINT_COLS,
  TILE_SIZE_PRESETS,
  findFirstOpenSlot,
  getBreakpointForWidth,
  projectTilesForCols,
  resolveCollisions,
} from "./tileRegistry";
import MetroLiveTile from "./MetroLiveTiles";
import "./liveTiles.css";

const GAP = 4;

export default function LiveTileBoard({
  layouts,
  editMode,
  currentUser,
  userProfile,
  canAddMore,
  onOpenApp,
  onUpdateTiles,
  onRemoveTile,
  onOpenAddModal,
}) {
  const gridRef = useRef(null);
  const [gridWidth, setGridWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 960
  );
  const [activeInteraction, setActiveInteraction] = useState(null);
  const [openSizeMenuId, setOpenSizeMenuId] = useState(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const update = () => {
      const nextWidth = el.getBoundingClientRect().width;
      if (nextWidth > 0) setGridWidth(nextWidth);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!editMode) {
      setOpenSizeMenuId(null);
      setActiveInteraction(null);
    }
  }, [editMode]);

  const breakpoint = getBreakpointForWidth(gridWidth);
  const cols = BREAKPOINT_COLS[breakpoint];
  const rawCell = (gridWidth - GAP * (cols - 1)) / cols;
  const cellSize = Math.round(Math.max(108, Math.min(156, rawCell)));

  const activeTiles = layouts?.[breakpoint] || [];

  const displayTiles = useMemo(
    () => projectTilesForCols(activeTiles, cols),
    [activeTiles, cols]
  );

  const maxRow = useMemo(() => {
    const fromTiles = displayTiles.reduce((m, t) => Math.max(m, t.y + t.h), 0);
    const fromPreview = activeInteraction
      ? activeInteraction.y + activeInteraction.h
      : 0;
    return Math.max(fromTiles, fromPreview);
  }, [displayTiles, activeInteraction]);

  const visibleRows = editMode ? Math.max(4, maxRow + 2) : Math.max(1, maxRow);

  const pinSlot = useMemo(() => {
    if (!editMode || !canAddMore) return null;
    return findFirstOpenSlot(displayTiles, 1, 1, cols);
  }, [editMode, canAddMore, displayTiles, cols]);

  const commitChange = (tileId, nextRect) => {
    const nextList = displayTiles.map((t) =>
      t.id === tileId ? { ...t, ...nextRect } : t
    );
    const resolved = resolveCollisions(nextList, tileId, cols);
    onUpdateTiles(resolved, breakpoint);
  };

  const startMove = (e, tile) => {
    if (!editMode) return;
    if (e.target.closest("button")) return;

    e.preventDefault();
    setOpenSizeMenuId(null);

    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return;

    const colPitch = (rect.width + GAP) / cols;
    const rowPitch = cellSize + GAP;
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const pointerId = e.pointerId;

    let currentX = tile.x;
    let currentY = tile.y;
    let hasMoved = false;

    const onPointerMove = (moveEvt) => {
      if (moveEvt.pointerId !== pointerId) return;
      const dx = moveEvt.clientX - startClientX;
      const dy = moveEvt.clientY - startClientY;

      if (!hasMoved && Math.hypot(dx, dy) < 5) return;
      hasMoved = true;

      currentX = Math.max(
        0,
        Math.min(cols - tile.w, Math.round(tile.x + dx / colPitch))
      );
      currentY = Math.max(0, Math.round(tile.y + dy / rowPitch));

      setActiveInteraction({
        mode: "move",
        id: tile.id,
        x: currentX,
        y: currentY,
        w: tile.w,
        h: tile.h,
        dx,
        dy,
      });
    };

    const onPointerUp = (upEvt) => {
      if (upEvt.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      setActiveInteraction(null);

      if (hasMoved && (currentX !== tile.x || currentY !== tile.y)) {
        commitChange(tile.id, {
          x: currentX,
          y: currentY,
          w: tile.w,
          h: tile.h,
        });
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  };

  const startResize = (e, tile) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();

    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return;

    const colPitch = (rect.width + GAP) / cols;
    const rowPitch = cellSize + GAP;
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const pointerId = e.pointerId;
    const maxW = Math.min(4, cols - tile.x);

    let nextW = tile.w;
    let nextH = tile.h;
    let hasDragged = false;

    const onPointerMove = (moveEvt) => {
      if (moveEvt.pointerId !== pointerId) return;
      const dx = moveEvt.clientX - startClientX;
      const dy = moveEvt.clientY - startClientY;

      if (!hasDragged && Math.hypot(dx, dy) < 6) return;
      hasDragged = true;
      setOpenSizeMenuId(null);

      nextW = Math.max(1, Math.min(maxW, Math.round(tile.w + dx / colPitch)));
      nextH = Math.max(1, Math.min(2, Math.round(tile.h + dy / rowPitch)));

      setActiveInteraction({
        mode: "resize",
        id: tile.id,
        x: tile.x,
        y: tile.y,
        w: nextW,
        h: nextH,
        dx: 0,
        dy: 0,
      });
    };

    const onPointerUp = (upEvt) => {
      if (upEvt.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      setActiveInteraction(null);

      if (hasDragged) {
        if (nextW !== tile.w || nextH !== tile.h) {
          commitChange(tile.id, {
            x: tile.x,
            y: tile.y,
            w: nextW,
            h: nextH,
          });
        }
      } else {
        setOpenSizeMenuId((curr) => (curr === tile.id ? null : tile.id));
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  };

  const applySizePreset = (tile, w, h) => {
    const safeW = Math.min(w, cols);
    const safeX = Math.min(tile.x, Math.max(0, cols - safeW));
    setOpenSizeMenuId(null);
    commitChange(tile.id, { x: safeX, y: tile.y, w: safeW, h });
  };

  return (
    <div
      ref={gridRef}
      className="hios-live-grid"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${visibleRows}, ${cellSize}px)`,
      }}
    >
      {editMode &&
        Array.from({ length: visibleRows * cols }, (_, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          return (
            <div
              key={`slot-${r}-${c}`}
              className="hios-grid-slot"
              style={{
                gridColumn: `${c + 1} / span 1`,
                gridRow: `${r + 1} / span 1`,
              }}
            />
          );
        })}

      {activeInteraction && (
        <div
          className="hios-drop-preview"
          style={{
            gridColumn: `${activeInteraction.x + 1} / span ${activeInteraction.w}`,
            gridRow: `${activeInteraction.y + 1} / span ${activeInteraction.h}`,
          }}
        >
          <span className="hios-drop-preview-label">
            {activeInteraction.w}×{activeInteraction.h}
          </span>
        </div>
      )}

      {displayTiles.map((tile) => {
        const isDragging =
          activeInteraction?.mode === "move" &&
          activeInteraction.id === tile.id;
        const isResizing =
          activeInteraction?.mode === "resize" &&
          activeInteraction.id === tile.id;
        const shownW = isResizing ? activeInteraction.w : tile.w;
        const shownH = isResizing ? activeInteraction.h : tile.h;

        const sizeClasses = [
          shownW === 1 && shownH === 1 ? "is-size-small" : "",
          shownH === 1 ? "is-row-1" : "",
          shownW >= 3 && shownH >= 2 ? "is-size-wide-tall" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div
            key={tile.id}
            className={`hios-live-tile hios-tile-${tile.id} ${sizeClasses} ${
              editMode ? "is-editing" : ""
            } ${isDragging ? "is-dragging" : ""}`}
            style={{
              gridColumn: `${tile.x + 1} / span ${shownW}`,
              gridRow: `${tile.y + 1} / span ${shownH}`,
              transform: isDragging
                ? `translate3d(${activeInteraction.dx}px, ${activeInteraction.dy}px, 0)`
                : undefined,
            }}
            onPointerDown={(e) => startMove(e, tile)}
            onClick={() => {
              if (!editMode) onOpenApp(tile.id);
            }}
          >
            <MetroLiveTile
              tile={{ ...tile, w: shownW, h: shownH }}
              currentUser={currentUser}
              userProfile={userProfile}
              editMode={editMode}
            />

            {editMode && (
              <>
                <span className="hios-tile-drag-badge">
                  <span
                    className="material-symbols-rounded"
                    style={{ fontSize: "14px" }}
                  >
                    drag_indicator
                  </span>
                  {shownW}×{shownH}
                </span>

                <button
                  type="button"
                  title="unpin tile"
                  className="hios-tile-unpin-btn"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveTile(tile.id);
                  }}
                >
                  <span
                    className="material-symbols-rounded"
                    style={{ fontSize: "15px" }}
                  >
                    close
                  </span>
                </button>

                {openSizeMenuId === tile.id && (
                  <div
                    className="hios-size-popover"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    {TILE_SIZE_PRESETS.filter((p) => p.w <= cols).map(
                      (preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          className={`hios-size-preset-btn ${
                            tile.w === preset.w && tile.h === preset.h
                              ? "is-active"
                              : ""
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            applySizePreset(tile, preset.w, preset.h);
                          }}
                        >
                          {preset.label}
                        </button>
                      )
                    )}
                  </div>
                )}

                <button
                  type="button"
                  title="drag to resize or tap for sizes"
                  className="hios-tile-resize-grip"
                  onPointerDown={(e) => startResize(e, tile)}
                >
                  <span
                    className="material-symbols-rounded"
                    style={{ fontSize: "16px" }}
                  >
                    south_east
                  </span>
                </button>
              </>
            )}
          </div>
        );
      })}

      {editMode && canAddMore && pinSlot && (
        <div
          className="hios-tile-pin-slot"
          style={{
            gridColumn: `${pinSlot.x + 1} / span 1`,
            gridRow: `${pinSlot.y + 1} / span 1`,
          }}
          onClick={onOpenAddModal}
        >
          <span
            className="material-symbols-rounded"
            style={{ fontSize: "28px", opacity: 0.78 }}
          >
            add
          </span>
          <span className="hios-tile-title">pin</span>
        </div>
      )}
    </div>
  );
}
