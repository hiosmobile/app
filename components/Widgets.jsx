// src/components/Widgets.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, RippleButton, Modal, Switch, InfoBubble } from "./HiMaterial";
import { useAuth } from "../src/AuthContext";
import { db } from "../src/firebase";
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
import frameImg from "../src/assets/media/frame.png";

// =========================================
// 1. REWARDS CODE WIDGET
// =========================================
export function RewardsCodeWidget({ code, imageSrc, redeemedOffers, className = "" }) {
  const { currentUser } = useAuth();
  const [resolvedCode, setResolvedCode] = useState(code || "490020-384380-3842992-9");
  const [resolvedImg, setResolvedImg] = useState(imageSrc || frameImg);
  const [resolvedOffers, setResolvedOffers] = useState(redeemedOffers || []);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (code) setResolvedCode(code);
    if (imageSrc) setResolvedImg(imageSrc);
    if (redeemedOffers !== undefined) setResolvedOffers(redeemedOffers);
  }, [code, imageSrc, redeemedOffers]);

  useEffect(() => {
    if ((code && imageSrc && redeemedOffers !== undefined) || !currentUser?.uid) return;

    const loadOrCreateQr = async () => {
      try {
        const userRef = doc(db, "users", currentUser.uid);
        const snap = await getDoc(userRef);
        const data = snap.exists() ? snap.data() : {};

        const userCode =
          code || data.membershipCode || currentUser.uid.slice(0, 10).toUpperCase();
        const userOffers =
          redeemedOffers !== undefined
            ? redeemedOffers
            : Array.isArray(data.redeemedOffers)
            ? data.redeemedOffers
            : [];
        let userQr = imageSrc || data.rewardsQrDataUrl;

        const updates = {};
        if (!data.membershipCode) updates.membershipCode = userCode;

        if (!userQr) {
          userQr = await QRCode.toDataURL(`HIREWARDS:${userCode}`, {
            width: 320,
            margin: 2,
            errorCorrectionLevel: "M",
            color: { dark: "#0b192c", light: "#ffffff" },
          });
          updates.rewardsQrDataUrl = userQr;
        }

        if (Object.keys(updates).length > 0) {
          await setDoc(userRef, updates, { merge: true });
        }

        setResolvedCode(userCode);
        setResolvedImg(userQr);
        setResolvedOffers(userOffers);
      } catch (err) {
        console.error("Error loading RewardsCodeWidget QR:", err);
      }
    };

    loadOrCreateQr();
  }, [code, imageSrc, redeemedOffers, currentUser]);

  const activeCardOffers = resolvedOffers.filter((offer) => {
    const expiryIso = offer.cardExpiresAt;
    if (!expiryIso) {
      // Fallback for legacy entries without cardExpiresAt: 24h from redeemedAt
      const redeemedMs = offer.redeemedAt ? Date.parse(offer.redeemedAt) : 0;
      return redeemedMs + 24 * 60 * 60 * 1000 > nowMs;
    }
    return Date.parse(expiryIso) > nowMs;
  });

  const formatTimeRemaining = (offer) => {
    const endMs = offer.cardExpiresAt
      ? Date.parse(offer.cardExpiresAt)
      : Date.parse(offer.redeemedAt) + 24 * 60 * 60 * 1000;
    const diffMs = Math.max(0, endMs - nowMs);
    const totalMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hours > 0) return `expires in ${hours}h ${mins}m`;
    return `expires in ${Math.max(1, mins)}m`;
  };

  return (
    <Card className={`${className} border-0`} bodyClass="p-0 border-0 d-flex flex-column">
      <div
        style={{
          padding: "16px",
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span
            style={{
              fontSize: "1.2rem",
              fontWeight: "300",
              color: "var(--onBackground)",
              letterSpacing: "-0.5px",
              textTransform: "lowercase",
              textAlign: "left",
            }}
          >
            member pass
          </span>
          <span
            style={{
              fontSize: "12px",
              fontWeight: "600",
              textTransform: "lowercase",
              color: "var(--primary)",
            }}
          >
            {activeCardOffers.length === 1
              ? "1 active offer"
              : `${activeCardOffers.length} active offers`}
          </span>
        </div>

        <div
          className="d-flex flex-column align-items-center justify-content-center"
          style={{
            backgroundColor: "var(--primaryContainer)",
            padding: "16px",
            borderRadius: "25px",
          }}
        >
          <img
            src={resolvedImg}
            alt="Rewards QR Code"
            className="img-fluid"
            style={{
              width: "100%",
              maxWidth: "160px",
              borderRadius: "18px",
              backgroundColor: "#ffffff",
              padding: "6px",
            }}
          />
          <span
            className="mt-2 text-center"
            style={{
              fontSize: "1rem",
              fontWeight: "600",
              color: "var(--onPrimaryContainer)",
              letterSpacing: "2px",
              fontStyle: "italic",
            }}
          >
            {resolvedCode}
          </span>
        </div>

        {/* Visual InfoBubble stack showing offers currently added to the card */}
        <div className="mt-3 text-start">
          {activeCardOffers.length === 0 ? (
            <InfoBubble
              icon="local_activity"
              title="active on your card"
              className="full m-0 text-start"
            >
              no active offers on your card right now — redeem an offer to add it here for 24 hours.
            </InfoBubble>
          ) : (
            activeCardOffers.map((offer, idx) => {
              const joinCls =
                activeCardOffers.length === 1
                  ? "full"
                  : idx === 0
                  ? "joinTop"
                  : idx === activeCardOffers.length - 1
                  ? "joinBottom"
                  : "joinMiddle";

              return (
                <InfoBubble
                  key={offer.id || idx}
                  icon="verified"
                  title={offer.title.toLowerCase()}
                  className={`${joinCls} m-0 text-start`}
                >
                  <span className="fw-semibold" style={{ color: "var(--primary)" }}>
                    {formatTimeRemaining(offer)}
                  </span>
                  {" · "}show member pass to claim
                </InfoBubble>
              );
            })
          )}
        </div>
      </div>
    </Card>
  );
}

// =========================================
// 1b. POINTS BALANCE WIDGET
// =========================================
export function PointsBalanceWidget({
  points,
  goal,
  unlockedCount,
  className = "",
  onClick,
}) {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [internalPoints, setInternalPoints] = useState(null);

  useEffect(() => {
    if (points !== undefined || !currentUser?.uid) return;
    const userRef = doc(db, "users", currentUser.uid);
    const unsub = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists() && snap.data().rewardPoints !== undefined) {
          setInternalPoints(Number(snap.data().rewardPoints));
        } else {
          setInternalPoints(50);
        }
      },
      (err) => {
        console.error("Error listening to points in PointsBalanceWidget:", err);
        setInternalPoints(0);
      }
    );
    return () => unsub();
  }, [points, currentUser]);

  const currentPoints = points !== undefined ? points : (internalPoints ?? 0);
  const targetGoal = goal && goal > 0 ? goal : 100;
  const progressPercentage = Math.min((currentPoints / targetGoal) * 100, 100);
  const pointsNeeded = Math.max(targetGoal - currentPoints, 0);
  const gbpValue = ((currentPoints / 100) * 5).toFixed(2);

  const handleWidgetClick = () => {
    if (onClick) {
      onClick();
    } else if (points === undefined) {
      navigate("/hirewards");
    }
  };

  return (
    <Card
      className={`${className} border-0`}
      bodyClass="p-0 border-0 d-flex flex-column"
      onClick={handleWidgetClick}
      style={{ cursor: onClick || points === undefined ? "pointer" : "default" }}
    >
      <div
        style={{
          padding: "16px",
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span
            style={{
              fontSize: "1.2rem",
              fontWeight: "300",
              color: "var(--onBackground)",
              letterSpacing: "-0.5px",
              textTransform: "lowercase",
              textAlign: "left",
            }}
          >
            hirewards balance
          </span>
          <span
            style={{
              fontSize: "12px",
              fontWeight: "600",
              textTransform: "lowercase",
              color: "var(--primary)",
              letterSpacing: "0.3px",
            }}
          >
            ≈ £{gbpValue} cafe value
          </span>
        </div>

        {/* Dual Split Tiles */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "2px",
            marginBottom: "12px",
          }}
        >
          {/* Left Tile: Available Points */}
          <div
            className="joinLeft"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--surface) 35%, transparent)",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <i
              className="material-symbols-sharp"
              style={{
                fontSize: "26px",
                color: "var(--primary)",
                alignSelf: "flex-end",
                fontWeight: "200",
              }}
            >
              stars
            </i>
            <div className="text-start mt-2">
              <span
                style={{
                  fontSize: "2.35rem",
                  fontWeight: "200",
                  color: "var(--onBackground)",
                  display: "block",
                  lineHeight: "1",
                  letterSpacing: "-1px",
                }}
              >
                {currentPoints}
                <span style={{ fontSize: "1rem", opacity: 0.55, fontWeight: "300" }}>
                  {" "}pts
                </span>
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  textTransform: "lowercase",
                  color: "var(--onBackground)",
                  opacity: 0.8,
                  marginTop: "6px",
                  display: "block",
                }}
              >
                available points
              </span>
            </div>
          </div>

          {/* Right Tile: Next Milestone or Unlocked Count */}
          <div
            className="joinRight"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--surface) 35%, transparent)",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <i
              className="material-symbols-sharp"
              style={{
                fontSize: "26px",
                color: "var(--primary)",
                alignSelf: "flex-end",
                fontWeight: "200",
              }}
            >
              {pointsNeeded > 0 ? "trending_up" : "redeem"}
            </i>
            <div className="text-start mt-2">
              <span
                style={{
                  fontSize: "2.35rem",
                  fontWeight: "200",
                  color: "var(--onBackground)",
                  display: "block",
                  lineHeight: "1",
                  letterSpacing: "-1px",
                }}
              >
                {pointsNeeded > 0 ? (
                  <>
                    {pointsNeeded}
                    <span style={{ fontSize: "1rem", opacity: 0.55, fontWeight: "300" }}>
                      {" "}pts
                    </span>
                  </>
                ) : unlockedCount !== undefined ? (
                  <>
                    {unlockedCount}
                    <span style={{ fontSize: "1rem", opacity: 0.55, fontWeight: "300" }}>
                      {" "}ready
                    </span>
                  </>
                ) : (
                  <span style={{ color: "var(--primary)", fontSize: "1.75rem" }}>
                    ready!
                  </span>
                )}
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  textTransform: "lowercase",
                  color: "var(--onBackground)",
                  opacity: 0.8,
                  marginTop: "6px",
                  display: "block",
                }}
              >
                {pointsNeeded > 0
                  ? "until next reward"
                  : unlockedCount !== undefined
                  ? "offers unlocked"
                  : "reward unlocked"}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div
            style={{
              height: "6px",
              width: "100%",
              backgroundColor: "color-mix(in srgb, var(--surface) 45%, transparent)",
              borderRadius: "999px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progressPercentage}%`,
                height: "100%",
                backgroundColor: "var(--primary)",
                borderRadius: "999px",
                transition: "width 0.4s ease",
              }}
            />
          </div>
          <div
            className="d-flex justify-content-between align-items-center mt-2"
            style={{
              fontSize: "12px",
              color: "var(--onBackground)",
              opacity: 0.75,
              fontWeight: "500",
              textTransform: "lowercase",
            }}
          >
            <span>
              {currentPoints} / {targetGoal} pts
            </span>
            <span>
              {pointsNeeded > 0
                ? "earn 2 pts per £1 at hicafe™"
                : "tap an offer or redeem £5 at checkout"}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

