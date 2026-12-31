import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_LIVE_TILES,
  MODE_STORAGE_KEY,
  STORAGE_KEY,
  TILE_SIZES,
} from "./tileRegistry";

const SIZE_ORDER = ["1x1", "2x1", "2x2", "4x2"];

function loadInitialLayout() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LIVE_TILES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_LIVE_TILES;
    const filtered = parsed.filter((tile) => tile && tile.id !== "greeting");
    return filtered.length > 0 ? filtered : DEFAULT_LIVE_TILES;
  } catch {
    return DEFAULT_LIVE_TILES;
  }
}

function loadInitialMode() {
  try {
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    return saved === "compact-tiles" ? "compact-tiles" : "comfortable";
  } catch {
    return "comfortable";
  }
}

export function useTileLayout() {
  const [tiles, setTiles] = useState(loadInitialLayout);
  const [dashboardMode, setDashboardMode] = useState(loadInitialMode);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tiles));
    } catch {
      // Ignore storage errors
    }
  }, [tiles]);

  useEffect(() => {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, dashboardMode);
    } catch {
      // Ignore storage errors
    }
  }, [dashboardMode]);

  const moveTile = useCallback((draggedId, targetId) => {
    if (!draggedId || !targetId || draggedId === targetId) return;
    setTiles((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const fromIdx = sorted.findIndex((t) => t.id === draggedId);
      const toIdx = sorted.findIndex((t) => t.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;

      const [moved] = sorted.splice(fromIdx, 1);
      sorted.splice(toIdx, 0, moved);
      return sorted.map((tile, idx) => ({ ...tile, order: idx }));
    });
  }, []);

  const cycleTileSize = useCallback((id) => {
    setTiles((prev) =>
      prev.map((tile) => {
        if (tile.id !== id) return tile;
        const currIdx = SIZE_ORDER.indexOf(tile.size);
        const nextSize = SIZE_ORDER[(currIdx + 1) % SIZE_ORDER.length];
        return { ...tile, size: nextSize };
      })
    );
  }, []);

  const setTileSize = useCallback((id, size) => {
    if (!TILE_SIZES[size]) return;
    setTiles((prev) =>
      prev.map((tile) => (tile.id === id ? { ...tile, size } : tile))
    );
  }, []);

  const resetLayout = useCallback(() => {
    setTiles(DEFAULT_LIVE_TILES);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    tiles: [...tiles].sort((a, b) => a.order - b.order),
    dashboardMode,
    setDashboardMode,
    editMode,
    setEditMode,
    moveTile,
    cycleTileSize,
    setTileSize,
    resetLayout,
  };
}
