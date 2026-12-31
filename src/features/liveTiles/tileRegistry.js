// src/features/liveTiles/tileRegistry.js
export const TILE_SIZE_PRESETS = [
  { w: 1, h: 1, label: "1×1" },
  { w: 2, h: 1, label: "2×1" },
  { w: 2, h: 2, label: "2×2" },
  { w: 4, h: 2, label: "4×2" },
];

export const BREAKPOINT_COLS = {
  mobile: 2,
  tablet: 4,
  desktop: 8,
};

export function getBreakpointForWidth(width) {
  if (width >= 920) return "desktop";
  if (width >= 480) return "tablet";
  return "mobile";
}

export const DEFAULT_LAYOUTS_BY_BREAKPOINT = {
  desktop: [
    { id: "weather", x: 0, y: 0, w: 2, h: 2 },
    { id: "pointsBalance", x: 2, y: 0, w: 2, h: 1 },
    { id: "rewardsCode", x: 2, y: 1, w: 1, h: 1 },
    { id: "quickActions", x: 3, y: 1, w: 1, h: 1 },
    { id: "calendar", x: 4, y: 0, w: 4, h: 2 },
  ],
  tablet: [
    { id: "weather", x: 0, y: 0, w: 2, h: 2 },
    { id: "pointsBalance", x: 2, y: 0, w: 2, h: 1 },
    { id: "rewardsCode", x: 2, y: 1, w: 1, h: 1 },
    { id: "quickActions", x: 3, y: 1, w: 1, h: 1 },
    { id: "calendar", x: 0, y: 2, w: 4, h: 2 },
  ],
  mobile: [
    { id: "weather", x: 0, y: 0, w: 2, h: 1 },
    { id: "pointsBalance", x: 0, y: 1, w: 1, h: 1 },
    { id: "rewardsCode", x: 1, y: 1, w: 1, h: 1 },
    { id: "quickActions", x: 0, y: 2, w: 2, h: 1 },
    { id: "calendar", x: 0, y: 3, w: 2, h: 2 },
  ],
};

export const STORAGE_KEY = "hios.liveTiles.layouts.v9";
export const MODE_STORAGE_KEY = "hios.dashboard.mode.v1";

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function findFirstOpenSlot(tiles, w, h, cols) {
  const safeW = Math.min(Math.max(1, w), cols);
  const safeH = Math.min(Math.max(1, h), 2);

  for (let y = 0; y < 40; y += 1) {
    for (let x = 0; x <= cols - safeW; x += 1) {
      const candidate = { x, y, w: safeW, h: safeH };
      if (!tiles.some((t) => rectsOverlap(candidate, t))) {
        return { x, y };
      }
    }
  }
  return { x: 0, y: tiles.reduce((m, t) => Math.max(m, t.y + t.h), 0) };
}

export function resolveCollisions(tiles, anchorId, cols) {
  const sanitized = tiles.map((t) => {
    const w = Math.min(Math.max(1, Number(t.w) || 1), cols);
    const h = Math.min(Math.max(1, Number(t.h) || 1), 2);
    const x = Math.min(Math.max(0, Number(t.x) || 0), Math.max(0, cols - w));
    const y = Math.max(0, Number(t.y) || 0);
    return { id: t.id, x, y, w, h };
  });

  const anchor = sanitized.find((t) => t.id === anchorId);
  if (!anchor) return sanitized;

  const placed = [anchor];
  const others = sanitized
    .filter((t) => t.id !== anchorId)
    .sort((a, b) => a.y - b.y || a.x - b.x);

  for (const tile of others) {
    const next = { ...tile };
    let guard = 0;
    while (placed.some((p) => rectsOverlap(next, p)) && guard < 100) {
      next.y += 1;
      guard += 1;
    }
    placed.push(next);
  }

  return placed.sort((a, b) => a.y - b.y || a.x - b.x);
}

export function projectTilesForCols(tiles, cols) {
  const sorted = [...tiles].sort((a, b) => a.y - b.y || a.x - b.x);
  const placed = [];

  for (const tile of sorted) {
    const w = Math.min(Math.max(1, tile.w || 1), cols);
    const h = Math.min(Math.max(1, tile.h || 1), 2);
    const fitsExact =
      tile.x >= 0 &&
      tile.x + w <= cols &&
      !placed.some((p) =>
        rectsOverlap({ x: tile.x, y: tile.y, w, h }, p)
      );

    if (fitsExact) {
      placed.push({ ...tile, x: tile.x, y: tile.y, w, h });
    } else {
      const slot = findFirstOpenSlot(placed, w, h, cols);
      placed.push({ ...tile, x: slot.x, y: slot.y, w, h });
    }
  }

  return placed;
}
