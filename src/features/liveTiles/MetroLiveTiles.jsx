// src/features/liveTiles/MetroLiveTile.jsx
import React, { useEffect, useMemo, useState } from "react";

const ACTION_ICON_MAP = {
  restaurant: "restaurant",
  hicafe: "local_cafe",
  breakfast: "bakery_dining",
  cafefiesta: "local_pizza",
  locations: "location_on",
  hotel: "pool",
  rewards: "award_star",
  settings: "settings",
  help: "help",
};

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getWeatherDetails(code, isDay) {
  if (code === 0) {
    return { icon: isDay ? "light_mode" : "dark_mode", text: "clear sky" };
  }
  if (code >= 1 && code <= 3) {
    return {
      icon: isDay ? "partly_cloudy_day" : "partly_cloudy_night",
      text: "partly cloudy",
    };
  }
  if (code === 45 || code === 48) return { icon: "foggy", text: "fog" };
  if (code >= 51 && code <= 65) return { icon: "rainy", text: "rain" };
  if (code >= 71 && code <= 77) return { icon: "cloudy_snowing", text: "snow" };
  if (code >= 80 && code <= 82) return { icon: "rainy", text: "rain showers" };
  if (code >= 95 && code <= 99) {
    return { icon: "thunderstorm", text: "thunderstorm" };
  }
  return { icon: "cloud", text: "cloudy" };
}

function buildWeekStrip(now) {
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  const shortDays = ["su", "mo", "tu", "we", "th", "fr", "sa"];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return {
      label: shortDays[d.getDay()],
      day: d.getDate(),
      isToday:
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear(),
    };
  });
}

