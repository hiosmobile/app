// One card on the home page, with a handle to drag it by while customising
import { WIDGET_REGISTRY } from "../homeLayout";
import CardContent from "./CardContent";

// Cards touch, so their corners depend on where they are in the column
function joinFor(column, index, total) {
  const isLast = index === total - 1;
  if (column === "left") return isLast ? "joinBottomLeft" : "joinMiddle";
  if (isLast) return "joinBottomRight";
  return index === 0 ? "rightColJoinTop" : "joinMiddle";
}

function CardHandle({ label, isDragged, onDragStart, onRemove }) {
  return (
    <div
      onPointerDown={onDragStart}
      className="joinTop d-flex justify-content-between align-items-center px-3 py-2"
      style={{
        backgroundColor: isDragged
          ? "var(--primary)"
          : "var(--primaryContainer)",
        color: isDragged
          ? "var(--onPrimary)"
          : "var(--onPrimaryContainer)",
        cursor: isDragged ? "grabbing" : "grab",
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
            color: isDragged ? "inherit" : "var(--primary)",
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
          {label}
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
            onRemove();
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
  );
}

// `order` is its place on the whole page, `index` its place in the column
export default function HomeCard({
  id,
  column,
  index,
  total,
  order,
  isEditing,
  drag,
  trackCard,
  onOpen,
  onRemove,
}) {
  const delayNum = Math.min(order + 2, 10);
  const animClass = !isEditing ? `metro-anim-list-item delay-${delayNum}` : "";

  const joinClass = isEditing ? "joinBottom" : joinFor(column, index, total);
  const combinedClass = `${animClass} ${joinClass} mt-0`.trim();
  const meta = WIDGET_REGISTRY[id];
  const { draggedId, dragOverId } = drag;
  const isBeingDragged = draggedId === id;
  const isDropTarget =
    draggedId && draggedId !== id && dragOverId === id;

  return (
    <div
      data-widget-id={id}
      ref={(node) => trackCard(id, node)}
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
        <CardHandle
          label={meta?.label}
          isDragged={isBeingDragged}
          onDragStart={(e) => drag.startDrag(e, id)}
          onRemove={() => onRemove(id)}
        />
      )}

      <div>
        <CardContent
          id={id}
          className={combinedClass}
          isEditing={isEditing}
          onOpen={onOpen}
        />
      </div>
    </div>
  );
}
