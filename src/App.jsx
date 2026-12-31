import React, { useEffect } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { ThemeProvider } from "../components/ThemeContext";
import { AuthProvider, useAuth } from "./AuthContext";
import { App as CapacitorApp } from "@capacitor/app";

// Layouts
import Layout from "../components/Layout.jsx";
import TopBarWrapper from "../components/TopBarWrapper.jsx";
import RevealHighlight from "../components/RevealHighlight.jsx";
import MessageDialog from "../components/MessageDialog.jsx";
import {
  Card,
  RippleButton,
  MenuActionBtn,
} from "../components/HiMaterial.jsx";

// Auth Pages
import Gateway from "./pages/Gateway";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword.jsx";

// Pages
import Home from "./pages/Welcome";
import Restaurant from "./pages/Restaurant";
import HiCafe from "./pages/restaurant/HiCafe";
import Breakfast from "./pages/restaurant/Breakfast";
import CafeFiesta from "./pages/restaurant/CafeFiesta";
import Locations from "./pages/restaurant/Locations";
import HotelActivities from "./pages/HotelActivities";
import HiRewards from "./pages/HiRewards.jsx";
import Profile from "./pages/Profile.jsx";

import Settings from "./pages/Settings";
import Sync from "./pages/settings/Sync.jsx";
import Appearance from "./pages/settings/Appearance";
import Accessibility from "./pages/settings/Accessibility";
import Updates from "./pages/settings/Updates.jsx";
import About from "./pages/settings/About";
import Privacy from "./pages/settings/Privacy";

import Help from "./pages/HelpCenter";
import NewHelpCenter from "./pages/NewHelpCenter";
import HelpArticle from "./pages/help/Article";
import Tutorial from "./pages/help/Tutorial";
import RestaurantHelp from "./pages/help/Restaurant.jsx";
import HotelHelp from "./pages/help/Hotel.jsx";
import AppFeedback from "./pages/help/AppFeedback.jsx";

import FullscreenViewer from "./pages/FullscreenViewer";

import AdminDashboard from "./pages/AdminDashboard.jsx";
import HiRota from "./pages/HiRota.jsx";

function AppRoutes() {
  const { currentUser, logout } = useAuth();

  // =========================================
  // UNAUTHENTICATED FLOW
  // =========================================
  if (!currentUser) {
    return (
      <Routes>
        <Route path="/" element={<Gateway />} />
        <Route path="/login" element={<TopBarWrapper><Login /></TopBarWrapper>} />
        <Route path="/forgot-password" element={<TopBarWrapper><ForgotPassword /></TopBarWrapper>} />
        <Route path="/signup" element={<Signup />} />
        {/* Redirect any unknown route back to Gateway */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (currentUser && !currentUser.emailVerified) {
    return (
      <main className="container mt-5">
        <Card>
          <div className="top-container">
            <h1 className="blue-h2">
              <span className="material-symbols-rounded titleIcon">
                mark_email_unread
              </span>
              Verify your email
            </h1>
          </div>
        </Card>

        <Card className="mt-2 text-start">
          <h2 className="card-title">
            Please click the link sent to <b>{currentUser.email}</b> to activate
            your HiAccount.
          </h2>
          <p>
            If it's "not there", it is -- just look in your spam folder. Let's
            not be lazy.
          </p>

          <MenuActionBtn
            icon="arrow_back"
            text="Back to log-in page"
            className="full"
            onClick={() => logout()}
          />
        </Card>
      </main>
    );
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
          <TopBarWrapper title="The Highland Cafe™">
            <HiCafe />
          </TopBarWrapper>
        }
      />

      <Route
        path="/restaurant/cafefiesta"
        element={
          <TopBarWrapper title="CafeFiesta">
            <CafeFiesta />
          </TopBarWrapper>
        }
      />

      <Route
        path="/restaurant/breakfast"
        element={
          <TopBarWrapper title="Breakfast check-in">
            <Breakfast />
          </TopBarWrapper>
        }
      />

      {/* TOP BAR LAYOUT (Settings & Help Center) */}
      <Route
        path="/settings"
        element={
          <TopBarWrapper title="Settings">
            <Settings />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/sync"
        element={
          <TopBarWrapper title="Backup and sync">
            <Sync />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/appearance"
        element={
          <TopBarWrapper title="Themes">
            <Appearance />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/accessibility"
        element={
          <TopBarWrapper title="Ease of access">
            <Accessibility />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/updates"
        element={
          <TopBarWrapper title="Updates">
            <Updates />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/about"
        element={
          <TopBarWrapper title="About">
            <About />
          </TopBarWrapper>
        }
      />
      <Route
        path="/settings/privacy"
        element={
          <TopBarWrapper title="Privacy">
            <Privacy />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help"
        element={
          <TopBarWrapper title="Help">
            <NewHelpCenter />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/:articleId"
        element={
          <TopBarWrapper title="Help">
            <HelpArticle />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/legacy"
        element={
          <TopBarWrapper title="Help Center (Legacy)">
            <Help />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/tutorial"
        element={
          <TopBarWrapper title="Tutorial">
            <Tutorial />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/food"
        element={
          <TopBarWrapper title="Food">
            <RestaurantHelp />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/hotel"
        element={
          <TopBarWrapper title="Hotel">
            <HotelHelp />
          </TopBarWrapper>
        }
      />
      <Route
        path="/help/feedback"
        element={
          <TopBarWrapper title="Send Feedback">
            <AppFeedback />
          </TopBarWrapper>
        }
      />

      <Route
        path="/admin"
        element={
          <TopBarWrapper title="Admin Dash">
            <AdminDashboard />
          </TopBarWrapper>
        }
      />

      {/* Redirect any unknown route back to the app Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// =========================================
// ANDROID NATIVE BACK BUTTON HANDLER
// =========================================
function NativeBackButtonHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleBackButton = CapacitorApp.addListener(
      "backButton",
      ({ canGoBack }) => {
        if (canGoBack) {
          navigate(-1); // Tell React Router to go back one page
        } else {
          CapacitorApp.exitApp(); // If there is no history left, close the app natively
        }
      },
    );

    return () => {
      handleBackButton.then((listener) => listener.remove());
    };
  }, [navigate]);

  return null; // This component renders nothing visually
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <HashRouter>
          <NativeBackButtonHandler />
          <AppRoutes />
          <RevealHighlight />
          <MessageDialog />
        </HashRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}
