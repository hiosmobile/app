import { Suspense, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { BottomNav, SideRail } from "./Navigation";
import FabMenu from "../design/FabMenu";
import { ProgressDots } from "../design/HiMaterial";
import TopBarWrapper from "./TopBarWrapper";
import "./layout.css";

// The same icons and names as the nav bar
const TILE_PAGES = {
  "/restaurant": { icon: "restaurant", title: "Eat" },
  "/hotelactivities": { icon: "hotel", title: "Stay" },
  "/hirewards": { icon: "award_star", title: "Rewards" },
  "/profile": { icon: "account_circle", title: "Profile" },
};

export default function Layout() {
  const { pathname, state } = useLocation();
  const setIsMenuOpen = useState(false);

  // Opened from a Home tile: the same back button as every other tile's page
  const tilePage = state?.from && TILE_PAGES[pathname];
  if (tilePage) {
    return (
      <TopBarWrapper {...tilePage}>
        <Outlet />
      </TopBarWrapper>
    );
  }

  return (
    <div className="app-container">
      <main className="main-content">
        <Suspense fallback={<ProgressDots />}>
          <Outlet />
        </Suspense>
      </main>

      <SideRail onOpenMenu={() => setIsMenuOpen(true)} />
      <BottomNav onOpenMenu={() => setIsMenuOpen(true)} />
    </div>
  );
}
