import React, { useEffect } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider } from "../components/ThemeContext";
import { AuthProvider, useAuth } from "./AuthContext";

// Layouts
import Layout from "../components/Layout.jsx";
import TopBarWrapper from "../components/TopBarWrapper.jsx";
import RevealHighlight from "../components/RevealHighlight.jsx";
import MessageDialog from "../components/MessageDialog.jsx";

// Auth Pages
import Gateway from "./pages/Gateway";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword.jsx";

// Pages
import Home from "./pages/Welcome";
import { usePlaceSync } from "./features/weather/placeSync";
import { lazyPage, loadPagesSoon } from "./utils/lazyPage";

// Loaded when they're first opened
const Restaurant = lazyPage(() => import("./pages/Restaurant"));
const HiCafe = lazyPage(() => import("./pages/restaurant/HiCafe"));
const Breakfast = lazyPage(() => import("./pages/restaurant/Breakfast"));
const CafeFiesta = lazyPage(() => import("./pages/restaurant/CafeFiesta"));
const Locations = lazyPage(() => import("./pages/restaurant/Locations"));
const HotelActivities = lazyPage(() => import("./pages/HotelActivities"));
const HiRewards = lazyPage(() => import("./pages/HiRewards.jsx"));
const Profile = lazyPage(() => import("./pages/Profile.jsx"));
const MemberPass = lazyPage(() => import("./pages/MemberPass.jsx"));
const CalendarPage = lazyPage(() => import("./pages/TilePages.jsx"), "CalendarPage");
const UsualPage = lazyPage(() => import("./pages/TilePages.jsx"), "UsualPage");
const WeatherPage = lazyPage(() => import("./features/weather/WeatherPage.jsx"));

const Settings = lazyPage(() => import("./pages/Settings"));
const Sync = lazyPage(() => import("./pages/settings/Sync.jsx"));
const Appearance = lazyPage(() => import("./pages/settings/Appearance"));
const Accessibility = lazyPage(() => import("./pages/settings/Accessibility"));
const Updates = lazyPage(() => import("./pages/settings/Updates.jsx"));
const About = lazyPage(() => import("./pages/settings/About"));
const Privacy = lazyPage(() => import("./pages/settings/Privacy"));

const Help = lazyPage(() => import("./pages/HelpCenter"));
const NewHelpCenter = lazyPage(() => import("./pages/NewHelpCenter"));
const HelpArticle = lazyPage(() => import("./pages/help/Article"));
const Tutorial = lazyPage(() => import("./pages/help/Tutorial"));
const RestaurantHelp = lazyPage(() => import("./pages/help/Restaurant.jsx"));
const HotelHelp = lazyPage(() => import("./pages/help/Hotel.jsx"));
const AppFeedback = lazyPage(() => import("./pages/help/AppFeedback.jsx"));

const WhatsNew = lazyPage(() => import("./pages/WhatsNew.jsx"));
const FullscreenViewer = lazyPage(() => import("./pages/FullscreenViewer"));

const AdminDashboard = lazyPage(() => import("./pages/AdminDashboard.jsx"));

