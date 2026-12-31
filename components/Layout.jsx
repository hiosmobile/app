import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { BottomNav, SideRail } from "./Navigation";
import FabMenu from "./FabMenu";
import TopBarWrapper from "./TopBarWrapper";
import "./layout.css";

const TILE_PAGE_TITLES = {
  "/restaurant": "Eat",
  "/hotelactivities": "Stay",
  "/hirewards": "Rewards",
  "/profile": "Profile",
};

export default function Layout() {
  const { pathname, state } = useLocation();
  const setIsMenuOpen = useState(false);

  // Opened from a Home tile: the same back button as every other tile's page
  const tileTitle = state?.from && TILE_PAGE_TITLES[pathname];
  if (tileTitle) {
    return (
      <TopBarWrapper title={tileTitle}>
        <Outlet />
      </TopBarWrapper>
    );
  }

  return (
    <div className="app-container">
      <main className="main-content">
        <Outlet />
      </main>

      <SideRail onOpenMenu={() => setIsMenuOpen(true)} />
      <BottomNav onOpenMenu={() => setIsMenuOpen(true)} />
    </div>
  );
}
