// src/features/liveTiles/MetroLiveTiles.jsx
import React, { useEffect, useMemo, useState } from "react";
import { TileFace, TileCube } from "../../../components/HiMaterial";
import { REDEEM_POINTS, REDEEM_POUNDS } from "../ordering/cart";
import { useOffers } from "../../hooks/useOffers";
import { useUsualOrder } from "../../hooks/useUsualOrder";
import {
  dateKey,
  isOnDay,
  useBookings,
  whenLabel,
} from "../../hooks/useBookings";

const PIN_TILES = {
  pinVisit: { icon: "dining", title: "HiCafe visit" },
  pinBarista: { icon: "coffee", title: "Barista" },
  pinProfile: { icon: "account_circle", title: "Profile" },
  pinEat: { icon: "restaurant", title: "Eat" },
  pinStay: { icon: "hotel", title: "Stay" },
  pinRewards: { icon: "award_star", title: "Rewards" },
  pinHelp: { icon: "help", title: "Help" },
};

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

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

// Today and the six days after it, so next week's bookings show too
function buildWeekStrip(now) {
  const shortDays = ["su", "mo", "tu", "we", "th", "fr", "sa"];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    return {
      key: dateKey(d),
      label: shortDays[d.getDay()],
      day: d.getDate(),
      isToday: i === 0,
    };
  });
}

