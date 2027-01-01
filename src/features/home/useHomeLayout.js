// The home page's layout: kept on this device, and in the account when home
// page sync is on
import { useEffect, useState } from "react";
import { readUser, saveUser } from "../../shared/userDb";
import { isSynced } from "../../shared/sync/syncPrefs";
import { DEFAULT_MODE, isMode, pickedMode } from "./liveTiles/layoutMode";
import { MODE_STORAGE_KEY, OPACITY_STORAGE_KEY, STORAGE_KEY } from "./liveTiles/tileRegistry";
import {
  DEFAULT_WIDGETS,
  WIDGET_REGISTRY,
  normalizeAllLayouts,
  normalizeWidgets,
} from "./homeLayout";

const WIDGETS_KEY = "hiosDashboardLayout";

// `beforeCardsMove` is called just before the cards change places
export function useHomeLayout(currentUser, beforeCardsMove) {
  const [tileOpacity, setTileOpacity] = useState(() => {
    try {
      return Number(localStorage.getItem(OPACITY_STORAGE_KEY)) || 70;
    } catch {
      return 70;
    }
  });

  const [widgets, setWidgets] = useState(() => {
    try {
      const cached = localStorage.getItem(WIDGETS_KEY);
      return cached ? normalizeWidgets(JSON.parse(cached)) : [...DEFAULT_WIDGETS];
    } catch {
      return [...DEFAULT_WIDGETS];
    }
  });

  const [dashboardMode, setDashboardMode] = useState(() => pickedMode() || DEFAULT_MODE);
  const [showLayoutTip, setShowLayoutTip] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  const [liveTileLayouts, setLiveTileLayouts] = useState(() => {
    try {
      const cachedWidgets = localStorage.getItem(WIDGETS_KEY);
      const activeIds = cachedWidgets
        ? normalizeWidgets(JSON.parse(cachedWidgets))
        : DEFAULT_WIDGETS;
      const cached = localStorage.getItem(STORAGE_KEY);
      return normalizeAllLayouts(
        cached ? JSON.parse(cached) : null,
        activeIds
      );
    } catch {
      return normalizeAllLayouts(null, DEFAULT_WIDGETS);
    }
  });

  const changeTileOpacity = (value) => {
    setTileOpacity(value);
    localStorage.setItem(OPACITY_STORAGE_KEY, String(value));
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!currentUser) return;
      try {
        const data = await readUser(currentUser.uid);
        if (data) setUserProfile(data);
        if (!data || !isSynced("home")) {
          setShowLayoutTip(!pickedMode());
          return;
        }

        let nextWidgets = widgets;
        if (data.dashboardLayout) {
          nextWidgets = normalizeWidgets(data.dashboardLayout);
          setWidgets(nextWidgets);
          localStorage.setItem(
            WIDGETS_KEY,
            JSON.stringify(nextWidgets)
          );
        }

        if (isMode(data.dashboardLayoutMode)) {
          setDashboardMode(data.dashboardLayoutMode);
          localStorage.setItem(MODE_STORAGE_KEY, data.dashboardLayoutMode);
        }
        // Wait for the account, as they may have picked on another device
        setShowLayoutTip(!pickedMode());

        const synced = normalizeAllLayouts(
          data.liveTilesLayoutsV5,
          nextWidgets
        );
        setLiveTileLayouts(synced);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(synced));
      } catch (error) {
        console.error("Failed to load dashboard config:", error);
      }
    };
    fetchDashboard();
  }, [currentUser]);

  const persistUserPatch = (patch) => {
    if (!currentUser || !isSynced("home")) return;
    saveUser(currentUser.uid, patch).catch((err) =>
      console.error("Failed to save dashboard config:", err)
    );
  };

  const saveWidgets = (nextList) => {
    beforeCardsMove();
    setWidgets(nextList);
    localStorage.setItem(WIDGETS_KEY, JSON.stringify(nextList));

    const nextLayouts = normalizeAllLayouts(liveTileLayouts, nextList);
    setLiveTileLayouts(nextLayouts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextLayouts));

    persistUserPatch({
      dashboardLayout: nextList,
      liveTilesLayoutsV5: nextLayouts,
    });
  };

  const saveTiles = (nextTiles, breakpoint) => {
    const nextLayouts = {
      ...liveTileLayouts,
      [breakpoint]: nextTiles,
    };
    setLiveTileLayouts(nextLayouts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextLayouts));
    persistUserPatch({ liveTilesLayoutsV5: nextLayouts });
  };

  const changeMode = (nextMode) => {
    setDashboardMode(nextMode);
    setShowLayoutTip(false);
    localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    persistUserPatch({ dashboardLayoutMode: nextMode });
  };

  const resetLayout = () => {
    beforeCardsMove();
    const nextWidgets = [...DEFAULT_WIDGETS];
    const resetLayouts = normalizeAllLayouts(null, nextWidgets);
    setWidgets(nextWidgets);
    setLiveTileLayouts(resetLayouts);
    localStorage.setItem(WIDGETS_KEY, JSON.stringify(nextWidgets));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resetLayouts));
    persistUserPatch({
      dashboardLayout: nextWidgets,
      liveTilesLayoutsV5: resetLayouts,
    });
  };

  const removeWidget = (idToRemove) => {
    saveWidgets(widgets.filter((id) => id !== idToRemove));
  };

  const addWidget = (idToAdd) => {
    if (widgets.includes(idToAdd)) return;
    saveWidgets([...widgets, idToAdd]);
  };

  const reorderWidgets = (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) return;
    const fromIndex = widgets.indexOf(fromId);
    const toIndex = widgets.indexOf(toId);
    if (fromIndex === -1 || toIndex === -1) return;

    const updated = [...widgets];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    saveWidgets(updated);
  };

  // Page pins only exist as live tiles, not as classic cards
  const isTileMode = dashboardMode === "compact-tiles";
  const availableToAdd = Object.values(WIDGET_REGISTRY).filter(
    (w) => !widgets.includes(w.id) && (isTileMode || !w.tileOnly)
  );

  return {
    widgets,
    availableToAdd,
    addWidget,
    removeWidget,
    reorderWidgets,
    resetLayout,
    dashboardMode,
    isTileMode,
    changeMode,
    showLayoutTip,
    liveTileLayouts,
    saveTiles,
    tileOpacity,
    changeTileOpacity,
    userProfile,
  };
}
