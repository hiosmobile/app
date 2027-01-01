// What can go on the home page, and tidying up layouts saved by older versions
import {
  BREAKPOINT_COLS,
  DEFAULT_LAYOUTS_BY_BREAKPOINT,
  compactRows,
  findFirstOpenSlot,
  rectsOverlap,
  sizeForTile,
  snapSize,
} from "./liveTiles/tileRegistry";

export const WIDGET_REGISTRY = {
  rewardsCode: {
    id: "rewardsCode",
    path: "/pass",
    label: "member pass",
    icon: "qr_code_2",
    defaultW: 2,
    defaultH: 2,
  },
  pointsBalance: {
    id: "pointsBalance",
    path: "/hirewards",
    label: "points balance",
    icon: "stars",
    defaultW: 2,
    defaultH: 2,
  },
  weather: {
    id: "weather",
    path: "/weather",
    label: "weather",
    icon: "partly_cloudy_day",
    color: "var(--primary)",
    defaultW: 4,
    defaultH: 2,
  },
  calendar: {
    id: "calendar",
    path: "/calendar",
    label: "calendar",
    icon: "calendar_month",
    color: "var(--primary)",
    defaultW: 4,
    defaultH: 2,
  },
  offers: {
    id: "offers",
    path: "/hirewards",
    label: "offers",
    icon: "local_activity",
    defaultW: 2,
    defaultH: 2,
  },
  myUsual: {
    id: "myUsual",
    path: "/usual",
    label: "my usual",
    icon: "local_cafe",
    defaultW: 2,
    defaultH: 2,
  },
  pinVisit: {
    id: "pinVisit",
    tileOnly: true,
    label: "hicafe visit",
    icon: "dining",
    path: "/restaurant/hicafe",
    defaultW: 1,
    defaultH: 1,
  },
  pinBarista: {
    id: "pinBarista",
    tileOnly: true,
    label: "barista",
    icon: "coffee",
    path: "/restaurant/cafefiesta",
    defaultW: 1,
    defaultH: 1,
  },
  pinProfile: {
    id: "pinProfile",
    tileOnly: true,
    label: "profile",
    icon: "account_circle",
    path: "/profile",
    defaultW: 1,
    defaultH: 1,
  },
  pinEat: {
    id: "pinEat",
    tileOnly: true,
    label: "eat",
    icon: "restaurant",
    path: "/restaurant",
    defaultW: 1,
    defaultH: 1,
  },
  pinStay: {
    id: "pinStay",
    tileOnly: true,
    label: "stay",
    icon: "hotel",
    path: "/hotelactivities",
    defaultW: 1,
    defaultH: 1,
  },
  pinRewards: {
    id: "pinRewards",
    tileOnly: true,
    label: "rewards",
    icon: "award_star",
    path: "/hirewards",
    defaultW: 1,
    defaultH: 1,
  },
  pinHelp: {
    id: "pinHelp",
    tileOnly: true,
    label: "help",
    icon: "help",
    path: "/help",
    defaultW: 1,
    defaultH: 1,
  },
};

export const DEFAULT_WIDGETS = [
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

export function normalizeWidgets(raw) {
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

export function normalizeAllLayouts(raw, activeWidgetIds) {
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
