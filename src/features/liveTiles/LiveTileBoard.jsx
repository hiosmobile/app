// src/features/liveTiles/LiveTileBoard.jsx
import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  BREAKPOINT_COLS,
  TILE_SIZE_PRESETS,
  compactRows,
  findFirstOpenSlot,
  getBreakpointForWidth,
  getSizeIndex,
  projectTilesForCols,
  resolveCollisions,
  sizeForTile,
} from "./tileRegistry";
import MetroLiveTile from "./MetroLiveTiles";
import "./liveTiles.css";

const GAP = 4;
const LONG_PRESS_MS = 450;

// Height of the page title boxes (PageHeader), so the full width greeting
// matches them: padding and description, plus the title's line
function headerHeight() {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const title = Math.min(2.75 * rem, Math.max(2 * rem, window.innerWidth * 0.08));
  return Math.round(4.25 * rem + 1.15 * title);
}

const TILE_NAMES = {
  greeting: "Greeting",
  weather: "Weather",
  calendar: "Calendar",
  pointsBalance: "Points balance",
  rewardsCode: "Member pass",
  pinVisit: "HiCafe visit",
  pinBarista: "Barista",
  pinProfile: "Profile",
  pinEat: "Eat",
  pinStay: "Stay",
  pinRewards: "Rewards",
  pinHelp: "Help",
  offers: "Offers",
  myUsual: "My usual",
};