// =========================================
// 2. REWARDS PROGRESS WIDGET
// =========================================
export function ProgressWidget({ className = "" }) {
  return (
    <Card className={`${className} h-100 border-0`} bodyClass="p-0 h-100 border-0 d-flex flex-column">
      <div style={{ padding: "16px", position: "relative", zIndex: 2, display: "flex", flexDirection: "column", height: "100%" }}>
        <span style={{ fontSize: "1.2rem", fontWeight: "300", color: "var(--onBackground)", letterSpacing: "-0.5px", textTransform: "lowercase", marginBottom: "16px", textAlign: "left" }}>
          rewards progress
        </span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px", flexGrow: 1 }}>
          <div className="joinLeft" style={{ backgroundColor: "color-mix(in srgb, var(--surface) 35%, transparent)", padding: "12px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <i className="material-symbols-rounded" style={{ fontSize: "28px", color: "var(--onBackground)", alignSelf: "flex-end", fontWeight: "200" }}>local_cafe</i>
            <div className="text-start mt-3">
              <span style={{ fontSize: "2.5rem", fontWeight: "200", color: "var(--onBackground)", display: "block", lineHeight: "1" }}>
                4<span style={{ fontSize: "1.2rem", opacity: 0.5 }}>/10</span>
              </span>
              <span style={{ fontSize: "13px", fontWeight: "600", textTransform: "lowercase", color: "var(--onBackground)", marginTop: "4px", display: "block" }}>hicafe™</span>
            </div>
          </div>
          <div className="joinRight" style={{ backgroundColor: "color-mix(in srgb, var(--surface) 35%, transparent)", padding: "12px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <i className="material-symbols-rounded" style={{ fontSize: "28px", color: "var(--onBackground)", alignSelf: "flex-end", fontWeight: "200" }}>hotel</i>
            <div className="text-start mt-3">
              <span style={{ fontSize: "2.5rem", fontWeight: "200", color: "var(--onBackground)", display: "block", lineHeight: "1" }}>
                6<span style={{ fontSize: "1.2rem", opacity: 0.5 }}>/20</span>
              </span>
              <span style={{ fontSize: "13px", fontWeight: "600", textTransform: "lowercase", color: "var(--onBackground)", marginTop: "4px", display: "block" }}>web&b stays</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

// =========================================
// 3. WEATHER WIDGET
// =========================================
export function WeatherWidget({ className = "", isExpanded = false }) {
  const [weather, setWeather] = useState(null);
  const [daily, setDaily] = useState(null);
  const [locationName, setLocationName] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);

  const getWeatherDetails = (code, isDay) => {
    if (code === 0) return { icon: isDay ? "light_mode" : "dark_mode", text: "clear sky" };
    if (code >= 1 && code <= 3) return { icon: isDay ? "partly_cloudy_day" : "partly_cloudy_night", text: "partly cloudy" };
    if (code === 45 || code === 48) return { icon: "foggy", text: "fog" };
    if (code >= 51 && code <= 55) return { icon: "rainy", text: "drizzle" };
    if (code >= 61 && code <= 65) return { icon: "rainy", text: "rain" };
    if (code >= 71 && code <= 77) return { icon: "cloudy_snowing", text: "snow" };
    if (code >= 80 && code <= 82) return { icon: "rainy", text: "rain showers" };
    if (code >= 95 && code <= 99) return { icon: "thunderstorm", text: "thunderstorms" };
    return { icon: "cloud", text: "unknown" };
  };

  const fetchWeather = async (lat, lon, name) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      const data = await res.json();
      setWeather(data.current_weather);
      setDaily(data.daily || null);
      setLocationName(name);
    } catch {
      setError("Failed to fetch weather.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;

    try {
      setIsSearching(true);
      setError(null);
      setSearchResults([]);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchInput)}&format=json&limit=5`
      );
      const data = await res.json();
      if (data && data.length > 0) setSearchResults(data);
      else setError("No locations found.");
    } catch {
      setError("Failed to search location.");
    } finally {
      setIsSearching(false);
    }
  };

  const selectLocation = async (lat, lon, displayName) => {
    const nameParts = displayName.split(", ");
    const shortName =
      nameParts.length > 1
        ? `${nameParts[0]}, ${nameParts[nameParts.length - 1]}`
        : nameParts[0];

    localStorage.setItem(
      "hios_weather_pref",
      JSON.stringify({ lat, lon, name: shortName })
    );
    setSearchResults([]);
    setSearchInput("");
    setIsEditing(false);
    window.dispatchEvent(new Event("hiosWeatherUpdated"));
  };

  const getUserLocation = () => {
    if ("geolocation" in navigator) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await res.json();
            const city =
              data.address.city ||
              data.address.town ||
              data.address.village ||
              "Current Location";
            localStorage.setItem(
              "hios_weather_pref",
              JSON.stringify({ lat: latitude, lon: longitude, name: city })
            );
            setIsEditing(false);
            window.dispatchEvent(new Event("hiosWeatherUpdated"));
          } catch {
            fetchWeather(latitude, longitude, "Current Location");
          }
        },
        () => fetchWeather(56.462, -2.9707, "Dundee, United Kingdom")
      );
    } else {
      fetchWeather(56.462, -2.9707, "Dundee, United Kingdom");
    }
  };

  useEffect(() => {
    const loadSavedWeather = () => {
      const savedLocation = localStorage.getItem("hios_weather_pref");
      if (savedLocation) {
        const { lat, lon, name } = JSON.parse(savedLocation);
        fetchWeather(lat, lon, name);
      } else {
        getUserLocation();
      }
    };
    loadSavedWeather();
    window.addEventListener("hiosWeatherUpdated", loadSavedWeather);
    return () =>
      window.removeEventListener("hiosWeatherUpdated", loadSavedWeather);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wrapperClass = `w-100 h-100 text-start d-flex flex-column ${className}`.trim();

  // 1. EDIT LOCATION VIEW (Inside Modal)
  if (isEditing && isExpanded) {
    return (
      <div className={wrapperClass}>
        <div className="d-flex flex-column" style={{ gap: "8px" }}>
          <form
            onSubmit={handleSearch}
            className="d-flex align-items-center"
            style={{ gap: "8px" }}
          >
            <input
              type="text"
              className="form-control full"
              placeholder="search city..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{
                flexGrow: 1,
                margin: 0,
                padding: "10px 20px",
                height: "48px",
                background: "color-mix(in srgb, var(--surface) 50%, transparent)",
                border: "1px solid var(--primary)",
                color: "var(--onBackground)",
              }}
              autoFocus
            />
            <button
              type="button"
              className="nav-icon-btn metro-tile-btn"
              onClick={() => setIsEditing(false)}
              style={{
                color: "var(--onBackground)",
                backgroundColor: "color-mix(in srgb, var(--surface) 45%, transparent)",
                width: "48px",
                height: "48px",
              }}
            >
              <i className="material-symbols-sharp" style={{ fontSize: "22px" }}>
                close
              </i>
            </button>
          </form>

          <button onClick={getUserLocation} className="metro-list-btn">
            <i className="material-symbols-rounded">my_location</i>
            <span className="button-text">use current location</span>
          </button>

          {isSearching && (
            <div className="d-flex justify-content-center p-4">
              <i
                className="material-symbols-sharp"
                style={{
                  animation: "pulse 1.5s infinite",
                  fontSize: "36px",
                  color: "var(--primary)",
                }}
              >
                sync
              </i>
            </div>
          )}

          {searchResults.length > 0 && (
            <div
              className="d-flex flex-column"
              style={{ gap: "3px", marginTop: "4px" }}
            >
              {searchResults.map((result, idx) => {
                const joinCls =
                  searchResults.length === 1
                    ? "full"
                    : idx === 0
                    ? "joinTop"
                    : idx === searchResults.length - 1
                    ? "joinBottom"
                    : "joinMiddle";
                return (
                  <button
                    key={result.place_id}
                    className={`metro-tile-btn ${joinCls}`}
                    onClick={() =>
                      selectLocation(result.lat, result.lon, result.display_name)
                    }
                    style={{
                      backgroundColor:
                        "color-mix(in srgb, var(--surface) 45%, transparent)",
                      padding: "14px 18px",
                      color: "var(--onBackground)",
                      textAlign: "left",
                      cursor: "pointer",
                      fontSize: "15px",
                      border: "none",
                    }}
                  >
                    {result.display_name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. EXPANDED MODAL VIEW (Structured Join Tiles like ProgressWidget)
  if (isExpanded) {
    const details = weather
      ? getWeatherDetails(weather.weathercode, weather.is_day)
      : { icon: "cloud", text: "loading" };

    const highTemp =
      daily?.temperature_2m_max?.[0] !== undefined
        ? `${Math.round(daily.temperature_2m_max[0])}°`
        : "--";
    const lowTemp =
      daily?.temperature_2m_min?.[0] !== undefined
        ? `${Math.round(daily.temperature_2m_min[0])}°`
        : "--";

    return (
      <div className={wrapperClass}>
        {/* Main Hero Tile (joinTop) */}
        <div
          className="joinTop"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--primaryContainer) 65%, var(--surface) 35%)",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            border: "0.5px solid var(--outline)",
          }}
        >
          {/* Location & Edit Pill */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex align-items-center" style={{ gap: "6px" }}>
              <i
                className="material-symbols-sharp"
                style={{ fontSize: "20px", color: "var(--primary)" }}
              >
                location_on
              </i>
              <span
                style={{
                  fontSize: "1.35rem",
                  fontWeight: "400",
                  color: "var(--onPrimaryContainer)",
                  textTransform: "lowercase",
                  letterSpacing: "-0.5px",
                }}
              >
                {locationName}
              </span>
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="metro-tile-btn"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--surface) 55%, transparent)",
                border: "none",
                borderRadius: "999px",
                padding: "6px 14px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                color: "var(--onPrimaryContainer)",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "500",
                textTransform: "lowercase",
              }}
            >
              <i
                className="material-symbols-sharp"
                style={{ fontSize: "16px" }}
              >
                edit
              </i>
              change
            </button>
          </div>

          {error && (
            <div
              className="mb-2"
              style={{ color: "var(--error)", fontSize: "14px" }}
            >
              {error}
            </div>
          )}

          {/* Big Temp & Big Weather Icon */}
          {loading ? (
            <div className="py-4 d-flex justify-content-center">
              <i
                className="material-symbols-sharp"
                style={{
                  animation: "pulse 1.5s infinite",
                  fontSize: "48px",
                  color: "var(--primary)",
                }}
              >
                sync
              </i>
            </div>
          ) : weather ? (
            <div className="d-flex justify-content-between align-items-end mt-2">
              <div className="d-flex flex-column text-start">
                <span
                  style={{
                    fontSize: "5.2rem",
                    fontWeight: "200",
                    lineHeight: "0.85",
                    color: "var(--onPrimaryContainer)",
                    letterSpacing: "-3px",
                  }}
                >
                  {Math.round(weather.temperature)}°C
                </span>
                <span
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "500",
                    color: "var(--primary)",
                    textTransform: "lowercase",
                    marginTop: "10px",
                  }}
                >
                  {details.text}
                </span>
              </div>

              <i
                className="material-symbols-sharp"
                style={{
                  fontSize: "84px",
                  color: "var(--primary)",
                  fontVariationSettings: "'FILL' 1, 'wght' 400, 'opsz' 20",
                  lineHeight: "0.85",
                }}
              >
                {details.icon}
              </i>
            </div>
          ) : null}
        </div>

        {/* Bottom Split Stat Tiles */}
        {weather && !loading && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "3px",
            }}
          >
            <div
              className="joinBottomLeft"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--tertiaryContainer) 45%, transparent)",
                borderRadius: "6px 6px 6px var(--radius-card)",
                padding: "14px 16px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                border: "0.5px solid var(--outline)",
              }}
            >
              <div className="d-flex justify-content-between align-items-center">
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "600",
                    textTransform: "lowercase",
                    opacity: 0.65,
                    color: "var(--onBackground)",
                  }}
                >
                  wind speed
                </span>
                <i
                  className="material-symbols-sharp"
                  style={{
                    fontSize: "22px",
                    color: "var(--primary)",
                    fontWeight: "200",
                  }}
                >
                  air
                </i>
              </div>
              <div className="text-start mt-2">
                <span
                  style={{
                    fontSize: "2rem",
                    fontWeight: "200",
                    color: "var(--onBackground)",
                    lineHeight: "1",
                  }}
                >
                  {weather.windspeed}
                  <span style={{ fontSize: "1rem", opacity: 0.55 }}> km/h</span>
                </span>
              </div>
            </div>

            <div
              className="joinBottomRight"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--tertiaryContainer) 45%, transparent)",
                borderRadius: "6px 6px var(--radius-card) 6px",
                padding: "14px 16px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                border: "0.5px solid var(--outline)",
              }}
            >
              <div className="d-flex justify-content-between align-items-center">
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "600",
                    textTransform: "lowercase",
                    opacity: 0.65,
                    color: "var(--onBackground)",
                  }}
                >
                  high / low
                </span>
                <i
                  className="material-symbols-sharp"
                  style={{
                    fontSize: "22px",
                    color: "var(--primary)",
                    fontWeight: "200",
                  }}
                >
                  thermostat
                </i>
              </div>
              <div className="text-start mt-2">
                <span
                  style={{
                    fontSize: "2rem",
                    fontWeight: "200",
                    color: "var(--onBackground)",
                    lineHeight: "1",
                  }}
                >
                  {highTemp}
                  <span style={{ fontSize: "1.1rem", opacity: 0.55 }}>
                    {" "}
                    / {lowTemp}
                  </span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. COMPACT DASHBOARD TILE VIEW
  return (
    <div
      className={wrapperClass}
      style={{
        minHeight: "180px",
        position: "relative",
        padding: "16px",
      }}
    >
      <div className="d-flex justify-content-between align-items-start">
        <span
          style={{
            fontSize: "1.2rem",
            fontWeight: "300",
            color: "var(--onBackground)",
            letterSpacing: "-0.5px",
            textTransform: "lowercase",
            position: "relative",
            zIndex: 2,
          }}
        >
          {locationName}
        </span>
      </div>

      {error && (
        <div
          className="mt-2"
          style={{
            color: "var(--error)",
            fontSize: "14px",
            zIndex: 2,
            position: "relative",
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: "16px",
          left: "16px",
          right: "16px",
          zIndex: 2,
        }}
      >
        {loading ? (
          <i
            className="material-symbols-sharp"
            style={{
              animation: "pulse 1.5s infinite",
              fontSize: "32px",
              color: "var(--onBackground)",
            }}
          >
            sync
          </i>
        ) : weather ? (
          <div className="d-flex justify-content-between align-items-end w-100">
            <div className="d-flex flex-column text-start">
              <span
                style={{
                  fontSize: "4.5rem",
                  fontWeight: "200",
                  lineHeight: "0.9",
                  color: "var(--onBackground)",
                  letterSpacing: "-2px",
                }}
              >
                {Math.round(weather.temperature)}°C
              </span>
              <div
                className="d-flex flex-column mt-2"
                style={{ color: "var(--onBackground)" }}
              >
                <span style={{ fontSize: "1rem", fontWeight: "400" }}>
                  {getWeatherDetails(weather.weathercode, weather.is_day).text}
                </span>
                <span style={{ fontSize: "0.85rem", opacity: 0.8 }}>
                  wind: {weather.windspeed} km/h
                </span>
              </div>
            </div>
            <i
              className="material-symbols-sharp"
              style={{
                fontSize: "64px",
                color: "var(--onBackground)",
                fontVariationSettings: "'FILL' 1, 'wght' 400, 'opsz' 20",
                lineHeight: "0.9",
              }}
            >
              {getWeatherDetails(weather.weathercode, weather.is_day).icon}
            </i>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// =========================================
// 4. DATE WIDGET
// =========================================
export function DateWidget({ className = "", isExpanded = false }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const monthNames = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const dayNames = ["su", "mo", "tu", "we", "th", "fr", "sa"];

  const calendarCells = [
    ...Array(firstDayOfMonth).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const wrapperClass = `d-flex flex-column w-100 h-100 ${className}`.trim();
  const tilePadding = isExpanded ? "0" : "16px";

  return (
    <div className={wrapperClass} style={{ padding: tilePadding, position: "relative", zIndex: 2 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isExpanded ? "32px" : "16px" }}>
        <span style={{ color: "var(--onBackground)", fontSize: isExpanded ? "2.5rem" : "1.5rem", fontWeight: "200", letterSpacing: "-1px" }}>
          {monthNames[month]} {year}
        </span>
        <div className="d-flex gap-1">
          <button className="joinLeft" onClick={(e) => { e.stopPropagation(); setCurrentDate(new Date(year, month - 1, 1)); }} style={{ background: "transparent", border: "1px solid var(--onBackground)", color: "var(--onBackground)", cursor: "pointer", padding: "4px", display: "flex" }}>
            <span className="material-symbols-sharp" style={{ fontSize: "24px", fontWeight: "200" }}>arrow_back</span>
          </button>
          <button className="joinRight" onClick={(e) => { e.stopPropagation(); setCurrentDate(new Date(year, month + 1, 1)); }} style={{ background: "transparent", border: "1px solid var(--onBackground)", color: "var(--onBackground)", cursor: "pointer", padding: "4px", display: "flex" }}>
            <span className="material-symbols-sharp" style={{ fontSize: "24px", fontWeight: "200" }}>arrow_forward</span>
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "2px", textAlign: "center", color: "var(--onBackground)", fontSize: isExpanded ? "16px" : "12px", fontWeight: "600", textTransform: "lowercase" }}>
        {dayNames.map((day) => <div key={day} style={{ padding: "4px 0" }}>{day}</div>)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
        {calendarCells.map((day, idx) => {
          const isToday = day === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
          return (
            <div
              key={idx}
              style={{
                aspectRatio: "1/1",
                borderRadius: "5px",
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "flex-end",
                padding: "8px",
                backgroundColor: isToday ? "var(--primary)" : day ? "color-mix(in srgb, var(--surface) 35%, transparent)" : "transparent",
                color: isToday ? "var(--onPrimary)" : "var(--onBackground)",
                fontWeight: isToday ? "600" : "300",
                fontSize: isExpanded ? "24px" : "16px",
              }}
            >
              {day || ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =========================================
// 5. QUICK ACTIONS WIDGET
// =========================================
const APP_PAGES = [
  { id: "hicafe", label: "Your HiCafe™ Visit", icon: "dining", path: "/restaurant/hicafe" },
  { id: "cafefiesta", label: "Barista", icon: "coffee", path: "/restaurant/cafefiesta" },
  { id: "hotel", label: "Stay", icon: "hotel", path: "/hotelactivities" },
  { id: "rewards", label: "Rewards", icon: "award_star", path: "/hirewards" },
  { id: "settings", label: "Profile", icon: "account_circle", path: "/profile" },
  { id: "help", label: "Help", icon: "help", path: "/help" },
];

const DEFAULT_QUICK_ACTIONS = ["hicafe", "hotel"];

export function QuickActionsWidget({ isEditing, className = "" }) {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeActions, setActiveActions] = useState(() => {
    const cached = localStorage.getItem("hiosQuickActions");
    return cached ? JSON.parse(cached) : DEFAULT_QUICK_ACTIONS;
  });

  useEffect(() => {
    const fetchActions = async () => {
      if (currentUser) {
        try {
          const docRef = doc(db, "users", currentUser.uid);
          const snap = await getDoc(docRef);
          if (snap.exists() && snap.data().quickActions) {
            const cloudActions = snap.data().quickActions;
            setActiveActions(cloudActions);
            localStorage.setItem("hiosQuickActions", JSON.stringify(cloudActions));
          }
        } catch (error) {
          console.error("Failed to load quick actions:", error);
        }
      }
    };
    fetchActions();
  }, [currentUser]);

  const toggleAction = (id) => {
    let newActions;
    if (activeActions.includes(id)) newActions = activeActions.filter((a) => a !== id);
    else newActions = [...activeActions, id];

    setActiveActions(newActions);
    localStorage.setItem("hiosQuickActions", JSON.stringify(newActions));

    if (currentUser) {
      const docRef = doc(db, "users", currentUser.uid);
      setDoc(docRef, { quickActions: newActions }, { merge: true });
    }
  };

  const visiblePages = APP_PAGES.filter((page) => activeActions.includes(page.id));

  return (
    <>
      <Card className={`${className} h-100 border-0`} bodyClass="p-0 h-100 border-0 d-flex flex-column">
        <div style={{ padding: "16px", position: "relative", zIndex: 2, display: "flex", flexDirection: "column", height: "100%" }}>
          <span style={{ fontSize: "1.2rem", fontWeight: "300", color: "var(--onBackground)", letterSpacing: "-0.5px", textTransform: "lowercase", marginBottom: "16px", textAlign: "left" }}>
            quick actions
          </span>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px", flexGrow: 1 }}>
            {visiblePages.length === 0 && !isEditing ? (
              <p className="small mb-0" style={{ gridColumn: "span 2", color: "var(--onBackground)", opacity: 0.6 }}>no shortcuts selected.</p>
            ) : (
              visiblePages.map((page) => (
                <button
                  key={page.id}
                  className={`metro-tile-btn ${isEditing ? "opacity-50" : ""}`}
                  onClick={() => !isEditing && navigate(page.path)}
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--surface) 35%, transparent)",
                    border: "none",
                    color: "var(--onBackground)",
                    padding: "20px 8px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    cursor: isEditing ? "default" : "pointer"
                  }}
                >
                  <i className="material-symbols-rounded" style={{ fontSize: "32px", fontWeight: "200" }}>{page.icon}</i>
                  <span style={{ fontSize: "13px", fontWeight: "600", textTransform: "lowercase" }}>{page.label}</span>
                </button>
              ))
            )}

            {isEditing && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="metro-tile-btn"
                style={{
                  gridColumn: "span 2",
                  backgroundColor: "transparent",
                  border: "1px dashed var(--onBackground)",
                  color: "var(--onBackground)",
                  padding: "12px",
                  marginTop: "8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px"
                }}
              >
                <i className="material-symbols-rounded" style={{ fontSize: "20px", fontWeight: "300" }}>edit</i>
                <span style={{ fontSize: "14px", fontWeight: "400", textTransform: "lowercase" }}>edit shortcuts</span>
              </button>
            )}
          </div>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} title="select shortcuts" appName="quick actions">
        <p className="text-start mb-3" style={{ textTransform: "lowercase" }}>
          choose which pages appear in your quick actions widget.
        </p>
        <div className="d-flex flex-column" style={{ maxHeight: "300px", overflowY: "auto", border: "1px solid var(--outline)" }}>
          {APP_PAGES.map((page) => (
            <Switch
              key={page.id}
              label={page.label}
              checked={activeActions.includes(page.id)}
              onChange={() => toggleAction(page.id)}
              className="joinMiddle"
              style={{ borderRadius: "0" }}
            />
          ))}
        </div>
        <div className="mt-4">
          <button
            type="button"
            className="button"
            style={{ width: "100%", margin: 0, backgroundColor: "var(--primary)", color: "var(--onPrimary)", border: "none", borderRadius: "0" }}
            onClick={() => setIsModalOpen(false)}
          >
            done
          </button>
        </div>
      </Modal>
    </>
  );
}
