// src/pages/Welcome.jsx
import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Card,
  MenuActionBtn,
  RippleButton,
  InfoBubble,
  Row,
  Col,
  Modal,
  Dropdown,
  ActionButton,
  RangeSlider,
  JoinedList,
} from "../../components/HiMaterial";
import {
  RewardsCodeWidget,
  DateWidget,
  WeatherWidget,
  PointsBalanceWidget,
  OffersWidget,
  UsualWidget,
} from "../../components/Widgets";
import { useAuth } from "../AuthContext";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import FabMenu from "../../components/FabMenu";
import BookingsCalendar from "../../components/BookingsCalendar";
import EditBar from "../features/liveTiles/EditBar";
import LiveTileBoard from "../features/liveTiles/LiveTileBoard";
import {
  BREAKPOINT_COLS,
  DEFAULT_LAYOUTS_BY_BREAKPOINT,
  MODE_STORAGE_KEY,
  OPACITY_STORAGE_KEY,
  STORAGE_KEY,
  compactRows,
  findFirstOpenSlot,
  rectsOverlap,
  sizeForTile,
  snapSize,
} from "../features/liveTiles/tileRegistry";

const WIDGET_REGISTRY = {
  rewardsCode: {
    id: "rewardsCode",
    label: "member pass",
    icon: "qr_code_2",
    appName: "rewards",
    defaultW: 2,
    defaultH: 2,
  },
  pointsBalance: {
    id: "pointsBalance",
    label: "points balance",
    icon: "stars",
    appName: "rewards",
    defaultW: 2,
    defaultH: 2,
  },
  weather: {
    id: "weather",
    label: "weather",
    icon: "partly_cloudy_day",
    color: "var(--primary)",
    appName: "weather",
    defaultW: 4,
    defaultH: 2,
  },
  calendar: {
    id: "calendar",
    label: "calendar",
    icon: "calendar_month",
    color: "var(--primary)",
    appName: "schedule",
    defaultW: 4,
    defaultH: 2,
  },
  offers: {
    id: "offers",
    label: "offers",
    icon: "local_activity",
    appName: "rewards",
    defaultW: 2,
    defaultH: 2,
  },
  myUsual: {
    id: "myUsual",
    label: "my usual",
    icon: "local_cafe",
    appName: "hicafe",
    defaultW: 2,
    defaultH: 2,
  },
  pinVisit: {
    id: "pinVisit",
    label: "hicafe visit",
    icon: "dining",
    path: "/restaurant/hicafe",
    defaultW: 1,
    defaultH: 1,
  },
  pinBarista: {
    id: "pinBarista",
    label: "barista",
    icon: "coffee",
    path: "/restaurant/cafefiesta",
    defaultW: 1,
    defaultH: 1,
  },
  pinProfile: {
    id: "pinProfile",
    label: "profile",
    icon: "account_circle",
    path: "/profile",
    defaultW: 1,
    defaultH: 1,
  },
  pinEat: {
    id: "pinEat",
    label: "eat",
    icon: "restaurant",
    path: "/restaurant",
    defaultW: 1,
    defaultH: 1,
  },
  pinStay: {
    id: "pinStay",
    label: "stay",
    icon: "hotel",
    path: "/hotelactivities",
    defaultW: 1,
    defaultH: 1,
  },
  pinRewards: {
    id: "pinRewards",
    label: "rewards",
    icon: "award_star",
    path: "/hirewards",
    defaultW: 1,
    defaultH: 1,
  },
  pinHelp: {
    id: "pinHelp",
    label: "help",
    icon: "help",
    path: "/help",
    defaultW: 1,
    defaultH: 1,
  },
};

const DEFAULT_WIDGETS = [
  "rewardsCode",
  "pointsBalance",
  "weather",
  "calendar",
  "pinVisit",
  "pinBarista",
  "pinProfile",
  "pinEat",
  "pinStay",
  "pinRewards",
  "pinHelp",
  "offers",
  "myUsual",
];

// The old shortcuts widget is replaced by the page tiles it used to cover
function upgradeWidgets(ids) {
  const next = ids.flatMap((id) =>
    id === "quickActions" ? ["pinVisit", "pinBarista", "pinProfile"] : [id]
  );
  return [...new Set(next)].filter((id) => Boolean(WIDGET_REGISTRY[id]));
}

