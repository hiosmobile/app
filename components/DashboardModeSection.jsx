import React from "react";
import { Card, Dropdown, InfoBubble } from "./HiMaterial";

export function DashboardModeSection({ dashboardMode, setDashboardMode }) {
  return (
    <Card className="joinTop" title="dashboard layout">
      <div className="settings-group">
        <Dropdown
          value={dashboardMode}
          onChange={setDashboardMode}
          options={[
            { value: "comfortable", label: "comfortable (classic cards)" },
            { value: "compact-tiles", label: "compact tiles (live tiles)" },
          ]}
          className="joinTop"
        />
        <InfoBubble
          icon="dashboard_customize"
          title="switch home layout"
          className="joinBottom"
        >
          comfortable keeps your classic stacked layout. compact tiles lets you drag and resize live tiles while keeping the greeting pinned.
        </InfoBubble>
      </div>
    </Card>
  );
}