function AppRoutes() {
  const { currentUser } = useAuth();
  usePlaceSync();

  const isMember = Boolean(currentUser?.emailVerified);
  useEffect(() => (isMember ? loadPagesSoon() : undefined), [isMember]);

  // =========================================
  // UNAUTHENTICATED FLOW
  // =========================================
  if (!currentUser) {
    return (
      <Routes>
        <Route path="/" element={<Gateway />} />
        <Route path="/login" element={<Gateway key="login" />} />
        <Route path="/forgot-password" element={<TopBarWrapper icon="login" title="Log-in"><ForgotPassword /></TopBarWrapper>} />
        <Route path="/signup" element={<Gateway key="signup" initialTab="signup" />} />
        {/* Logs in at the address they asked for, so its page opens afterwards */}
        <Route path="*" element={<Gateway />} />
      </Routes>
    );
  }

  if (currentUser && !currentUser.emailVerified) {
    return <VerifyEmail />;
  }

  // =========================================
  // AUTHENTICATED FLOW (Main App)
  // =========================================
  return (
    <Routes>
      {/* MAIN APP LAYOUT (Nav Rails & FAB) */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/restaurant" element={<Restaurant />} />
        <Route path="/restaurant/locations" element={<Locations />} />
        <Route path="/hotelactivities" element={<HotelActivities />} />
        <Route path="/hirewards" element={<HiRewards />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/viewer" element={<FullscreenViewer />} />
      </Route>

      <Route
        path="/restaurant/hicafe"
        element={
          <TopBarWrapper icon="dining" title="The Highland Cafe™">
            <HiCafe />
          </TopBarWrapper>
        }
      />

      <Route
        path="/restaurant/cafefiesta"
        element={
          <TopBarWrapper icon="coffee" title="CafeFiesta">
            <CafeFiesta />
          </TopBarWrapper>
        }
      />

      <Route
        path="/restaurant/breakfast"
        element={
          <TopBarWrapper icon="egg_alt" title="Breakfast check-in">
            <Breakfast />
          </TopBarWrapper>
        }
      />

      {/* PAGES OPENED FROM HOME TILES */}
      <Route path="/pass" element={<TopBarWrapper icon="qr_code_2" title="Member pass"><MemberPass /></TopBarWrapper>} />
      <Route path="/calendar" element={<TopBarWrapper icon="calendar_month" title="Calendar"><CalendarPage /></TopBarWrapper>} />
      <Route path="/weather" element={<TopBarWrapper icon="partly_cloudy_day" title="Weather"><WeatherPage /></TopBarWrapper>} />
      <Route path="/usual" element={<TopBarWrapper icon="local_cafe" title="My usual"><UsualPage /></TopBarWrapper>} />

      {/* TOP BAR LAYOUT (Settings & Help Center) */}
      <Route
        path="/settings"
        element={
          <TopBarWrapper icon="settings" title="Settings">
            <Settings />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/sync"
        element={
          <TopBarWrapper icon="cloud_sync" title="Backup and sync">
            <Sync />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/appearance"
        element={
          <TopBarWrapper icon="palette" title="Themes">
            <Appearance />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/accessibility"
        element={
          <TopBarWrapper icon="accessibility" title="Ease of access">
            <Accessibility />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/updates"
        element={
          <TopBarWrapper icon="system_update" title="Updates">
            <Updates />
          </TopBarWrapper>
        }
      />
      <Route
        path="/whats-new"
        element={
          <TopBarWrapper icon="new_releases" title="What's new">
            <WhatsNew />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/about"
        element={
          <TopBarWrapper icon="info" title="About">
            <About />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/privacy"
        element={
          <TopBarWrapper icon="security" title="Privacy">
            <Privacy />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help"
        element={
          <TopBarWrapper icon="help" title="Help">
            <NewHelpCenter />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/:articleId"
        element={
          <TopBarWrapper icon="help" title="Help">
            <HelpArticle />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/legacy"
        element={
          <TopBarWrapper icon="help" title="Help Center (Legacy)">
            <Help />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/tutorial"
        element={
          <TopBarWrapper icon="school" title="Tutorial">
            <Tutorial />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/food"
        element={
          <TopBarWrapper icon="restaurant" title="Food">
            <RestaurantHelp />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/hotel"
        element={
          <TopBarWrapper icon="hotel" title="Hotel">
            <HotelHelp />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/feedback"
        element={
          <TopBarWrapper icon="feedback" title="Send Feedback">
            <AppFeedback />
          </TopBarWrapper>
        }
      />

      <Route
        path="/admin"
        element={
          <TopBarWrapper icon="admin_panel_settings" title="Admin Dash">
            <AdminDashboard />
          </TopBarWrapper>
        }
      />

      {/* Redirect any unknown route back to the app Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <HashRouter>
          <AppRoutes />
          <RevealHighlight />
          <MessageDialog />
        </HashRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}
