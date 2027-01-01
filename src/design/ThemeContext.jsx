import React, { createContext, useState, useEffect, useLayoutEffect, useRef } from "react";
import { MotionConfig } from "framer-motion";
import { useAuth } from "../shared/AuthContext";
import { useSynced } from "../shared/sync/syncPrefs";
import { useAccountCopy } from "../shared/sync/useAccountCopy";
import { useBarColor } from "./systemBar";
import { loadAccess, saveAccess, showAccess } from "./accessibility";

// eslint-disable-next-line react-refresh/only-export-components
export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const { currentUser } = useAuth();

  const [backgroundEnabled, setBackgroundEnabled] = useState(
    localStorage.getItem("hiosBackgroundEnabled") !== "false",
  );
  const [acrylicEnabled, setAcrylicEnabled] = useState(
    localStorage.getItem("hiosAcrylicEnabled") !== "false",
  );
  const [glassTint, setGlassTint] = useState(
    localStorage.getItem("hiosGlassTint") || "off",
  );
  const [glassTransparency, setGlassTransparency] = useState(
    Number(localStorage.getItem("hiosGlassTransparency") ?? 35),
  );
  const [glassBlur, setGlassBlur] = useState(
    Number(localStorage.getItem("hiosGlassBlur") ?? 30),
  );
  const [glassGrain, setGlassGrain] = useState(
    localStorage.getItem("hiosGlassGrain") !== "false",
  );
  const [autoColor, setAutoColor] = useState(
    localStorage.getItem("hiosAutoColor") !== "false",
  );
  const [wallpaperTheme, setWallpaperTheme] = useState(
    localStorage.getItem("hiosWallpaperTheme") || "default",
  );
  const [genericColor, setGenericColor] = useState(
    localStorage.getItem("hiosGenericColor") || "default-light",
  );

  // Wallpaper Time of Day
  const [darkModePref, setDarkModePref] = useState(
    localStorage.getItem("hiosDarkModePreference") || "auto",
  );

  const [access, setAccess] = useState(loadAccess);
  const highContrastEnabled = access.highContrast;

  // Track OS theme preference dynamically for wallpapers
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  const activeColorTheme = autoColor ? wallpaperTheme : genericColor;

  // Keep track of the previous theme class to safely remove it later
  const prevThemeRef = useRef(activeColorTheme);

  // Listen for OS dark mode changes in real-time
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e) => setSystemPrefersDark(e.matches);

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const [syncAppearance] = useSynced("appearance");
  useAccountCopy({
    uid: currentUser?.uid,
    on: syncAppearance,
    field: "theme",
    value: {
      backgroundEnabled,
      acrylicEnabled,
      glassTint,
      glassTransparency,
      glassBlur,
      glassGrain,
      autoColor,
      wallpaperTheme,
      genericColor,
      darkModePref,
    },
    read: (data) => data.theme,
    apply: (theme) => {
      setBackgroundEnabled(theme.backgroundEnabled);
      setAcrylicEnabled(theme.acrylicEnabled);
      setGlassTint(theme.glassTint);
      setGlassTransparency(theme.glassTransparency);
      setGlassBlur(theme.glassBlur);
      setGlassGrain(theme.glassGrain);
      setAutoColor(theme.autoColor);
      setWallpaperTheme(theme.wallpaperTheme);
      setGenericColor(theme.genericColor);
      setDarkModePref(theme.darkModePref);
    },
  });

  const [syncAccess] = useSynced("accessibility");
  useAccountCopy({
    uid: currentUser?.uid,
    on: syncAccess,
    field: "accessibility",
    value: access,
    // High contrast used to be saved with the theme
    read: (data) =>
      data.accessibility ||
      (data.theme && { highContrast: data.theme.highContrastEnabled }),
    apply: setAccess,
  });

  // Apply classes before anything shows, and remember the choices on this device
  useLayoutEffect(() => {
    if (prevThemeRef.current) {
      document.body.classList.remove(prevThemeRef.current);
    }
    if (activeColorTheme) {
      document.body.classList.add(activeColorTheme);
    }
    prevThemeRef.current = activeColorTheme;

    // High contrast hides the wallpaper and glass without changing the choice
    if (!backgroundEnabled || highContrastEnabled) {
      document.body.classList.add("background-off");
    } else {
      document.body.classList.remove("background-off");
    }

    const isGlassActive =
      backgroundEnabled && acrylicEnabled && !highContrastEnabled;

    if (isGlassActive) {
      document.body.classList.add("acrylic-on");
    } else {
      document.body.classList.remove("acrylic-on");
    }

    if (isGlassActive && glassTint && glassTint !== "off") {
      document.body.setAttribute("data-glass-tint", glassTint);
    } else {
      document.body.removeAttribute("data-glass-tint");
    }

    const style = document.body.style;
    style.setProperty("--glass-alpha", `${(100 - glassTransparency) / 100}`);
    style.setProperty("--glass-blur", `${glassBlur}px`);
    if (glassGrain) style.removeProperty("--glass-noise-opacity");
    else style.setProperty("--glass-noise-opacity", "0");

    localStorage.setItem("hiosGlassTransparency", glassTransparency);
    localStorage.setItem("hiosGlassBlur", glassBlur);
    localStorage.setItem("hiosGlassGrain", glassGrain);
    localStorage.setItem("hiosBackgroundEnabled", backgroundEnabled);
    localStorage.setItem("hiosAcrylicEnabled", acrylicEnabled);
    localStorage.setItem("hiosGlassTint", glassTint);
    localStorage.setItem("hiosAutoColor", autoColor);
    localStorage.setItem("hiosWallpaperTheme", wallpaperTheme);
    localStorage.setItem("hiosGenericColor", genericColor);
    localStorage.setItem("hiosColorTheme", activeColorTheme);
    localStorage.setItem("hiosDarkModePreference", darkModePref);

  }, [
    backgroundEnabled,
    acrylicEnabled,
    glassTint,
    glassTransparency,
    glassBlur,
    glassGrain,
    autoColor,
    wallpaperTheme,
    genericColor,
    darkModePref,
    activeColorTheme,
    highContrastEnabled,
  ]);

  useLayoutEffect(() => {
    showAccess(access);
    saveAccess(access);
  }, [access]);

  const getWallpaperFile = () => {
    let isDark = false;

    if (darkModePref === "dark") {
      isDark = true;
    } else if (darkModePref === "light") {
      isDark = false;
    } else {
      isDark = systemPrefersDark;
    }

    const themeName =
      wallpaperTheme === "default" ? "backgroundimage" : wallpaperTheme;
    return `${themeName}${isDark ? "-dark.webp" : ".webp"}`;
  };

  const showWallpaper = backgroundEnabled && !highContrastEnabled;
  useBarColor(
    showWallpaper ? getWallpaperFile() : null,
    `${activeColorTheme} ${systemPrefersDark} ${highContrastEnabled}`,
  );

  return (
    <ThemeContext.Provider
      value={{
        backgroundEnabled,
        setBackgroundEnabled,
        acrylicEnabled,
        setAcrylicEnabled,
        glassTint,
        setGlassTint,
        glassTransparency,
        setGlassTransparency,
        glassBlur,
        setGlassBlur,
        glassGrain,
        setGlassGrain,
        autoColor,
        setAutoColor,
        wallpaperTheme,
        setWallpaperTheme,
        genericColor,
        setGenericColor,
        darkModePref,
        setDarkModePref,
        access,
        setAccess,
      }}
    >
      {showWallpaper && (
        <div className="background-wrapper">
          <div
            className="background-image"
            style={{
              backgroundImage: `url('assets/backgrounds/${getWallpaperFile()}')`,
            }}
          ></div>
        </div>
      )}
      <MotionConfig reducedMotion={access.reduceMotion ? "always" : "user"}>
        {children}
      </MotionConfig>
    </ThemeContext.Provider>
  );
};
