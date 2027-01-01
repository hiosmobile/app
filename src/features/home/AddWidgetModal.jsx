// Lists the widgets that aren't on the home page yet
import { createPortal } from "react-dom";
import {
  ActionButton,
  InfoBubble,
  JoinedList,
  MenuActionBtn,
  Modal,
} from "../../design/HiMaterial";

export default function AddWidgetModal({ isOpen, onClose, widgets, onAdd }) {
  return createPortal(
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      appName="dashboard"
      title="add widget"
      color="var(--primary)"
    >
      <div className="text-start mt-2">
        {widgets.length === 0 ? (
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
              {widgets.map((widget) => (
                <MenuActionBtn
                  key={widget.id}
                  icon={widget.icon}
                  text={widget.label}
                  onClick={() => onAdd(widget.id)}
                />
              ))}
            </JoinedList>
          </div>
        )}

        <ActionButton
          variant="secondary"
          onClick={onClose}
        >
          cancel
        </ActionButton>
      </div>
    </Modal>,
    document.body
  );
}