function normalizeWidgets(raw) {
  if (Array.isArray(raw)) return upgradeWidgets(raw);
  if (raw && typeof raw === "object") {
    return upgradeWidgets([...(raw.left || []), ...(raw.right || [])]);
  }
  return [...DEFAULT_WIDGETS];
}

function normalizeBreakpointTiles(raw, activeWidgetIds, breakpoint) {
  const cols = BREAKPOINT_COLS[breakpoint];
  const presets = DEFAULT_LAYOUTS_BY_BREAKPOINT[breakpoint] || [];
  const validIds = new Set(
    (Array.isArray(activeWidgetIds) ? activeWidgetIds : DEFAULT_WIDGETS).filter(
      (id) => Boolean(WIDGET_REGISTRY[id])
    )
  );
  // Always on the tile grid. It isn't a widget, so it can't be added or removed.
  validIds.add("greeting");

  const placed = Array.isArray(raw)
    ? raw
        .filter(
          (t) =>
            t &&
            validIds.has(t.id) &&
            typeof t.x === "number" &&
            typeof t.y === "number" &&
            typeof t.w === "number" &&
            typeof t.h === "number"
        )
        .map((t) => ({
          id: t.id,
          x: Math.max(0, Math.floor(t.x)),
          y: Math.max(0, Math.floor(t.y)),
          ...sizeForTile(t.id, snapSize(t.w, t.h), cols),
        }))
    : [];

  const present = new Set(placed.map((t) => t.id));

  const place = (id, rect) => {
    const fits =
      rect.x !== undefined && !placed.some((p) => rectsOverlap(rect, p));
    const slot = fits ? rect : findFirstOpenSlot(placed, rect.w, rect.h, cols);
    placed.push({ id, x: slot.x, y: slot.y, w: rect.w, h: rect.h });
    present.add(id);
  };

  presets.forEach((preset) => {
    if (validIds.has(preset.id) && !present.has(preset.id)) {
      place(preset.id, preset);
    }
  });

  validIds.forEach((id) => {
    if (id !== "greeting" && !present.has(id)) {
      const meta = WIDGET_REGISTRY[id];
      place(id, { w: Math.min(cols, meta.defaultW), h: meta.defaultH });
    }
  });

  // New to this layout: put it on top and move everything else down
  if (!present.has("greeting")) {
    placed.forEach((t) => {
      t.y += 1;
    });
    placed.push({ id: "greeting", x: 0, y: 0, w: cols, h: 1 });
  }

  return compactRows(placed);
}

function normalizeAllLayouts(raw, activeWidgetIds) {
  const source =
    raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const build = (breakpoint) =>
    normalizeBreakpointTiles(
      source[breakpoint] || DEFAULT_LAYOUTS_BY_BREAKPOINT[breakpoint],
      activeWidgetIds,
      breakpoint
    );

  return {
    desktop: build("desktop"),
    tablet: build("tablet"),
    mobile: build("mobile"),
    // Only there once edited; until then the board reflows the tablet layout
    ...(source.small && { small: build("small") }),
  };
}

function loadInitialMode() {
  try {
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    return saved === "compact-tiles" ? "compact-tiles" : "comfortable";
  } catch {
    return "comfortable";
  }
}