export default function LiveTileBoard({
  layouts,
  editMode,
  tileOpacity = 70,
  currentUser,
  userProfile,
  canAddMore,
  onOpenApp,
  onUpdateTiles,
  onRemoveTile,
  onOpenAddModal,
  onStartEdit,
  onEndEdit,
}) {
  const gridRef = useRef(null);
  const pressRef = useRef(null);
  const suppressClickRef = useRef(false);
  const downOnGridRef = useRef(false);
  const positionsRef = useRef({ cellSize: 0, tiles: new Map() });
  const dropRef = useRef(null);
  const [gridWidth, setGridWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 960
  );
  const [drag, setDrag] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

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
      setSelectedId(null);
      setDrag(null);
      return;
    }
    const onKey = (e) => {
      if (e.key === "Escape") onEndEdit?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editMode, onEndEdit]);

  useEffect(() => () => clearTimeout(pressRef.current?.timer), []);

  const breakpoint = getBreakpointForWidth(gridWidth);
  const cols = BREAKPOINT_COLS[breakpoint];
  const cellSize = (gridWidth - GAP * (cols - 1)) / cols;
  const activeTiles = layouts?.[breakpoint];

  const displayTiles = useMemo(
    () => compactRows(projectTilesForCols(activeTiles || [], cols)),
    [activeTiles, cols]
  );

  const rows = displayTiles.reduce((m, t) => Math.max(m, t.y + t.h), 0);
  const visibleRows = Math.max(
    1,
    editMode ? rows + 2 : rows,
    drag ? drag.y + drag.h : 0
  );

  // Every row is a square cell, apart from the one holding the wide greeting
  const greeting = displayTiles.find(
    (t) => t.id === "greeting" && t.w >= 3 && t.h === 1
  );
  const greetingHeight = greeting ? headerHeight() : 0;
  const rowHeight = (row) => (row === greeting?.y ? greetingHeight : cellSize);
  const rowTop = (row) => {
    let top = 0;
    for (let i = 0; i < row; i += 1) top += rowHeight(i) + GAP;
    return top;
  };

  // Glide tiles to their new places instead of letting them jump
  useLayoutEffect(() => {
    if (drag || !gridRef.current) return;
    const last = positionsRef.current;
    const sameGrid = last.cellSize === cellSize;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tiles = new Map();

    gridRef.current.querySelectorAll("[data-tile-id]").forEach((el) => {
      const id = el.dataset.tileId;
      // offsetLeft/Top ignore transforms, so they give the true grid slot
      const next = { x: el.offsetLeft, y: el.offsetTop };
      tiles.set(id, next);

      const prev = last.tiles.get(id);
      if (!prev || !sameGrid || reduced || !el.animate) return;
      // A dropped tile starts from where it was let go
      const drop = dropRef.current?.id === id ? dropRef.current : null;
      const dx = prev.x - next.x + (drop?.dx || 0);
      const dy = prev.y - next.y + (drop?.dy || 0);
      if (!dx && !dy) return;
      el.animate(
        [{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }],
        { duration: 280, easing: "cubic-bezier(0.1, 0.9, 0.2, 1)" }
      );
    });

    dropRef.current = null;
    positionsRef.current = { cellSize, tiles };
  });

  const pinSlot =
    editMode && canAddMore
      ? findFirstOpenSlot(displayTiles, 1, 1, cols)
      : null;

  const commitChange = (tileId, nextRect) => {
    const current = displayTiles.find((t) => t.id === tileId);
    const movingDown = nextRect.y > current.y;
    const nextList = displayTiles.map((t) =>
      t.id === tileId ? { ...t, ...nextRect } : t
    );
    onUpdateTiles(
      compactRows(resolveCollisions(nextList, tileId, cols, movingDown)),
      breakpoint
    );
  };

  const cycleSize = (tile) => {
    const next =
      TILE_SIZE_PRESETS[
        (getSizeIndex(tile.w, tile.h) + 1) % TILE_SIZE_PRESETS.length
      ];
    const { w, h } = sizeForTile(tile.id, next, cols);
    commitChange(tile.id, { w, h, x: Math.min(tile.x, cols - w) });
  };

  const endPress = () => {
    clearTimeout(pressRef.current?.timer);
    pressRef.current = null;
  };

  const startMove = (e, tile) => {
    const colPitch = cellSize + GAP;
    const startX = e.clientX;
    const startY = e.clientY;
    const pointerId = e.pointerId;
    let x = tile.x;
    let y = tile.y;
    let moved = false;
    let offset = null;

    const onMove = (ev) => {
      if (ev.pointerId !== pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      x = Math.max(
        0,
        Math.min(cols - tile.w, Math.round(tile.x + dx / colPitch))
      );
      // The row whose top is nearest to where the tile is being held
      const top = rowTop(tile.y) + dy;
      y = 0;
      while (rowTop(y) + rowHeight(y) / 2 < top) y += 1;
      offset = { id: tile.id, dx, dy };
      setDrag({ x, y, w: tile.w, h: tile.h, ...offset });
    };

    const onUp = (ev) => {
      if (ev.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      dropRef.current = offset;
      setDrag(null);
      if (ev.type === "pointerup" && moved && (x !== tile.x || y !== tile.y)) {
        commitChange(tile.id, { x, y });
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const handlePointerDown = (e, tile) => {
    if (e.button !== 0 || e.target.closest("button")) return;
    suppressClickRef.current = false;

    if (editMode) {
      if (selectedId === tile.id) startMove(e, tile);
      return;
    }

    pressRef.current = {
      x: e.clientX,
      y: e.clientY,
      timer: setTimeout(() => {
        suppressClickRef.current = true;
        setSelectedId(tile.id);
        onStartEdit?.();
      }, LONG_PRESS_MS),
    };
  };

  const handlePointerMove = (e) => {
    const press = pressRef.current;
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) {
      endPress();
    }
  };

  const handleClick = (tile) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (editMode) setSelectedId(tile.id);
    else onOpenApp(tile.id);
  };

  const handleKeyDown = (e, tile) => {
    if (e.target !== e.currentTarget) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick(tile);
      return;
    }

    const step = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];

    if (editMode && selectedId === tile.id && step) {
      e.preventDefault();
      commitChange(tile.id, {
        x: Math.max(0, Math.min(cols - tile.w, tile.x + step[0])),
        y: Math.max(0, tile.y + step[1]),
      });
    }
  };

  return (
    <div
      ref={gridRef}
      className="hios-live-grid"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: Array.from(
          { length: visibleRows },
          (_, row) => `${rowHeight(row)}px`
        ).join(" "),
        // Text and icons grow with the tiles on wide screens
        "--tile-scale": Math.max(1, Math.min(1.45, cellSize / 100)),
        "--hios-tile-opacity": `${tileOpacity}%`,
        "--hios-tile-blur": `${Math.round(tileOpacity * 0.3)}px`,
      }}
      onPointerDown={(e) => {
        downOnGridRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // Releasing a long-press can land on the grid as the header grows,
        // so only a press that also started on empty space ends editing.
        if (editMode && downOnGridRef.current && e.target === e.currentTarget) {
          onEndEdit?.();
        }
      }}
    >
      {drag && (
        <div
          className="hios-drop-preview"
          style={{
            gridColumn: `${drag.x + 1} / span ${drag.w}`,
            gridRow: `${drag.y + 1} / span ${drag.h}`,
          }}
        />
      )}

      {displayTiles.map((tile, index) => {
        const isDragging = drag?.id === tile.id;
        const isSelected = editMode && selectedId === tile.id;
        const isSmall = tile.w === 1 && tile.h === 1;

        const classes = [
          "hios-live-tile",
          `hios-tile-${tile.id}`,
          isSmall && "is-size-small",
          tile.w >= 3 && "is-size-wide-tall",
          editMode && "is-editing",
          isSelected && "is-selected",
          isDragging && "is-dragging",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div
            key={tile.id}
            data-tile-id={tile.id}
            role="button"
            tabIndex={0}
            aria-label={isSmall ? TILE_NAMES[tile.id] : undefined}
            aria-pressed={editMode ? isSelected : undefined}
            className={classes}
            style={{
              gridColumn: `${tile.x + 1} / span ${tile.w}`,
              gridRow: `${tile.y + 1} / span ${tile.h}`,
              translate: isDragging ? `${drag.dx}px ${drag.dy}px` : undefined,
              // Same stagger as .delay-1, .delay-2... elsewhere in the app
              "--enter-delay": `${Math.min(0.5, 0.05 * (index + 2))}s`,
            }}
            onPointerDown={(e) => handlePointerDown(e, tile)}
            onPointerMove={handlePointerMove}
            onPointerUp={endPress}
            onPointerCancel={endPress}
            onPointerLeave={endPress}
            onContextMenu={(e) => e.preventDefault()}
            onClick={() => handleClick(tile)}
            onKeyDown={(e) => handleKeyDown(e, tile)}
          >
            <MetroLiveTile
              tile={tile}
              currentUser={currentUser}
              userProfile={userProfile}
              editMode={editMode}
              showSmallLabel={breakpoint !== "mobile"}
            />

            {isSelected && !isDragging && (
              <>
                {tile.id !== "greeting" && (
                  <button
                    type="button"
                    aria-label={`Unpin ${TILE_NAMES[tile.id]}`}
                    className="hios-tile-btn hios-tile-unpin-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveTile(tile.id);
                    }}
                  >
                    <span className="material-symbols-rounded" aria-hidden="true">
                      keep_off
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Resize ${TILE_NAMES[tile.id]}`}
                  className="hios-tile-btn hios-tile-resize-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    cycleSize(tile);
                  }}
                >
                  <span className="material-symbols-rounded" aria-hidden="true">
                    south_east
                  </span>
                </button>
              </>
            )}
          </div>
        );
      })}

      {pinSlot && (
        <button
          type="button"
          className="hios-tile-pin-slot"
          style={{
            gridColumn: `${pinSlot.x + 1} / span 1`,
            gridRow: `${pinSlot.y + 1} / span 1`,
          }}
          onClick={onOpenAddModal}
        >
          <span className="material-symbols-rounded" aria-hidden="true">
            add
          </span>
          <span className="hios-tile-title">Pin</span>
        </button>
      )}
    </div>
  );
}
