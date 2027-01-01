// Dragging a card by its handle onto another one
import { useRef, useState } from "react";

export function useCardDrag(onDrop) {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const dragStateRef = useRef({
    activeId: null,
    overId: null,
    pointerId: null,
  });

  const startDrag = (e, id) => {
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
        onDrop(activeId, overId);
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  return { draggedId, dragOverId, startDrag };
}
