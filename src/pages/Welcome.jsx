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
} from "../../components/HiMaterial";
import {
  RewardsCodeWidget,
  DateWidget,
  WeatherWidget,
  QuickActionsWidget,
  PointsBalanceWidget,
} from "../../components/Widgets";
import { useAuth } from "../AuthContext";
import { db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import FabMenu from "../../components/FabMenu";

const WIDGET_REGISTRY = {
  rewardsCode: {
    id: "rewardsCode",
    label: "member pass",
    icon: "qr_code_2",
    appName: "rewards",
  },
  pointsBalance: {
    id: "pointsBalance",
    label: "points balance",
    icon: "stars",
    appName: "rewards",
  },
  weather: {
    id: "weather",
    label: "weather",
    icon: "partly_cloudy_day",
    color: "var(--primary)",
    appName: "weather",
  },
  calendar: {
    id: "calendar",
    label: "calendar",
    icon: "calendar_month",
    color: "var(--primary)",
    appName: "schedule",
  },
  quickActions: {
    id: "quickActions",
    label: "quick actions",
    icon: "bolt",
    appName: "shortcuts",
  },
};

const DEFAULT_WIDGETS = [
  "rewardsCode",
  "pointsBalance",
  "weather",
  "calendar",
  "quickActions",
];

function normalizeWidgets(raw) {
  if (Array.isArray(raw)) {
    return raw.filter((id) => Boolean(WIDGET_REGISTRY[id]));
  }
  if (raw && typeof raw === "object") {
    const merged = [...(raw.left || []), ...(raw.right || [])];
    return merged.filter((id) => Boolean(WIDGET_REGISTRY[id]));
  }
  return [...DEFAULT_WIDGETS];
}

export default function Home() {
  const { currentUser } = useAuth();

  const [widgets, setWidgets] = useState(() => {
    try {
      const cached = localStorage.getItem("hiosDashboardLayout");
      return cached ? normalizeWidgets(JSON.parse(cached)) : [...DEFAULT_WIDGETS];
    } catch {
      return [...DEFAULT_WIDGETS];
    }
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeApp, setActiveApp] = useState(null);
  const [isFabOpen, setIsFabOpen] = useState(false);

  // Drag-and-drop & FLIP animation state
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
    if (!isEditing) setActiveApp(id);
  };

  const closeApp = () => {
    setActiveApp(null);
  };

  // Capture bounding boxes before any reorder for smooth FLIP animations
  const capturePositions = () => {
    const map = new Map();
    itemRefs.current.forEach((el, id) => {
      if (el) {
        map.set(id, el.getBoundingClientRect());
      }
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
        // Force reflow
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
        if (snap.exists() && snap.data().dashboardLayout) {
          const normalized = normalizeWidgets(snap.data().dashboardLayout);
          setWidgets(normalized);
          localStorage.setItem(
            "hiosDashboardLayout",
            JSON.stringify(normalized)
          );
        }
      } catch (error) {
        console.error("Failed to load dashboard config:", error);
      }
    };
    fetchDashboard();
  }, [currentUser]);

  const saveWidgets = (nextList) => {
    capturePositions();
    setWidgets(nextList);
    localStorage.setItem("hiosDashboardLayout", JSON.stringify(nextList));
    if (currentUser) {
      const docRef = doc(db, "users", currentUser.uid);
      setDoc(docRef, { dashboardLayout: nextList }, { merge: true }).catch(
        (err) => console.error("Failed to save dashboard config:", err)
      );
    }
  };

  const resetLayout = () => {
    saveWidgets([...DEFAULT_WIDGETS]);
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

  // Pointer-based Drag & Drop (works seamlessly for both mouse and mobile touch)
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

  const availableToAdd = Object.values(WIDGET_REGISTRY).filter(
    (w) => !widgets.includes(w.id)
  );

  // Split unified list cleanly into left and right columns on desktop
  const splitIndex = Math.ceil(widgets.length / 2);
  const leftWidgets = widgets.slice(0, splitIndex);
  const rightWidgets = widgets.slice(splitIndex);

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

      case "quickActions":
        return (
          <QuickActionsWidget
            isEditing={isEditing}
            className={combinedClass}
          />
        );

      default:
        return null;
    }
  };

  const renderWidgetCard = (widgetId, colName, indexInCol, totalInCol, globalIndex) => {
    const delayNum = Math.min(globalIndex + 2, 10);
    const animClass = !isEditing ? `metro-anim-list-item delay-${delayNum}` : "";

    let joinClass = "joinBottom";
    if (!isEditing && totalInCol > 0) {
      if (colName === "left") {
        joinClass = indexInCol === totalInCol - 1 ? "joinBottomLeft" : "joinMiddle";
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
                className="material-symbols-rounded"
                style={{
                  fontSize: "20px",
                  color: isBeingDragged ? "inherit" : "var(--primary)",
                }}
              >
                drag_indicator
              </span>
              <span
                style={{
                  fontSize: "0.9rem",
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
                  fontSize: "11px",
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
                  borderRadius: "999px",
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
                  className="material-symbols-rounded"
                  style={{ fontSize: "17px" }}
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
        <Row>
          <Col size={12}>
            <Card
              className={`metro-anim-list-item delay-1 ${
                !isEditing ? "joinTop pb-3" : "joinTop pb-3 mb-2"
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
                  {availableToAdd.length > 0 && (
                    <RippleButton
                      type="button"
                      className="metro-list-btn m-0 joinLeft justify-content-center"
                      style={{
                        backgroundColor: "var(--primaryContainer)",
                        color: "var(--onPrimaryContainer)",
                        padding: "0 16px",
                        height: "42px",
                      }}
                      onClick={() => setIsAddModalOpen(true)}
                    >
                      <span
                        className="material-symbols-rounded"
                        style={{ fontSize: "18px" }}
                      >
                        add_circle
                      </span>
                      <span className="button-text" style={{ fontSize: "0.9rem" }}>
                        add ({availableToAdd.length})
                      </span>
                    </RippleButton>
                  )}

                  <RippleButton
                    type="button"
                    className={`metro-list-btn m-0 ${
                      availableToAdd.length > 0 ? "joinMiddle" : "joinLeft"
                    } justify-content-center`}
                    style={{
                      backgroundColor: "var(--secondaryContainer)",
                      color: "var(--onSecondaryContainer)",
                      padding: "0 16px",
                      height: "42px",
                    }}
                    onClick={resetLayout}
                  >
                    <span
                      className="material-symbols-rounded"
                      style={{ fontSize: "18px" }}
                    >
                      restart_alt
                    </span>
                    <span className="button-text" style={{ fontSize: "0.9rem" }}>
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
                      className="material-symbols-rounded"
                      style={{ fontSize: "18px" }}
                    >
                      check
                    </span>
                    <span className="button-text" style={{ fontSize: "0.9rem" }}>
                      done
                    </span>
                  </RippleButton>
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {widgets.length === 0 ? (
          <Row>
            <Col size={12}>
              <Card className="joinBottom text-center py-5">
                <span
                  className="material-symbols-rounded opacity-50 mb-2"
                  style={{ fontSize: "44px" }}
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
        <span className="material-symbols-rounded fs-4">
          {isEditing ? "check" : "tune"}
        </span>
      </RippleButton>

      <FabMenu
        isOpen={isFabOpen}
        onClose={() => setIsFabOpen(false)}
        onEditDashboard={() => setIsEditing(true)}
      />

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
                  {availableToAdd.map((widget, index) => {
                    const isFirst = index === 0;
                    const isLast = index === availableToAdd.length - 1;
                    const joinClass =
                      isFirst && isLast
                        ? "full"
                        : isFirst
                        ? "joinTop"
                        : isLast
                        ? "joinBottom"
                        : "joinMiddle";

                    return (
                      <MenuActionBtn
                        key={widget.id}
                        icon={widget.icon}
                        text={widget.label}
                        className={`${joinClass} m-0`}
                        onClick={() => addWidget(widget.id)}
                      />
                    );
                  })}
                </div>
              )}

              <RippleButton
                type="button"
                className="metro-list-btn w-100 m-0 full justify-content-center"
                style={{
                  backgroundColor: "var(--secondaryContainer)",
                  color: "var(--onSecondaryContainer)",
                }}
                onClick={() => setIsAddModalOpen(false)}
              >
                <span className="button-text">cancel</span>
              </RippleButton>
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
              {activeApp === "calendar" && <DateWidget isExpanded={false} />}
              {activeApp === "rewardsCode" && <RewardsCodeWidget />}
              {activeApp === "pointsBalance" && <PointsBalanceWidget />}

              <RippleButton
                type="button"
                className="metro-list-btn w-100 m-0 full justify-content-center mt-3"
                style={{
                  backgroundColor: "var(--secondaryContainer)",
                  color: "var(--onSecondaryContainer)",
                }}
                onClick={closeApp}
              >
                <span className="button-text">close</span>
              </RippleButton>
            </div>
          </Modal>,
          document.body
        )}
    </>
  );
}
