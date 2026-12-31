// Windows 10 Mobile style app bar for tile edit mode. It sits over the bottom
// of the screen, so the tiles don't move when editing starts.
import React from "react";
import { createPortal } from "react-dom";

export default function EditBar({ canAdd, onMode, onAdd, onReset, onDone }) {
  const actions = [
    { icon: "dashboard_customize", label: "mode", onClick: onMode },
    canAdd && { icon: "add", label: "add", onClick: onAdd },
    { icon: "restart_alt", label: "reset", onClick: onReset },
    { icon: "check", label: "done", onClick: onDone },
  ].filter(Boolean);

  return createPortal(
    <div className="hios-edit-bar" role="toolbar" aria-label="Customise dashboard">
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          className="hios-edit-action"
          onClick={action.onClick}
        >
          <span className="material-symbols-rounded" aria-hidden="true">
            {action.icon}
          </span>
          {action.label}
        </button>
      ))}
    </div>,
    document.body
  );
}