export default function Home() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [tileOpacity, setTileOpacity] = useState(() => {
    try {
      return Number(localStorage.getItem(OPACITY_STORAGE_KEY)) || 70;
    } catch {
      return 70;
    }
  });

  const [widgets, setWidgets] = useState(() => {
    try {
      const cached = localStorage.getItem("hiosDashboardLayout");
      return cached ? normalizeWidgets(JSON.parse(cached)) : [...DEFAULT_WIDGETS];
    } catch {
      return [...DEFAULT_WIDGETS];
    }
  });

  const [dashboardMode, setDashboardMode] = useState(loadInitialMode);
  const [userProfile, setUserProfile] = useState(null);

  const [liveTileLayouts, setLiveTileLayouts] = useState(() => {
    try {
      const cachedWidgets = localStorage.getItem("hiosDashboardLayout");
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

  const [isEditing, setIsEditing] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isModeModalOpen, setIsModeModalOpen] = useState(false);
  const [activeApp, setActiveApp] = useState(null);
  const [isFabOpen, setIsFabOpen] = useState(false);

  // Drag-and-drop & FLIP animation state (comfortable mode)
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const itemRefs = useRef(new Map());
  const prevRectsRef = useRef(new Map());
  const dragStateRef = useRef({
    activeId: null,
    overId: null,
    pointerId: null,
  });

  const name = currentUser?.displayName?.split(" ")[0] || "HiOSMobile User";

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return "Good Morning";
    if (hrs <= 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getMessage = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return "Have a good day ahead.";
    if (hrs <= 17) return "Hope you have a nice afternoon.";
    return "Have a nice night.";
  };

  const openApp = (id) => {
    // The greeting tile has nothing to open
    if (isEditing || id === "greeting") return;
    const path = WIDGET_REGISTRY[id]?.path;
    if (path) navigate(path);
    else setActiveApp(id);
  };

  const changeTileOpacity = (value) => {
    setTileOpacity(value);
    localStorage.setItem(OPACITY_STORAGE_KEY, String(value));
  };

  const closeApp = () => {
    setActiveApp(null);
  };

  const capturePositions = () => {
    const map = new Map();
    itemRefs.current.forEach((el, id) => {
      if (el) map.set(id, el.getBoundingClientRect());
    });
    prevRectsRef.current = map;
  };

  useLayoutEffect(() => {
    if (prevRectsRef.current.size === 0) return;

    itemRefs.current.forEach((el, id) => {
      if (!el) return;
      const prevRect = prevRectsRef.current.get(id);
      if (!prevRect) return;
      const nextRect = el.getBoundingClientRect();
      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;

      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.style.transition = "none";
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        el.getBoundingClientRect();
        el.style.transition = "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "translate3d(0, 0, 0)";
      }
    });

    prevRectsRef.current.clear();
  }, [widgets]);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!currentUser) return;
      try {
        const docRef = doc(db, "users", currentUser.uid);
        const snap = await getDoc(docRef);
        if (!snap.exists()) return;
        const data = snap.data();
        setUserProfile(data);

        let nextWidgets = widgets;
        if (data.dashboardLayout) {
          nextWidgets = normalizeWidgets(data.dashboardLayout);
          setWidgets(nextWidgets);
          localStorage.setItem(
            "hiosDashboardLayout",
            JSON.stringify(nextWidgets)
          );
        }

        if (
          data.dashboardLayoutMode === "comfortable" ||
          data.dashboardLayoutMode === "compact-tiles"
        ) {
          setDashboardMode(data.dashboardLayoutMode);
          localStorage.setItem(MODE_STORAGE_KEY, data.dashboardLayoutMode);
        }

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
    if (!currentUser) return;
    const docRef = doc(db, "users", currentUser.uid);
    setDoc(docRef, patch, { merge: true }).catch((err) =>
      console.error("Failed to save dashboard config:", err)
    );
  };

  const saveWidgets = (nextList) => {
    capturePositions();
    setWidgets(nextList);
    localStorage.setItem("hiosDashboardLayout", JSON.stringify(nextList));

    const nextLayouts = normalizeAllLayouts(liveTileLayouts, nextList);
    setLiveTileLayouts(nextLayouts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextLayouts));

    persistUserPatch({
      dashboardLayout: nextList,
      liveTilesLayoutsV5: nextLayouts,
    });
  };

  const saveLiveTilesForBreakpoint = (nextTiles, breakpoint) => {
    const nextLayouts = {
      ...liveTileLayouts,
      [breakpoint]: nextTiles,
    };
    setLiveTileLayouts(nextLayouts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextLayouts));
    persistUserPatch({ liveTilesLayoutsV5: nextLayouts });
  };

  const handleModeChange = (nextMode) => {
    setDashboardMode(nextMode);
    localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    persistUserPatch({ dashboardLayoutMode: nextMode });
  };

  const resetLayout = () => {
    capturePositions();
    const nextWidgets = [...DEFAULT_WIDGETS];
    const resetLayouts = normalizeAllLayouts(null, nextWidgets);
    setWidgets(nextWidgets);
    setLiveTileLayouts(resetLayouts);
    localStorage.setItem("hiosDashboardLayout", JSON.stringify(nextWidgets));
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
    setIsAddModalOpen(false);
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

  const handleHandlePointerDown = (e, id) => {
    if (!isEditing) return;
    e.preventDefault();
    e.stopPropagation();

    dragStateRef.current = {
      activeId: id,
      overId: id,
      pointerId: e.pointerId,
    };
    setDraggedId(id);
    setDragOverId(id);

    const handlePointerMove = (moveEvent) => {
      if (moveEvent.pointerId !== dragStateRef.current.pointerId) return;

      const hitEl = document.elementFromPoint(
        moveEvent.clientX,
        moveEvent.clientY
      );
      const cardWrapper = hitEl?.closest?.("[data-widget-id]");
      const targetId = cardWrapper?.getAttribute?.("data-widget-id") || null;

      if (targetId && targetId !== dragStateRef.current.overId) {
        dragStateRef.current.overId = targetId;
        setDragOverId(targetId);
      }
    };

    const handlePointerUp = (upEvent) => {
      if (upEvent.pointerId !== dragStateRef.current.pointerId) return;

      const { activeId, overId } = dragStateRef.current;
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);

      dragStateRef.current = { activeId: null, overId: null, pointerId: null };
      setDraggedId(null);
      setDragOverId(null);

      if (activeId && overId && activeId !== overId) {
        reorderWidgets(activeId, overId);
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  const isTileMode = dashboardMode === "compact-tiles";

  // Page pins only exist as live tiles, not as classic cards
  const availableToAdd = Object.values(WIDGET_REGISTRY).filter(
    (w) => !widgets.includes(w.id) && (isTileMode || !w.path)
  );
  const cardWidgets = widgets.filter((id) => !WIDGET_REGISTRY[id]?.path);

  const splitIndex = Math.ceil(cardWidgets.length / 2);
  const leftWidgets = cardWidgets.slice(0, splitIndex);
  const rightWidgets = cardWidgets.slice(splitIndex);

  const renderWidgetContent = (id, combinedClass) => {
    switch (id) {
      case "rewardsCode":
        return (
          <div
            className="m-0 p-0"
            onClick={() => openApp("rewardsCode")}
            style={{ cursor: isEditing ? "default" : "pointer" }}
          >
            <RewardsCodeWidget className={combinedClass} />
          </div>
        );

      case "pointsBalance":
        return (
          <div
            className="m-0 p-0"
            onClick={() => openApp("pointsBalance")}
            style={{ cursor: isEditing ? "default" : "pointer" }}
          >
            <PointsBalanceWidget
              className={combinedClass}
              onClick={() => openApp("pointsBalance")}
            />
          </div>
        );

      case "weather":
        return (
          <div
            className="m-0 p-0"
            onClick={() => openApp("weather")}
            style={{ cursor: isEditing ? "default" : "pointer" }}
          >
            <Card
              className={`${combinedClass} h-100 border-0`}
              bodyClass="p-0 h-100 border-0"
            >
              <WeatherWidget isExpanded={false} />
            </Card>
          </div>
        );

      case "calendar":
        return (
          <div
            className="m-0 p-0"
            onClick={() => openApp("calendar")}
            style={{ cursor: isEditing ? "default" : "pointer" }}
          >
            <Card
              className={`${combinedClass} h-100 border-0`}
              bodyClass="p-0 h-100 border-0"
            >
              <DateWidget isExpanded={false} />
            </Card>
          </div>
        );

      case "offers":
        return <OffersWidget className={combinedClass} />;

      case "myUsual":
        return <UsualWidget className={combinedClass} />;

      default:
        return null;
    }
  };

  const renderWidgetCard = (
    widgetId,
    colName,
    indexInCol,
    totalInCol,
    globalIndex
  ) => {
    const delayNum = Math.min(globalIndex + 2, 10);
    const animClass = !isEditing ? `metro-anim-list-item delay-${delayNum}` : "";

    let joinClass = "joinBottom";
    if (!isEditing && totalInCol > 0) {
      if (colName === "left") {
        joinClass =
          indexInCol === totalInCol - 1 ? "joinBottomLeft" : "joinMiddle";
      } else {
        if (totalInCol === 1) {
          joinClass = "joinBottomRight";
        } else if (indexInCol === 0) {
          joinClass = "rightColJoinTop";
        } else if (indexInCol === totalInCol - 1) {
          joinClass = "joinBottomRight";
        } else {
          joinClass = "joinMiddle";
        }
      }
    }

    const combinedClass = `${animClass} ${joinClass} mt-0`.trim();
    const meta = WIDGET_REGISTRY[widgetId];
    const isBeingDragged = draggedId === widgetId;
    const isDropTarget =
      draggedId && draggedId !== widgetId && dragOverId === widgetId;

    return (
      <div
        key={widgetId}
        data-widget-id={widgetId}
        ref={(node) => {
          if (node) itemRefs.current.set(widgetId, node);
          else itemRefs.current.delete(widgetId);
        }}
        className={isEditing ? "mb-2" : ""}
        style={{
          transform: isBeingDragged
            ? "scale(1.02)"
            : isDropTarget
            ? "scale(0.985)"
            : "scale(1)",
          opacity: isBeingDragged ? 0.82 : 1,
          outline: isDropTarget ? "2px dashed var(--primary)" : "none",
          outlineOffset: "2px",
          borderRadius: "var(--radius-card)",
          transition:
            "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease, outline 150ms ease",
          zIndex: isBeingDragged ? 30 : 1,
          position: "relative",
        }}
      >
        {isEditing && (
          <div
            onPointerDown={(e) => handleHandlePointerDown(e, widgetId)}
            className="joinTop d-flex justify-content-between align-items-center px-3 py-2"
            style={{
              backgroundColor: isBeingDragged
                ? "var(--primary)"
                : "var(--primaryContainer)",
              color: isBeingDragged
                ? "var(--onPrimary)"
                : "var(--onPrimaryContainer)",
              cursor: isBeingDragged ? "grabbing" : "grab",
              touchAction: "none",
              userSelect: "none",
              transition: "background-color 180ms ease, color 180ms ease",
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <span
                className="material-symbols-sharp"
                style={{
                  fontSize: "var(--icon-small)",
                  color: isBeingDragged ? "inherit" : "var(--primary)",
                }}
              >
                drag_indicator
              </span>
              <span
                style={{
                  fontSize: "var(--text-note)",
                  fontWeight: "600",
                  textTransform: "lowercase",
                }}
              >
                {meta?.label}
              </span>
            </div>

            <div className="d-flex align-items-center gap-2">
              <span
                className="d-none d-sm-inline"
                style={{
                  fontSize: "var(--text-small)",
                  opacity: 0.7,
                  textTransform: "lowercase",
                }}
              >
                drag to move
              </span>

              <button
                type="button"
                title="Remove widget"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  removeWidget(widgetId);
                }}
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: 0,
                  border: "none",
                  backgroundColor: "var(--errorContainer)",
                  color: "var(--onErrorContainer)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <span
                  className="material-symbols-sharp"
                  style={{ fontSize: "var(--icon-small)" }}
                >
                  close
                </span>
              </button>
            </div>
          </div>
        )}

        <div>{renderWidgetContent(widgetId, combinedClass)}</div>
      </div>
    );
  };

  const activeAppData = WIDGET_REGISTRY[activeApp];

  return (
    <>
      <main className="container mt-4 mb-5">
        {isTileMode ? (
          // The greeting is a tile here; screen readers still get a heading
          <h1 className="visually-hidden">dashboard</h1>
        ) : (
          <Row>
            <Col size={12}>
              <Card
                className={`metro-anim-list-item delay-1 ${
                  !isEditing ? "joinTop pb-3" : "joinTop pb-3 mb-1"
                }`}
                bodyClass="d-flex flex-wrap justify-content-between align-items-center gap-3"
              >
                <div
                  className="top-container m-0 text-start"
                  style={{ minWidth: "auto", flex: 1 }}
                >
                  <h1 className="gradientHeading mb-0">
                    {isEditing
                      ? "customise dashboard"
                      : `${getGreeting()}, ${name}!`}
                  </h1>
                  <p id="para" className="subtitle mb-0 mt-0">
                    {isEditing
                      ? "drag any widget handle to reorder your dashboard."
                      : getMessage()}
                  </p>
                </div>

                {isEditing && (
                  <div className="d-flex flex-wrap align-items-center gap-1">
                    <RippleButton
                      type="button"
                      className="metro-list-btn m-0 joinLeft justify-content-center"
                      style={{
                        backgroundColor: "var(--secondaryContainer)",
                        color: "var(--onSecondaryContainer)",
                        padding: "0 14px",
                        height: "42px",
                      }}
                      onClick={() => setIsModeModalOpen(true)}
                    >
                      <span
                        className="material-symbols-sharp"
                        style={{ fontSize: "var(--icon-small)" }}
                      >
                        dashboard_customize
                      </span>
                      <span className="button-text" style={{ fontSize: "var(--text-note)" }}>
                        mode
                      </span>
                    </RippleButton>

                    {availableToAdd.length > 0 && (
                      <RippleButton
                        type="button"
                        className="metro-list-btn m-0 joinMiddle justify-content-center"
                        style={{
                          backgroundColor: "var(--primaryContainer)",
                          color: "var(--onPrimaryContainer)",
                          padding: "0 16px",
                          height: "42px",
                        }}
                        onClick={() => setIsAddModalOpen(true)}
                      >
                        <span
                          className="material-symbols-sharp"
                          style={{ fontSize: "var(--icon-small)" }}
                        >
                          add_circle
                        </span>
                        <span
                          className="button-text"
                          style={{ fontSize: "var(--text-note)" }}
                        >
                          add ({availableToAdd.length})
                        </span>
                      </RippleButton>
                    )}

                    <RippleButton
                      type="button"
                      className="metro-list-btn m-0 joinMiddle justify-content-center"
                      style={{
                        backgroundColor: "var(--secondaryContainer)",
                        color: "var(--onSecondaryContainer)",
                        padding: "0 16px",
                        height: "42px",
                      }}
                      onClick={resetLayout}
                    >
                      <span
                        className="material-symbols-sharp"
                        style={{ fontSize: "var(--icon-small)" }}
                      >
                        restart_alt
                      </span>
                      <span className="button-text" style={{ fontSize: "var(--text-note)" }}>
                        reset
                      </span>
                    </RippleButton>

                    <RippleButton
                      type="button"
                      className="metro-list-btn m-0 joinRight justify-content-center"
                      style={{
                        backgroundColor: "var(--primary)",
                        color: "var(--onPrimary)",
                        padding: "0 18px",
                        height: "42px",
                      }}
                      onClick={() => setIsEditing(false)}
                    >
                      <span
                        className="material-symbols-sharp"
                        style={{ fontSize: "var(--icon-small)" }}
                      >
                        check
                      </span>
                      <span className="button-text" style={{ fontSize: "var(--text-note)" }}>
                        done
                      </span>
                    </RippleButton>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        )}

        {dashboardMode === "compact-tiles" ? (
          <LiveTileBoard
            layouts={liveTileLayouts}
            editMode={isEditing}
            tileOpacity={tileOpacity}
            onStartEdit={() => setIsEditing(true)}
            onEndEdit={() => setIsEditing(false)}
            currentUser={currentUser}
            userProfile={userProfile}
            canAddMore={availableToAdd.length > 0}
            onOpenApp={openApp}
            onUpdateTiles={saveLiveTilesForBreakpoint}
            onRemoveTile={removeWidget}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        ) : cardWidgets.length === 0 ? (
          <Row>
            <Col size={12}>
              <Card className="joinBottom text-center py-5">
                <span
                  className="material-symbols-sharp opacity-50 mb-2"
                  style={{ fontSize: "var(--icon-large)" }}
                >
                  dashboard_customize
                </span>
                <p className="opacity-75 mb-3">your dashboard has no widgets.</p>
                <MenuActionBtn
                  icon="add_circle"
                  text="add widgets"
                  className="full m-0"
                  onClick={() => setIsAddModalOpen(true)}
                />
              </Card>
            </Col>
          </Row>
        ) : (
          <Row className="g-1">
            <Col size={12} md={6}>
              {leftWidgets.map((widgetId, idx) =>
                renderWidgetCard(
                  widgetId,
                  "left",
                  idx,
                  leftWidgets.length,
                  idx
                )
              )}
            </Col>

            <Col size={12} md={6}>
              {rightWidgets.map((widgetId, idx) =>
                renderWidgetCard(
                  widgetId,
                  "right",
                  idx,
                  rightWidgets.length,
                  splitIndex + idx
                )
              )}
            </Col>
          </Row>
        )}
      </main>

      {/* Live tiles are edited from the tiles and the greeting, so no FAB */}
      {isTileMode && isEditing && (
        <EditBar
          canAdd={availableToAdd.length > 0}
          onMode={() => setIsModeModalOpen(true)}
          onAdd={() => setIsAddModalOpen(true)}
          onReset={resetLayout}
          onDone={() => setIsEditing(false)}
        />
      )}

      {!isTileMode && (
        <RippleButton
          className="fab shadow-lg"
          onClick={() => {
            if (isEditing) {
              setIsEditing(false);
            } else {
              setIsFabOpen(true);
            }
          }}
        >
          <span className="material-symbols-sharp fs-4">
            {isEditing ? "check" : "tune"}
          </span>
        </RippleButton>
      )}

      <FabMenu
        isOpen={isFabOpen}
        onClose={() => setIsFabOpen(false)}
        onEditDashboard={() => setIsEditing(true)}
      />

      {/* Dashboard Mode Modal */}
      {typeof document !== "undefined" &&
        createPortal(
          <Modal
            isOpen={isModeModalOpen}
            onClose={() => setIsModeModalOpen(false)}
            appName="dashboard"
            title="layout mode"
            color="var(--primary)"
          >
            <div className="text-start mt-2">
              <div className="settings-group mb-3">
                <Dropdown
                  value={dashboardMode}
                  onChange={handleModeChange}
                  options={[
                    { value: "comfortable", label: "comfortable (classic cards)" },
                    { value: "compact-tiles", label: "compact tiles (live tiles)" },
                  ]}
                  className="joinTop"
                />
                <InfoBubble
                  icon="dashboard_customize"
                  title="choose how your tiles behave"
                  className="joinBottom"
                >
                  comfortable keeps your two-column joined widgets. compact tiles uses a free 2D grid with independent desktop, tablet, and mobile layouts.
                </InfoBubble>
              </div>

              {isTileMode &&
                !document.body.classList.contains("acrylic-on") && (
                <RangeSlider
                  label="tile transparency"
                  className="mb-3"
                  max={80}
                  step={5}
                  unit="%"
                  value={100 - tileOpacity}
                  onChange={(value) => changeTileOpacity(100 - value)}
                />
              )}

              <ActionButton onClick={() => setIsModeModalOpen(false)}>
                done
              </ActionButton>
            </div>
          </Modal>,
          document.body
        )}

      {/* Add Widget Modal */}
      {typeof document !== "undefined" &&
        createPortal(
          <Modal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            appName="dashboard"
            title="add widget"
            color="var(--primary)"
          >
            <div className="text-start mt-2">
              {availableToAdd.length === 0 ? (
                <InfoBubble
                  icon="dashboard_customize"
                  title="all widgets active"
                  className="full m-0 mb-3 text-start"
                >
                  every available widget is already placed on your dashboard. remove one first to re-add it here.
                </InfoBubble>
              ) : (
                <div className="mb-3">
                  <JoinedList>
                    {availableToAdd.map((widget) => (
                      <MenuActionBtn
                        key={widget.id}
                        icon={widget.icon}
                        text={widget.label}
                        onClick={() => addWidget(widget.id)}
                      />
                    ))}
                  </JoinedList>
                </div>
              )}

              <ActionButton
                variant="secondary"
                onClick={() => setIsAddModalOpen(false)}
              >
                cancel
              </ActionButton>
            </div>
          </Modal>,
          document.body
        )}

      {/* Expanded Widget Modal */}
      {typeof document !== "undefined" &&
        createPortal(
          <Modal
            isOpen={!!activeApp}
            onClose={closeApp}
            appName={activeAppData?.appName}
            title={activeAppData?.label}
            color={activeAppData?.color || "var(--subtext)"}
          >
            <div className="mt-2">
              {activeApp === "weather" && <WeatherWidget isExpanded={true} />}
              {activeApp === "calendar" && <BookingsCalendar />}
              {activeApp === "rewardsCode" && <RewardsCodeWidget />}
              {activeApp === "pointsBalance" && <PointsBalanceWidget />}
              {activeApp === "offers" && <OffersWidget />}
              {activeApp === "myUsual" && <UsualWidget />}

              <ActionButton
                variant="secondary"
                className="mt-3"
                onClick={closeApp}
              >
                close
              </ActionButton>
            </div>
          </Modal>,
          document.body
        )}
    </>
  );
}