export default function MetroLiveTile({
  tile,
  currentUser,
  userProfile,
  editMode = false,
}) {
  const [weather, setWeather] = useState(null);
  const [locationName, setLocationName] = useState("montrose");
  const [quickActions, setQuickActions] = useState([]);
  const [isAltFace, setIsAltFace] = useState(false);
  const [litCell, setLitCell] = useState(0);

  const w = tile.w || 1;
  const h = tile.h || 1;
  const isSmall = w === 1 && h === 1;
  const showWeekStrip = w >= 3 && h >= 2;

  // Independent random peek / flip timer per tile
  useEffect(() => {
    if (tile.id === "quickActions" || isSmall || editMode) {
      setIsAltFace(false);
      return;
    }

    let timeoutId;
    let cancelled = false;

    const scheduleNext = (showingAlt, isFirst = false) => {
      const waitMs = isFirst
        ? randomBetween(2400, 9500)
        : showingAlt
        ? randomBetween(3800, 6200)
        : randomBetween(6500, 14500);

      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        const nextAlt = document.hidden ? showingAlt : !showingAlt;
        if (!document.hidden) setIsAltFace(nextAlt);
        scheduleNext(nextAlt, false);
      }, waitMs);
    };

    scheduleNext(false, true);
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [tile.id, isSmall, editMode]);

  useEffect(() => {
    if (tile.id !== "quickActions" || editMode || isSmall) return;
    let timeoutId;
    let cancelled = false;

    const pulse = () => {
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        if (!document.hidden) {
          setLitCell(randomBetween(0, 3));
        }
        pulse();
      }, randomBetween(2200, 4200));
    };

    pulse();
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [tile.id, editMode, isSmall]);

  useEffect(() => {
    if (tile.id !== "weather") return;
    let active = true;

    const loadWeather = async () => {
      let lat = 56.708;
      let lon = -2.467;
      let name = "montrose";

      try {
        const saved = localStorage.getItem("hios_weather_pref");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.lat && parsed?.lon) {
            lat = parsed.lat;
            lon = parsed.lon;
            name = (parsed.name || name).split(",")[0].toLowerCase();
          }
        }
      } catch {
        // use default
      }

      if (active) setLocationName(name);

      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
        );
        const data = await res.json();
        if (active && data?.current_weather) {
          setWeather(data.current_weather);
        }
      } catch {
        // keep fallback
      }
    };

    loadWeather();
    return () => {
      active = false;
    };
  }, [tile.id]);

  useEffect(() => {
    if (tile.id !== "quickActions") return;
    try {
      const cached = localStorage.getItem("hiosQuickActions");
      const parsed = cached ? JSON.parse(cached) : ["hicafe", "hotel"];
      setQuickActions(Array.isArray(parsed) ? parsed : []);
    } catch {
      setQuickActions(["hicafe", "hotel"]);
    }
  }, [tile.id]);

  const now = new Date();
  const weekdayShort = now
    .toLocaleDateString("en-GB", { weekday: "short" })
    .toLowerCase();
  const weekday = now
    .toLocaleDateString("en-GB", { weekday: "long" })
    .toLowerCase();
  const dayNum = now.getDate();
  const monthYear = now
    .toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    .toLowerCase();

  const weekStrip = useMemo(() => buildWeekStrip(new Date()), [dayNum]);

  const membershipCode = currentUser?.uid
    ? currentUser.uid.slice(0, 10).toUpperCase()
    : "GUEST-PASS";

  const points =
    userProfile?.points ??
    userProfile?.rewardPoints ??
    userProfile?.hiRewardsPoints ??
    0;
  const cafeValue = (points * 0.05).toFixed(2);

  if (tile.id === "weather") {
    const info = weather
      ? getWeatherDetails(weather.weathercode, weather.is_day)
      : { icon: "partly_cloudy_day", text: "loading..." };

    if (isSmall) {
      return (
        <div className="hios-tile-static">
          <div className="hios-tile-top-row">
            <span className="hios-tile-metric">
              {weather ? `${Math.round(weather.temperature)}°` : "--"}
            </span>
            <span
              className="material-symbols-rounded"
              style={{ fontSize: "24px", color: "var(--primary)" }}
            >
              {info.icon}
            </span>
          </div>
          <p className="hios-tile-title">{locationName}</p>
        </div>
      );
    }

    return (
      <div className="hios-peek-viewport">
        <div
          className={`hios-peek-track ${
            isAltFace && !editMode ? "is-peeking" : ""
          }`}
        >
          <div className="hios-peek-face">
            <div className="hios-tile-top-row">
              <div>
                <div className="hios-tile-metric">
                  {weather ? `${Math.round(weather.temperature)}°` : "--"}
                </div>
                <div className="hios-tile-sub">{info.text}</div>
              </div>
              <span className="material-symbols-rounded hios-tile-weather-icon">
                {info.icon}
              </span>
            </div>
            <div className="hios-tile-footer">
              <p className="hios-tile-title">{locationName}</p>
            </div>
          </div>

          <div className="hios-peek-face">
            <div>
              <div className="hios-tile-metric" style={{ fontSize: "1.95rem" }}>
                {weather ? `${weather.windspeed}` : "--"}
                <span className="hios-tile-unit">km/h</span>
              </div>
              <div className="hios-tile-sub">wind · {info.text}</div>
            </div>
            <div className="hios-tile-footer">
              <p className="hios-tile-title">{locationName} weather</p>
              {weather && (
                <span className="hios-tile-count">
                  {Math.round(weather.temperature)}°
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tile.id === "pointsBalance") {
    if (isSmall) {
      return (
        <div className="hios-tile-static">
          <div className="hios-tile-metric">{points}</div>
          <div className="hios-tile-footer">
            <p className="hios-tile-title">points</p>
            <span className="hios-tile-count">£{cafeValue}</span>
          </div>
        </div>
      );
    }

    return (
      <div className="hios-peek-viewport">
        <div
          className={`hios-peek-track ${
            isAltFace && !editMode ? "is-peeking" : ""
          }`}
        >
          <div className="hios-peek-face">
            <div>
              <div className="hios-tile-metric">
                {points}
                <span className="hios-tile-unit">pts</span>
              </div>
              <div className="hios-tile-sub">≈ £{cafeValue} cafe value</div>
            </div>
            <div className="hios-tile-footer">
              <p className="hios-tile-title">hirewards</p>
              <span className="hios-tile-count">£{cafeValue}</span>
            </div>
          </div>

          <div className="hios-peek-face">
            <div>
              <div className="hios-tile-metric" style={{ fontSize: "2rem" }}>
                £{cafeValue}
              </div>
              <div className="hios-tile-sub">available in hicafe™</div>
            </div>
            <div className="hios-tile-footer">
              <p className="hios-tile-title">hicafe™ balance</p>
              <span className="hios-tile-count">{points} pts</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tile.id === "calendar") {
    if (isSmall) {
      return (
        <div className="hios-tile-static">
          <div className="hios-tile-metric">{dayNum}</div>
          <div className="hios-tile-footer">
            <p className="hios-tile-title">{weekdayShort}</p>
          </div>
        </div>
      );
    }

    return (
      <div className="hios-peek-viewport">
        <div
          className={`hios-peek-track ${
            isAltFace && !editMode ? "is-peeking" : ""
          }`}
        >
          <div className="hios-peek-face">
            <div style={{ width: "100%" }}>
              <div
                className="hios-tile-top-row"
                style={{ alignItems: "baseline" }}
              >
                <div className="hios-tile-metric">{dayNum}</div>
                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      fontSize: "0.98rem",
                      fontWeight: 400,
                      textTransform: "lowercase",
                    }}
                  >
                    {weekday}
                  </div>
                  <div className="hios-tile-sub" style={{ marginTop: 0 }}>
                    {monthYear}
                  </div>
                </div>
              </div>

              {showWeekStrip && (
                <div className="hios-cal-strip">
                  {weekStrip.map((d) => (
                    <div
                      key={d.label}
                      className={`hios-cal-day ${d.isToday ? "is-today" : ""}`}
                    >
                      <span>{d.label}</span>
                      <strong>{d.day}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="hios-tile-footer">
              <p className="hios-tile-title">calendar</p>
            </div>
          </div>

          <div className="hios-peek-face">
            <div>
              <div
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 300,
                  textTransform: "lowercase",
                }}
              >
                {monthYear}
              </div>
              <div className="hios-tile-sub">tap to open full month view</div>
            </div>
            <div className="hios-tile-footer">
              <p className="hios-tile-title">schedule</p>
              <span className="hios-tile-count">{dayNum}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tile.id === "rewardsCode") {
    if (isSmall) {
      return (
        <div className="hios-tile-static">
          <span className="material-symbols-rounded hios-tile-icon">
            qr_code_2
          </span>
          <div className="hios-tile-footer">
            <p className="hios-tile-title">member pass</p>
          </div>
        </div>
      );
    }

    return (
      <div className="hios-flip-container">
        <div
          className={`hios-flip-inner ${
            isAltFace && !editMode ? "is-flipped" : ""
          }`}
        >
          <div className="hios-flip-front">
            <span className="material-symbols-rounded hios-tile-icon">
              qr_code_2
            </span>
            <div className="hios-tile-footer">
              <p className="hios-tile-title">member pass</p>
            </div>
          </div>

          <div className="hios-flip-back">
            <div style={{ margin: "auto 0" }}>
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: "1.05rem",
                  letterSpacing: "0.08em",
                  fontWeight: 600,
                }}
              >
                {membershipCode}
              </div>
              <div className="hios-tile-sub">tap to scan qr code</div>
            </div>
            <div className="hios-tile-footer">
              <p className="hios-tile-title">member id</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tile.id === "quickActions") {
    if (isSmall) {
      return (
        <div className="hios-tile-static">
          <span className="material-symbols-rounded hios-tile-icon">bolt</span>
          <div className="hios-tile-footer">
            <p className="hios-tile-title">shortcuts</p>
            <span className="hios-tile-count">{quickActions.length}</span>
          </div>
        </div>
      );
    }

    const fallbackIds = ["hicafe", "hotel", "restaurant", "rewards"];
    const pool = [...quickActions, ...fallbackIds].slice(0, 4);

    return (
      <div className="hios-tile-static">
        <div className="hios-hub-grid">
          {pool.map((id, idx) => (
            <div
              key={`${id}-${idx}`}
              className={`hios-hub-cell ${
                litCell === idx && !editMode ? "is-lit" : ""
              }`}
            >
              <span className="material-symbols-rounded hios-hub-icon">
                {ACTION_ICON_MAP[id] || "apps"}
              </span>
            </div>
          ))}
        </div>

        <div className="hios-tile-footer">
          <p className="hios-tile-title">shortcuts</p>
          <span className="hios-tile-count">{quickActions.length}</span>
        </div>
      </div>
    );
  }

  return null;
}
