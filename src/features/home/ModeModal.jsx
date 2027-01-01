// Picks between live tiles and cards
import { createPortal } from "react-dom";
import {
  ActionButton,
  Dropdown,
  InfoBubble,
  Modal,
  RangeSlider,
} from "../../design/HiMaterial";

export default function ModeModal({ isOpen, onClose, mode, onChange, opacity, onOpacity }) {
  return createPortal(
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      appName="dashboard"
      title="layout mode"
      color="var(--primary)"
    >
      <div className="text-start mt-2">
        <div className="settings-group mb-3">
          <Dropdown
            value={mode}
            onChange={onChange}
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

        {mode === "compact-tiles" &&
          !document.body.classList.contains("acrylic-on") && (
          <RangeSlider
            label="tile transparency"
            className="mb-3"
            max={80}
            step={5}
            unit="%"
            value={100 - opacity}
            onChange={(value) => onOpacity(100 - value)}
          />
        )}

        <ActionButton onClick={onClose}>
          done
        </ActionButton>
      </div>
    </Modal>,
    document.body
  );
}
