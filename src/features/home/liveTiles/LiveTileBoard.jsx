import React, {
  useCallback,
  useContext,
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
import TileMenu from "./TileMenu";
import { ThemeContext } from "../../../design/ThemeContext";
import { textScale } from "../../../design/accessibility";
import { reducedMotion } from "../../../design/motion";
import "./liveTiles.css";

const GAP = 4;
const LONG_PRESS_MS = 450;
const EDIT_HOLD_MS = 200; // picking up another tile once already editing
const HINT_KEY = "hios.liveTiles.editHint";
const HINT_MAX_VIEWS = 5;
let hintCounted = false; // once per launch, not every return to home

// How many times the "hold a tile" hint has been shown
function hintViews() {
  try {
    return Number(localStorage.getItem(HINT_KEY)) || 0;
  } catch {
    return HINT_MAX_VIEWS;
  }
}

function saveHintViews(count) {
  try {
    localStorage.setItem(HINT_KEY, String(count));
  } catch {
    // Private browsing: the hint just shows again next time
  }
}

const SIZE_ICONS = {
  small: "crop_square",
  medium: "grid_view",
  wide: "crop_16_9",
};

// Height of the page title boxes (PageHeader), so the full width greeting
// matches them: padding and description, plus the title's line
function headerHeight() {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const title = Math.min(2.75 * rem, Math.max(2 * rem, window.innerWidth * 0.08));
  return 4.125 * rem + 1.15 * title + 1; // 1px for the two hairline borders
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
  const [menu, setMenu] = useState(null);
  const [showHint, setShowHint] = useState(() => hintViews() < HINT_MAX_VIEWS);
  const movingRef = useRef(false);
  const pointerTypeRef = useRef("");
  const closeMenu = useCallback(() => setMenu(null), []);

  // Count this launch, so the hint gives up after a few even if it's ignored
  useEffect(() => {
    if (hintCounted) return;
    hintCounted = true;
    const views = hintViews();
    if (views < HINT_MAX_VIEWS) saveHintViews(views + 1);
  }, []);

  // A tile picked up by holding began as a normal touch, so the page would
  // scroll under it. Only a non-passive listener can stop that.
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const holdPage = (e) => {
      if (movingRef.current && e.cancelable) e.preventDefault();
    };
    el.addEventListener("touchmove", holdPage, { passive: false });
    return () => el.removeEventListener("touchmove", holdPage);
  }, []);

  const startEdit = () => {
    setShowHint(false);
    saveHintViews(HINT_MAX_VIEWS);
    onStartEdit?.();
  };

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

  // Let go of any tile once editing ends
  const [wasEditing, setWasEditing] = useState(editMode);
  if (wasEditing !== editMode) {
    setWasEditing(editMode);
    if (!editMode) {
      setSelectedId(null);
      setDrag(null);
    }
  }

  useEffect(() => {
    if (!editMode) return;
    const onKey = (e) => {
      if (e.key === "Escape") onEndEdit?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editMode, onEndEdit]);

  useEffect(() => () => clearTimeout(pressRef.current?.timer), []);

  // Bigger text needs bigger tiles, so fewer across
  const { access } = useContext(ThemeContext);
  const breakpoint = getBreakpointForWidth(gridWidth / textScale(access.textSize));
  const cols = BREAKPOINT_COLS[breakpoint];
  const cellSize = (gridWidth - GAP * (cols - 1)) / cols;
  // The small grid reflows the tablet arrangement until it's edited itself
  const activeTiles =
    layouts?.[breakpoint] ??
    (breakpoint === "small" ? layouts?.tablet : undefined);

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
    const reduced = reducedMotion();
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

  const setSize = (tile, preset) => {
    const { w, h } = sizeForTile(tile.id, preset, cols);
    commitChange(tile.id, { w, h, x: Math.min(tile.x, cols - w) });
  };

  const cycleSize = (tile) =>
    setSize(
      tile,
      TILE_SIZE_PRESETS[
        (getSizeIndex(tile.w, tile.h) + 1) % TILE_SIZE_PRESETS.length
      ]
    );

  const menuItems = (tile) =>
    [
      ...TILE_SIZE_PRESETS.map((preset, i) => ({
        icon: SIZE_ICONS[preset.label],
        label: preset.label,
        checked: getSizeIndex(tile.w, tile.h) === i,
        onClick: () => {
          if (getSizeIndex(tile.w, tile.h) !== i) setSize(tile, preset);
        },
      })),
      tile.id !== "greeting" && {
        icon: "keep_off",
        label: "unpin",
        onClick: () => onRemoveTile(tile.id),
      },
      !editMode && {
        icon: "tune",
        label: "customise dashboard",
        onClick: () => {
          setSelectedId(tile.id);
          startEdit();
        },
      },
    ].filter(Boolean);

  const handleContextMenu = (e, tile) => {
    e.preventDefault();
    // Holding a finger down also lands here, but that picks the tile up
    if ((e.nativeEvent.pointerType || pointerTypeRef.current) === "touch") return;
    endPress();
    const box = e.currentTarget.getBoundingClientRect();
    const fromKeyboard = e.clientX === 0 && e.clientY === 0;
    setMenu({
      id: tile.id,
      x: fromKeyboard ? box.left + 16 : e.clientX,
      y: fromKeyboard ? box.top + 16 : e.clientY,
    });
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
    movingRef.current = true;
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
      movingRef.current = false;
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
    pointerTypeRef.current = e.pointerType;
    // Ctrl-click is a right click on a Mac
    if (e.button !== 0 || e.ctrlKey || e.target.closest("button")) return;
    suppressClickRef.current = false;

    // A finger on an unselected tile might be scrolling, so that has to hold
    if (editMode && (selectedId === tile.id || e.pointerType === "mouse")) {
      setSelectedId(tile.id);
      startMove(e, tile);
      return;
    }

    const { clientX, clientY, pointerId } = e;

    pressRef.current = {
      x: e.clientX,
      y: e.clientY,
      timer: setTimeout(() => {
        suppressClickRef.current = true;
        navigator.vibrate?.(15);
        setSelectedId(tile.id);
        if (!editMode) startEdit();
        // Still held down, so it can be dragged without letting go first
        startMove({ clientX, clientY, pointerId }, tile);
      }, editMode ? EDIT_HOLD_MS : LONG_PRESS_MS),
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
    // Too small for its customise button, so the whole tile is the button
    else if (tile.id === "greeting" && tile.w === 1) startEdit();
    else onOpenApp(tile.id);
  };

  const handleKeyDown = (e, tile) => {
    if (e.target !== e.currentTarget) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      suppressClickRef.current = false;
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

  const menuTile = menu && displayTiles.find((t) => t.id === menu.id);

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
            aria-label={
              !isSmall
                ? undefined
                : tile.id === "greeting"
                ? "Customise dashboard"
                : TILE_NAMES[tile.id]
            }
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
            onContextMenu={(e) => handleContextMenu(e, tile)}
            onClick={() => handleClick(tile)}
            onKeyDown={(e) => handleKeyDown(e, tile)}
          >
            <MetroLiveTile
              tile={tile}
              currentUser={currentUser}
              userProfile={userProfile}
              editMode={editMode}
              showSmallLabel={breakpoint !== "mobile"}
              hint={showHint}
            />

            {tile.id === "greeting" && !isSmall && !editMode && (
              <button
                type="button"
                className={`hios-customise-btn ${tile.w >= 3 ? "is-wide" : ""}`}
                aria-label="Customise dashboard"
                onClick={(e) => {
                  e.stopPropagation();
                  startEdit();
                }}
              >
                <span className="material-symbols-sharp" aria-hidden="true">
                  tune
                </span>
                {tile.w >= 3 && breakpoint !== "mobile" && "customise"}
              </button>
            )}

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
                    <span className="material-symbols-sharp" aria-hidden="true">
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
                  <span className="material-symbols-sharp" aria-hidden="true">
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
          <span className="material-symbols-sharp" aria-hidden="true">
            add
          </span>
          <span className="hios-tile-title">Pin</span>
        </button>
      )}

      {menuTile && (
        <TileMenu
          x={menu.x}
          y={menu.y}
          label={`${TILE_NAMES[menuTile.id]} tile`}
          items={menuItems(menuTile)}
          onClose={closeMenu}
        />
      )}
    </div>
  );
}
