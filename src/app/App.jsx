import React, { useEffect } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider } from "../design/ThemeContext";
import { AuthProvider, useAuth } from "../shared/AuthContext";

// Layouts
import Layout from "./Layout.jsx";
import TopBarWrapper from "./TopBarWrapper.jsx";
import LaunchScreen from "./launch/LaunchScreen.jsx";
import RevealHighlight from "../design/RevealHighlight.jsx";
import MessageDialog from "../design/MessageDialog.jsx";

// Auth Pages
import Gateway from "../features/login/Gateway";
import VerifyEmail from "../features/login/VerifyEmail";
import ForgotPassword from "../features/login/ForgotPassword.jsx";

// Pages
import Home from "../features/home/Home";
import { usePlaceSync } from "../features/weather/placeSync";
import { lazyPage, loadPagesSoon } from "./lazyPage";

// Loaded when they're first opened
const Eat = lazyPage(() => import("../features/ordering/Eat"));
const HiCafe = lazyPage(() => import("../features/ordering/HiCafe"));
const Breakfast = lazyPage(() => import("../features/ordering/Breakfast"));
const CafeFiesta = lazyPage(() => import("../features/ordering/CafeFiesta"));
const Locations = lazyPage(() => import("../features/ordering/Locations"));
const Stay = lazyPage(() => import("../features/stays/Stay"));
const HiRewards = lazyPage(() => import("../features/rewards/HiRewards.jsx"));
const Profile = lazyPage(() => import("../features/profile/Profile.jsx"));
const MemberPass = lazyPage(() => import("../features/rewards/MemberPass.jsx"));
const CalendarPage = lazyPage(() => import("../features/home/TilePages.jsx"), "CalendarPage");
const UsualPage = lazyPage(() => import("../features/home/TilePages.jsx"), "UsualPage");
const WeatherPage = lazyPage(() => import("../features/weather/WeatherPage.jsx"));

const Settings = lazyPage(() => import("../features/settings/Settings"));
const Sync = lazyPage(() => import("../features/settings/Sync.jsx"));
const Appearance = lazyPage(() => import("../features/settings/Appearance"));
const Accessibility = lazyPage(() => import("../features/settings/Accessibility"));
const Updates = lazyPage(() => import("../features/settings/Updates.jsx"));
const About = lazyPage(() => import("../features/settings/About"));
const Privacy = lazyPage(() => import("../features/settings/Privacy"));

const LegacyHelp = lazyPage(() => import("../features/help/LegacyHelp"));
const Help = lazyPage(() => import("../features/help/Help"));
const HelpArticle = lazyPage(() => import("../features/help/Article"));
const Tutorial = lazyPage(() => import("../features/help/Tutorial"));
const FoodHelp = lazyPage(() => import("../features/help/FoodHelp.jsx"));
const StayHelp = lazyPage(() => import("../features/help/StayHelp.jsx"));
const AppFeedback = lazyPage(() => import("../features/help/AppFeedback.jsx"));

const WhatsNew = lazyPage(() => import("../features/settings/WhatsNew.jsx"));
const FullscreenViewer = lazyPage(() => import("./FullscreenViewer"));

const AdminDashboard = lazyPage(() => import("../features/admin/AdminDashboard.jsx"));

function AppRoutes() {
  const { currentUser, loading } = useAuth();
  usePlaceSync();

  const isMember = Boolean(currentUser?.emailVerified);
  useEffect(() => (isMember ? loadPagesSoon() : undefined), [isMember]);

  if (loading) return <LaunchScreen />;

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
        <Route path="/restaurant" element={<Eat />} />
        <Route path="/restaurant/locations" element={<Locations />} />
        <Route path="/hotelactivities" element={<Stay />} />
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
            <Help />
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
            <LegacyHelp />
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
            <FoodHelp />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/hotel"
        element={
          <TopBarWrapper icon="hotel" title="Hotel">
            <StayHelp />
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
