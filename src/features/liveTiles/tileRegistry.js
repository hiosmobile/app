// src/features/liveTiles/tileRegistry.js
// Windows 10 Mobile style sizes: small, medium, wide
export const TILE_SIZE_PRESETS = [
  { w: 1, h: 1, label: "small" },
  { w: 2, h: 2, label: "medium" },
  { w: 4, h: 2, label: "wide" },
];

export const BREAKPOINT_COLS = {
  mobile: 4,
  small: 6,
  tablet: 8,
  desktop: 12,
};

export function getSizeIndex(w, h) {
  if (w >= 3) return 2;
  if (w >= 2 || h >= 2) return 1;
  return 0;
}

export function snapSize(w, h) {
  const preset = TILE_SIZE_PRESETS[getSizeIndex(w, h)];
  return { w: preset.w, h: preset.h };
}

// The greeting's wide size is a one row banner across the whole grid
export function sizeForTile(id, size, cols) {
  if (id === "greeting" && size.w >= 3) return { w: cols, h: 1 };
  return { w: Math.min(size.w, cols), h: size.h };
}

export function getBreakpointForWidth(width) {
  // Wide screens use the tablet arrangement, just bigger. A 12 column grid
  // left holes, as there aren't enough tiles to fill it.
  // Each step waits until its cells are about 94px, as tile contents get cut
  // off in anything smaller.
  if (width >= 780) return "tablet";
  if (width >= 584) return "small";
  return "mobile";
}

export const DEFAULT_LAYOUTS_BY_BREAKPOINT = {
  desktop: [
    { id: "weather", x: 0, y: 0, w: 4, h: 2 },
    { id: "pointsBalance", x: 4, y: 0, w: 2, h: 2 },
    { id: "rewardsCode", x: 6, y: 0, w: 2, h: 2 },
    { id: "calendar", x: 8, y: 0, w: 4, h: 2 },
    { id: "pinVisit", x: 0, y: 2, w: 1, h: 1 },
    { id: "pinBarista", x: 1, y: 2, w: 1, h: 1 },
    { id: "pinProfile", x: 0, y: 3, w: 1, h: 1 },
    { id: "pinEat", x: 2, y: 2, w: 1, h: 1 },
    { id: "pinStay", x: 3, y: 2, w: 1, h: 1 },
    { id: "pinRewards", x: 4, y: 2, w: 1, h: 1 },
    { id: "pinHelp", x: 5, y: 2, w: 1, h: 1 },
    { id: "offers", x: 6, y: 2, w: 2, h: 2 },
    { id: "myUsual", x: 8, y: 2, w: 2, h: 2 },
  ],
  tablet: [
    { id: "weather", x: 0, y: 0, w: 4, h: 2 },
    { id: "pointsBalance", x: 4, y: 0, w: 2, h: 2 },
    { id: "rewardsCode", x: 6, y: 0, w: 2, h: 2 },
    { id: "calendar", x: 0, y: 2, w: 4, h: 2 },
    { id: "pinVisit", x: 4, y: 2, w: 1, h: 1 },
    { id: "pinBarista", x: 5, y: 2, w: 1, h: 1 },
    { id: "pinProfile", x: 4, y: 3, w: 1, h: 1 },
    { id: "pinEat", x: 6, y: 2, w: 1, h: 1 },
    { id: "pinStay", x: 7, y: 2, w: 1, h: 1 },
    { id: "pinRewards", x: 6, y: 3, w: 1, h: 1 },
    { id: "pinHelp", x: 7, y: 3, w: 1, h: 1 },
    { id: "offers", x: 0, y: 4, w: 2, h: 2 },
    { id: "myUsual", x: 2, y: 4, w: 2, h: 2 },
  ],
  mobile: [
    { id: "weather", x: 0, y: 0, w: 4, h: 2 },
    { id: "pointsBalance", x: 0, y: 2, w: 2, h: 2 },
    { id: "rewardsCode", x: 2, y: 2, w: 2, h: 2 },
    { id: "pinEat", x: 0, y: 4, w: 1, h: 1 },
    { id: "pinStay", x: 1, y: 4, w: 1, h: 1 },
    { id: "pinRewards", x: 0, y: 5, w: 1, h: 1 },
    { id: "pinHelp", x: 1, y: 5, w: 1, h: 1 },
    { id: "pinVisit", x: 2, y: 4, w: 1, h: 1 },
    { id: "pinBarista", x: 3, y: 4, w: 1, h: 1 },
    { id: "pinProfile", x: 2, y: 5, w: 1, h: 1 },
    { id: "calendar", x: 0, y: 6, w: 4, h: 2 },
    { id: "offers", x: 0, y: 8, w: 2, h: 2 },
    { id: "myUsual", x: 2, y: 8, w: 2, h: 2 },
  ],
};

export const STORAGE_KEY = "hios.liveTiles.layouts.v10";
export const MODE_STORAGE_KEY = "hios.dashboard.mode.v1";
export const OPACITY_STORAGE_KEY = "hios.liveTiles.opacity";

// Removes rows that no tile occupies
export function compactRows(tiles) {
  const used = new Set();
  tiles.forEach((t) => {
    for (let r = t.y; r < t.y + t.h; r += 1) used.add(r);
  });
  const rows = [...used].sort((a, b) => a - b);
  return tiles.map((t) => ({ ...t, y: rows.indexOf(t.y) }));
}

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

export function resolveCollisions(tiles, anchorId, cols, movingDown = false) {
  const sanitized = tiles.map((t) => {
    const w = Math.min(Math.max(1, Number(t.w) || 1), cols);
    const h = Math.min(Math.max(1, Number(t.h) || 1), 2);
    const x = Math.min(Math.max(0, Number(t.x) || 0), Math.max(0, cols - w));
    const y = Math.max(0, Number(t.y) || 0);
    return { id: t.id, x, y, w, h };
  });

  const anchor = sanitized.find((t) => t.id === anchorId);
  if (!anchor) return sanitized;

  // Tiles above the drop point stay put, everything else makes room.
  // When dragging down, tiles level with the drop point count as above it.
  const isAbove = (t) => (movingDown ? t.y <= anchor.y : t.y < anchor.y);
  const others = sanitized
    .filter((t) => t.id !== anchorId)
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const queue = [
    ...others.filter(isAbove),
    anchor,
    ...others.filter((t) => !isAbove(t)),
  ];
  const placed = [];

  for (const tile of queue) {
    const next = { ...tile };
    while (placed.some((p) => rectsOverlap(next, p))) next.y += 1;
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
