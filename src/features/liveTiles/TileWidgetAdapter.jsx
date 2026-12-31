import React from "react";
import { Card } from "../../../components/HiMaterial";
import {
  RewardsCodeWidget,
  DateWidget,
  WeatherWidget,
  QuickActionsWidget,
  PointsBalanceWidget,
} from "../../../components/Widgets";

export default function TileWidgetAdapter({
  tile,
  meta,
  isEditing,
  onOpenApp,
}) {
  const { id, size } = tile;
  const now = new Date();
  const dayNum = now.getDate();
  const weekday = now.toLocaleDateString("en-GB", { weekday: "long" }).toLowerCase();
  const monthYear = now
    .toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    .toLowerCase();

  // 1x1 SMALL TILE — pure Metro glanceable square
  if (size === "1x1") {
    if (id === "calendar") {
      return (
        <button
          type="button"
          className="metro-tile-surface"
          onClick={() => onOpenApp(id)}
        >
          <span className="metro-tile-title">{weekday}</span>
          <span className="metro-tile-big">{dayNum}</span>
          <span className="metro-tile-sub">{monthYear}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        className="metro-tile-surface"
        onClick={() => onOpenApp(id)}
      >
        <div className="metro-tile-top">
          <span
            className="material-symbols-rounded"
            style={{ fontSize: "28px", color: meta?.color || "var(--primary)" }}
          >
            {meta?.icon || "widgets"}
          </span>
        </div>
        <div>
          <div style={{ fontSize: "0.95rem", fontWeight: 500, textTransform: "lowercase" }}>
            {meta?.label || id}
          </div>
          <div className="metro-tile-sub">tap to open</div>
        </div>
      </button>
    );
  }

  // 2x1 WIDE TILE — horizontal Metro summary bar (zero vertical clipping)
  if (size === "2x1") {
    if (id === "calendar") {
      return (
        <button
          type="button"
          className="metro-tile-surface"
          onClick={() => onOpenApp(id)}
        >
          <div className="metro-tile-wide-row">
            <div>
              <div className="metro-tile-title">{monthYear}</div>
              <div className="metro-tile-big">{dayNum}</div>
              <div className="metro-tile-sub">{weekday}</div>
            </div>
            <span
              className="material-symbols-rounded"
              style={{ fontSize: "38px", opacity: 0.85, color: "var(--primary)" }}
            >
              calendar_month
            </span>
          </div>
        </button>
      );
    }

    if (id === "rewardsCode") {
      return (
        <button
          type="button"
          className="metro-tile-surface"
          onClick={() => onOpenApp(id)}
        >
          <div className="metro-tile-wide-row">
            <div>
              <div className="metro-tile-title">member pass</div>
              <div style={{ fontSize: "1.15rem", fontWeight: 500 }}>scan qr code</div>
              <div className="metro-tile-sub">tap to expand pass</div>
            </div>
            <span
              className="material-symbols-rounded"
              style={{ fontSize: "40px", color: "var(--primary)" }}
            >
              qr_code_2
            </span>
          </div>
        </button>
      );
    }

    if (id === "weather") {
      return (
        <div
          className="w-100 h-100"
          onClick={() => onOpenApp("weather")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <WeatherWidget isExpanded={false} mode="tile" tileSize="2x1" />
        </div>
      );
    }

    if (id === "pointsBalance") {
      return (
        <div
          className="w-100 h-100"
          onClick={() => onOpenApp("pointsBalance")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <PointsBalanceWidget
            className="h-100 border-0"
            mode="tile"
            tileSize="2x1"
            onClick={() => onOpenApp("pointsBalance")}
          />
        </div>
      );
    }

    if (id === "quickActions") {
      return (
        <QuickActionsWidget
          isEditing={isEditing}
          className="h-100 border-0"
          mode="tile"
          tileSize="2x1"
        />
      );
    }
  }

  // 2x2 MEDIUM & 4x2 LARGE TILES — full widgets fitted cleanly inside the tile
  switch (id) {
    case "rewardsCode":
      return (
        <div
          className="w-100 h-100"
          onClick={() => onOpenApp("rewardsCode")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <RewardsCodeWidget className="h-100 border-0" mode="tile" tileSize={size} />
        </div>
      );

    case "pointsBalance":
      return (
        <div
          className="w-100 h-100"
          onClick={() => onOpenApp("pointsBalance")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <PointsBalanceWidget
            className="h-100 border-0"
            mode="tile"
            tileSize={size}
            onClick={() => onOpenApp("pointsBalance")}
          />
        </div>
      );

    case "weather":
      return (
        <div
          className="w-100 h-100"
          onClick={() => onOpenApp("weather")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <Card className="h-100 border-0" bodyClass="p-0 h-100 border-0">
            <WeatherWidget isExpanded={false} mode="tile" tileSize={size} />
          </Card>
        </div>
      );

    case "calendar":
      return (
        <div
          className="w-100 h-100"
          onClick={() => onOpenApp("calendar")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <Card className="h-100 border-0" bodyClass="p-0 h-100 border-0">
            <DateWidget isExpanded={false} mode="tile" tileSize={size} />
          </Card>
        </div>
      );

    case "quickActions":
      return (
        <QuickActionsWidget
          isEditing={isEditing}
          className="h-100 border-0"
          mode="tile"
          tileSize={size}
        />
      );

    default:
      return null;
  }
}