export default function MetroLiveTile({
  tile,
  currentUser,
  userProfile,
  editMode = false,
  showSmallLabel = false,
  hint = false, // greeting only: say how to edit, until they have
}) {
  const [weather, setWeather] = useState(null);
  const [locationName, setLocationName] = useState("Montrose");
  const [isAltFace, setIsAltFace] = useState(false);
  const [boldFace, setBoldFace] = useState({ front: false, back: false });

  const offerData = useOffers(tile.id === "offers");
  const usualData = useUsualOrder(tile.id === "myUsual");
  const bookingData = useBookings(tile.id === "calendar");

  const w = tile.w || 1;
  const h = tile.h || 1;
  const isSmall = w === 1 && h === 1;
  const showWeekStrip = w >= 3 && h >= 2;
  const isStatic = tile.id in PIN_TILES;

  // Independent random peek / flip timer per tile
  useEffect(() => {
    if (isStatic || isSmall || editMode || reducedMotion()) {
      setIsAltFace(false);
      return;
    }

    let timeoutId;
    let cancelled = false;

    const scheduleNext = (showingAlt, isFirst = false) => {
      // Unhurried: the main face stays up for most of a minute
      const waitMs = isFirst
        ? randomBetween(15000, 45000)
        : showingAlt
        ? randomBetween(8000, 12000)
        : randomBetween(35000, 70000);

      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        const nextAlt = document.hidden ? showingAlt : !showingAlt;
        if (!document.hidden) {
          // Now and then the face turning into view gets a solid accent.
          // Only the hidden face changes, so nothing flashes.
          const bold = Math.random() < 0.2;
          setBoldFace((faces) => ({
            ...faces,
            [nextAlt ? "back" : "front"]: bold,
          }));
          setIsAltFace(nextAlt);
        }
        scheduleNext(nextAlt, false);
      }, waitMs);
    };

    scheduleNext(false, true);
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [isStatic, isSmall, editMode]);

  useEffect(() => {
    if (tile.id !== "weather") return;
    let active = true;

    const loadWeather = async () => {
      let lat = 56.708;
      let lon = -2.467;
      let name = "Montrose";

      try {
        const saved = localStorage.getItem("hios_weather_pref");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.lat && parsed?.lon) {
            lat = parsed.lat;
            lon = parsed.lon;
            name = (parsed.name || name).split(",")[0];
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
    window.addEventListener("hiosWeatherUpdated", loadWeather);
    return () => {
      active = false;
      window.removeEventListener("hiosWeatherUpdated", loadWeather);
    };
  }, [tile.id]);

  const now = new Date();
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
  // Checkout takes £5 off for every 100 points, never part of it
  const pointsWorth = `£${Math.floor(points / REDEEM_POINTS) * REDEEM_POUNDS}`;

  const cube = {
    turned: isAltFace && !editMode,
    frontBold: boldFace.front,
    backBold: boldFace.back,
  };

  if (tile.id in PIN_TILES) {
    const pin = PIN_TILES[tile.id];
    return (
      <TileFace
        icon={pin.icon}
        title={isSmall && !showSmallLabel ? undefined : pin.title}
        centred={isSmall && !showSmallLabel}
      />
    );
  }

  if (tile.id === "greeting") {
    if (isSmall) return <TileFace icon="waving_hand" centred />;
    const hrs = new Date().getHours();
    const [time, message] =
      hrs < 12
        ? ["morning", "have a good day ahead."]
        : hrs <= 17
        ? ["afternoon", "hope you have a nice afternoon."]
        : ["evening", "have a nice night."];
    const name = currentUser?.displayName?.split(" ")[0];
    return (
      <TileFace>
        <div
          className={`hios-greeting-tile ${tile.w >= 3 ? "is-wide" : ""}`}
        >
          <h2>
            good {time}
            {name ? `, ${name}` : ""}!
          </h2>
          <p>{hint && !editMode ? "hold a tile to rearrange." : message}</p>
        </div>
      </TileFace>
    );
  }

  if (tile.id === "offers") {
    const { offers, loading, error } = offerData;
    if (isSmall) return <TileFace icon="local_activity" centred />;

    const [first] = offers;
    const front = (
      <TileFace
        metric={loading || error ? "--" : offers.length}
        sub={
          loading
            ? "loading..."
            : error
            ? "couldn't load offers"
            : offers.length === 1
            ? "offer to redeem"
            : "offers to redeem"
        }
        title="Offers"
      />
    );
    if (!first) return front;

    return (
      <TileCube
        {...cube}
        front={front}
        back={
          <TileFace
            title="Latest offer"
            count={first.points !== null ? `${first.points} pts` : undefined}
          >
            <div className="hios-tile-headline">{first.title}</div>
          </TileFace>
        }
      />
    );
  }

  if (tile.id === "myUsual") {
    const { usual, loading, error } = usualData;
    if (isSmall) return <TileFace icon="local_cafe" centred />;

    if (!usual) {
      return (
        <TileFace title="my usual">
          <div className="hios-tile-sub">
            {loading
              ? "loading..."
              : error
              ? "couldn't load orders"
              : "no orders yet"}
          </div>
        </TileFace>
      );
    }

    const extra = usual.items.length - 3;

    return (
      <TileCube
        {...cube}
        front={
          <TileFace title="my usual">
            <ul className="hios-tile-list">
              {usual.items.slice(0, 3).map((line) => (
                <li key={line.lineKey}>
                  {line.qty}× {line.name}
                </li>
              ))}
              {extra > 0 && <li>+ {extra} more</li>}
            </ul>
          </TileFace>
        }
        back={
          <TileFace
            metric={`${usual.times}×`}
            sub="ordered before"
            title="tap to reorder"
          />
        }
      />
    );
  }

  if (tile.id === "weather") {
    const info = weather
      ? getWeatherDetails(weather.weathercode, weather.is_day)
      : { icon: "partly_cloudy_day", text: "loading..." };
    const temperature = weather
      ? `${Math.round(weather.temperature)}°`
      : "--";

    if (isSmall) return <TileFace icon={info.icon} centred />;

    return (
      <TileCube
        {...cube}
        front={
          <TileFace title={locationName}>
            <div className="hios-tile-top-row">
              <div>
                <div className="hios-tile-metric">{temperature}</div>
                <div className="hios-tile-sub">{info.text}</div>
              </div>
              <span
                className="material-symbols-sharp hios-tile-weather-icon"
                aria-hidden="true"
              >
                {info.icon}
              </span>
            </div>
          </TileFace>
        }
        back={
          <TileFace
            metric={weather ? weather.windspeed : "--"}
            unit="km/h"
            sub={`wind · ${info.text}`}
            title={`${locationName} weather`}
            count={weather ? temperature : undefined}
          />
        }
      />
    );
  }

  if (tile.id === "pointsBalance") {
    if (isSmall) return <TileFace icon="stars" centred />;

    return (
      <TileCube
        {...cube}
        front={
          <TileFace
            metric={points}
            unit="pts"
            sub={`${pointsWorth} off at hicafe™`}
            title="HiRewards"
            count={pointsWorth}
          />
        }
        back={
          <TileFace
            metric={pointsWorth}
            sub={`off, £${REDEEM_POUNDS} an order`}
            title="HiCafe™"
            count={`${points} pts`}
          />
        }
      />
    );
  }

  if (tile.id === "calendar") {
    const { events, loading, error } = bookingData;
    const todayKey = dateKey(now);
    const next = events[0];

    if (isSmall) {
      return (
        <div className="hios-tile-static is-centred">
          <div className="hios-tile-metric">{dayNum}</div>
          {events.some((e) => isOnDay(e, todayKey)) && (
            <span className="hios-cal-mark" />
          )}
        </div>
      );
    }

    const nothing = loading
      ? "loading..."
      : error
      ? "couldn't load bookings"
      : "no bookings coming up";

    const front = (
      <TileFace
        // On the wide tile the next booking takes the footer, to save a line
        title={
          showWeekStrip && next
            ? `${next.title} · ${whenLabel(next)} · ${next.status}`
            : "calendar"
        }
        count={next && !showWeekStrip ? next.status : undefined}
      >
        <div style={{ width: "100%" }}>
          <div className="hios-tile-top-row" style={{ alignItems: "baseline" }}>
            <div className="hios-tile-metric">{dayNum}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "var(--text-body)" }}>{weekday}</div>
              {showWeekStrip && (
                <div className="hios-tile-sub" style={{ marginTop: 0 }}>
                  {monthYear}
                </div>
              )}
            </div>
          </div>

          {showWeekStrip && (
            <div className="hios-cal-strip">
              {weekStrip.map((d) => (
                <div
                  key={d.key}
                  className={`hios-cal-day ${d.isToday ? "is-today" : ""}`}
                >
                  <span>{d.label}</span>
                  <strong>{d.day}</strong>
                  <span
                    className="hios-cal-mark"
                    style={{
                      visibility: events.some((e) => isOnDay(e, d.key))
                        ? "visible"
                        : "hidden",
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {!next && <div className="hios-tile-sub">{nothing}</div>}
          {next && !showWeekStrip && (
            <>
              <div className="hios-cal-next">
                <strong>{next.title}</strong>
              </div>
              <div className="hios-cal-next">{whenLabel(next)}</div>
            </>
          )}
        </div>
      </TileFace>
    );

    // Only turns over when there is more than the front already shows
    if (events.length < 2) return front;

    return (
      <TileCube
        {...cube}
        front={front}
        back={
          <TileFace title="coming up" count={events.length}>
            <ul className="hios-tile-list">
              {events.slice(0, 3).map((e) => (
                <li key={e.id}>
                  {whenLabel({ ...e, time: "" })} · {e.title}
                </li>
              ))}
            </ul>
          </TileFace>
        }
      />
    );
  }

  if (tile.id === "rewardsCode") {
    if (isSmall) {
      return (
        <div className="hios-tile-static is-centred">
          <span
            className="material-symbols-sharp hios-tile-icon"
            aria-hidden="true"
          >
            qr_code_2
          </span>
        </div>
      );
    }

    return (
      <TileCube
        {...cube}
        front={
          <TileFace title="member pass">
            <span
              className="material-symbols-sharp hios-tile-icon"
              aria-hidden="true"
            >
              qr_code_2
            </span>
          </TileFace>
        }
        back={
          <TileFace title="member id">
            <div style={{ margin: "auto 0" }}>
              <div className="hios-tile-code">{membershipCode}</div>
              <div className="hios-tile-sub">tap to scan qr code</div>
            </div>
          </TileFace>
        }
      />
    );
  }

  return null;
}
