// src/components/Widgets.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  RippleButton,
  InfoBubble,
  WidgetCard,
  MenuActionBtn,
  JoinedList,
  ActionButton,
} from "./HiMaterial";
import { useOffers } from "../src/hooks/useOffers";
import { useUsualOrder } from "../src/hooks/useUsualOrder";
import { offersOnCard, timeLeft } from "../src/features/rewards/cardOffers";
import { useMemberQr } from "../src/hooks/useMemberQr";
import { useWeather } from "../src/features/weather/useWeather";
import { degrees } from "../src/features/weather/weather";
import { useAuth } from "../src/AuthContext";
import { db } from "../src/firebase";
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";

// =========================================
// 1. REWARDS CODE WIDGET
// =========================================
// `onOpen` adds a button for the full-screen pass
export function RewardsCodeWidget({
  code,
  redeemedOffers,
  className = "",
  onOpen,
}) {
  const { currentUser } = useAuth();
  const [resolvedCode, setResolvedCode] = useState(
    code || currentUser?.uid?.slice(0, 10).toUpperCase() || ""
  );
  const qr = useMemberQr(resolvedCode);
  const [resolvedOffers, setResolvedOffers] = useState(redeemedOffers || []);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (code) setResolvedCode(code);
    if (redeemedOffers !== undefined) setResolvedOffers(redeemedOffers);
  }, [code, redeemedOffers]);

  useEffect(() => {
    if ((code && redeemedOffers !== undefined) || !currentUser?.uid) return;

    const loadPass = async () => {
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

        if (!data.membershipCode) {
          await setDoc(userRef, { membershipCode: userCode }, { merge: true });
        }

        setResolvedCode(userCode);
        setResolvedOffers(userOffers);
      } catch (err) {
        console.error("Error loading the member pass:", err);
      }
    };

    loadPass();
  }, [code, redeemedOffers, currentUser]);

  const activeCardOffers = offersOnCard(resolvedOffers, nowMs);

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
              fontSize: "var(--text-title)",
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
              fontSize: "var(--text-small)",
              fontWeight: "600",
              textTransform: "lowercase",
              color: "var(--primary)",
            }}
          >
            {activeCardOffers.length > 0 &&
              `${activeCardOffers.length} on your card`}
          </span>
        </div>

        <div
          className="d-flex flex-column align-items-center justify-content-center"
          style={{
            backgroundColor: "var(--primaryContainer)",
            padding: "16px",
            borderRadius: "0px",
          }}
        >
          <img
            src={qr || undefined}
            alt="Rewards QR Code"
            className="img-fluid"
            style={{
              width: "100%",
              maxWidth: "160px",
              aspectRatio: "1",
              imageRendering: "pixelated",
              borderRadius: "0px",
              backgroundColor: "#ffffff",
            }}
          />
          <span
            className="mt-2 text-center"
            style={{
              fontSize: "var(--text-body)",
              fontWeight: "600",
              color: "var(--onPrimaryContainer)",
              letterSpacing: "2px",
              fontStyle: "italic",
            }}
          >
            {resolvedCode}
          </span>
        </div>

        {onOpen && (
          <MenuActionBtn
            icon="fullscreen"
            text="show full screen"
            className="full m-0 mt-1"
            onClick={onOpen}
          />
        )}

        {/* Visual InfoBubble stack showing offers currently added to the card */}
        <div className="mt-3 text-start">
          {activeCardOffers.length === 0 ? (
            <p className="m-0" style={{ fontSize: "var(--text-body)", opacity: 0.8 }}>
              scan this when you visit. offers you add show up here.
            </p>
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
                  <span className="fw-semibold">
                    {timeLeft(offer, nowMs)}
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
// `points` can be null while it loads. `nextOffer` is the next one to save for.
export function PointsBalanceWidget({
  points,
  nextOffer = null,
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

  const loadedPoints = points !== undefined ? points : internalPoints;
  const isLoaded = loadedPoints !== null;
  const currentPoints = loadedPoints ?? 0;

  // Checkout takes £5 off for 100 points, once per order
  const canSpend = currentPoints >= 100;
  const targetGoal =
    nextOffer?.points > currentPoints ? nextOffer.points : canSpend ? null : 100;
  const progressPercentage = targetGoal
    ? Math.min((currentPoints / targetGoal) * 100, 100)
    : 0;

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
              fontSize: "var(--text-title)",
              fontWeight: "300",
              color: "var(--onBackground)",
              letterSpacing: "-0.5px",
              textTransform: "lowercase",
              textAlign: "left",
            }}
          >
            hirewards balance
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
                "color-mix(in srgb, var(--onSurface) 7%, transparent)",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <i
              className="material-symbols-sharp"
              style={{
                fontSize: "var(--icon)",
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
                  fontSize: "var(--text-number)",
                  fontWeight: "200",
                  color: "var(--onBackground)",
                  display: "block",
                  lineHeight: "1",
                  letterSpacing: "-1px",
                }}
              >
                {isLoaded ? currentPoints : "–"}
                <span style={{ fontSize: "var(--text-body)", opacity: 0.55, fontWeight: "300" }}>
                  {" "}pts
                </span>
              </span>
              <span
                style={{
                  fontSize: "var(--text-small)",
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

          {/* Right Tile: what the points are good for */}
          <div
            className="joinRight"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--onSurface) 7%, transparent)",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <i
              className="material-symbols-sharp"
              style={{
                fontSize: "var(--icon)",
                color: "var(--primary)",
                alignSelf: "flex-end",
                fontWeight: "200",
              }}
            >
              {canSpend ? "redeem" : "trending_up"}
            </i>
            <div className="text-start mt-2">
              <span
                style={{
                  fontSize: "var(--text-number)",
                  fontWeight: "200",
                  color: "var(--onBackground)",
                  display: "block",
                  lineHeight: "1",
                  letterSpacing: "-1px",
                }}
              >
                {canSpend ? (
                  "£5"
                ) : (
                  <>
                    {isLoaded ? 100 - currentPoints : "–"}
                    <span style={{ fontSize: "var(--text-body)", opacity: 0.55, fontWeight: "300" }}>
                      {" "}pts
                    </span>
                  </>
                )}
              </span>
              <span
                style={{
                  fontSize: "var(--text-small)",
                  fontWeight: "600",
                  textTransform: "lowercase",
                  color: "var(--onBackground)",
                  opacity: 0.8,
                  marginTop: "6px",
                  display: "block",
                }}
              >
                {canSpend ? "off your next order" : "until £5 off"}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar, only when there's something to save for */}
        <div>
          {targetGoal && (
            <div
              style={{
                height: "6px",
                width: "100%",
                backgroundColor: "color-mix(in srgb, var(--onSurface) 7%, transparent)",
                borderRadius: "0px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progressPercentage}%`,
                  height: "100%",
                  backgroundColor: "var(--primary)",
                  borderRadius: "0px",
                  transition: "width 0.4s ease",
                }}
              />
            </div>
          )}
          <div
            className="d-flex justify-content-between align-items-center gap-3 mt-2"
            style={{
              fontSize: "var(--text-small)",
              color: "var(--onBackground)",
              opacity: 0.75,
              fontWeight: "500",
              textTransform: "lowercase",
            }}
          >
            {targetGoal ? (
              <>
                <span>
                  {isLoaded ? currentPoints : "–"} / {targetGoal} pts
                </span>
                <span className="text-end">
                  {targetGoal === nextOffer?.points
                    ? `next: ${nextOffer.title}`
                    : "earn 2 pts per £1 at hicafe™"}
                </span>
              </>
            ) : (
              <span>tick “use” in your basket to spend 100 pts</span>
            )}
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
        <span style={{ fontSize: "var(--text-title)", fontWeight: "300", color: "var(--onBackground)", letterSpacing: "-0.5px", textTransform: "lowercase", marginBottom: "16px", textAlign: "left" }}>
          rewards progress
        </span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px", flexGrow: 1 }}>
          <div className="joinLeft" style={{ backgroundColor: "color-mix(in srgb, var(--onSurface) 7%, transparent)", padding: "12px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <i className="material-symbols-sharp" style={{ color: "var(--onBackground)", alignSelf: "flex-end", fontWeight: "200" }}>local_cafe</i>
            <div className="text-start mt-3">
              <span style={{ fontSize: "var(--text-number)", fontWeight: "200", color: "var(--onBackground)", display: "block", lineHeight: "1" }}>
                4<span style={{ fontSize: "var(--text-title)", opacity: 0.5 }}>/10</span>
              </span>
              <span style={{ fontSize: "var(--text-small)", fontWeight: "600", textTransform: "lowercase", color: "var(--onBackground)", marginTop: "4px", display: "block" }}>hicafe™</span>
            </div>
          </div>
          <div className="joinRight" style={{ backgroundColor: "color-mix(in srgb, var(--onSurface) 7%, transparent)", padding: "12px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <i className="material-symbols-sharp" style={{ color: "var(--onBackground)", alignSelf: "flex-end", fontWeight: "200" }}>hotel</i>
            <div className="text-start mt-3">
              <span style={{ fontSize: "var(--text-number)", fontWeight: "200", color: "var(--onBackground)", display: "block", lineHeight: "1" }}>
                6<span style={{ fontSize: "var(--text-title)", opacity: 0.5 }}>/20</span>
              </span>
              <span style={{ fontSize: "var(--text-small)", fontWeight: "600", textTransform: "lowercase", color: "var(--onBackground)", marginTop: "4px", display: "block" }}>web&b stays</span>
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
// The dashboard card; tapping it opens the full weather page
export function WeatherWidget({ className = "" }) {
  const { place, forecast, failed } = useWeather();
  const now = forecast?.now;
  const wrapperClass = `w-100 h-100 text-start d-flex flex-column ${className}`.trim();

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
            fontSize: "var(--text-title)",
            fontWeight: "300",
            color: "var(--onBackground)",
            letterSpacing: "-0.5px",
            textTransform: "lowercase",
            position: "relative",
            zIndex: 2,
          }}
        >
          {place.name}
        </span>
      </div>

      {failed && (
        <div
          className="mt-2"
          style={{
            color: "var(--error)",
            fontSize: "var(--text-note)",
            zIndex: 2,
            position: "relative",
          }}
        >
          The weather didn't load.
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
        {!now && !failed ? (
          <i
            className="material-symbols-sharp"
            style={{
              animation: "pulse 1.5s infinite",
              fontSize: "var(--icon)",
              color: "var(--onBackground)",
            }}
          >
            sync
          </i>
        ) : now ? (
          <div className="d-flex justify-content-between align-items-end w-100">
            <div className="d-flex flex-column text-start">
              <span
                style={{
                  fontSize: "var(--text-display)",
                  fontWeight: "200",
                  lineHeight: "0.9",
                  color: "var(--onBackground)",
                  letterSpacing: "-2px",
                }}
              >
                {degrees(now.temperature)}C
              </span>
              <div
                className="d-flex flex-column mt-2"
                style={{ color: "var(--onBackground)" }}
              >
                <span style={{ fontSize: "var(--text-body)", fontWeight: "400" }}>
                  {now.text}
                </span>
                <span style={{ fontSize: "var(--text-note)", opacity: 0.8 }}>
                  wind: {now.wind} km/h
                </span>
              </div>
            </div>
            <i
              className="material-symbols-sharp"
              style={{
                fontSize: "var(--icon-tile)",
                color: "var(--onBackground)",
                fontVariationSettings: "'FILL' 1, 'wght' 400, 'opsz' 20",
                lineHeight: "0.9",
              }}
            >
              {now.icon}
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
        <span style={{ color: "var(--onBackground)", fontSize: isExpanded ? "var(--text-number)" : "var(--text-control)", fontWeight: "200", letterSpacing: "-1px" }}>
          {monthNames[month]} {year}
        </span>
        <div className="d-flex gap-1">
          <button className="joinLeft" onClick={(e) => { e.stopPropagation(); setCurrentDate(new Date(year, month - 1, 1)); }} style={{ background: "transparent", border: "1px solid var(--onBackground)", color: "var(--onBackground)", cursor: "pointer", padding: "4px", display: "flex" }}>
            <span className="material-symbols-sharp" style={{ fontSize: "var(--icon)", fontWeight: "200" }}>arrow_back</span>
          </button>
          <button className="joinRight" onClick={(e) => { e.stopPropagation(); setCurrentDate(new Date(year, month + 1, 1)); }} style={{ background: "transparent", border: "1px solid var(--onBackground)", color: "var(--onBackground)", cursor: "pointer", padding: "4px", display: "flex" }}>
            <span className="material-symbols-sharp" style={{ fontSize: "var(--icon)", fontWeight: "200" }}>arrow_forward</span>
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "2px", textAlign: "center", color: "var(--onBackground)", fontSize: isExpanded ? "var(--text-body)" : "var(--text-small)", fontWeight: "600", textTransform: "lowercase" }}>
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
                borderRadius: "0px",
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "flex-end",
                padding: "8px",
                backgroundColor: isToday ? "var(--primary)" : day ? "color-mix(in srgb, var(--onSurface) 7%, transparent)" : "transparent",
                color: isToday ? "var(--onPrimary)" : "var(--onBackground)",
                fontWeight: isToday ? "600" : "300",
                fontSize: isExpanded ? "var(--text-control)" : "var(--text-body)",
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
// 5. OFFERS WIDGET
// =========================================
export function OffersWidget({ className = "" }) {
  const navigate = useNavigate();
  const { offers, loading, error } = useOffers();

  return (
    <WidgetCard
      title="offers"
      badge={offers.length > 0 ? `${offers.length} available` : null}
      className={className}
    >
      {offers.length === 0 ? (
        <InfoBubble icon="local_activity" className="full m-0 mb-2">
          {loading
            ? "loading offers..."
            : error
            ? "offers couldn't be loaded."
            : "no offers to redeem right now."}
        </InfoBubble>
      ) : (
        <div className="mb-2">
          <JoinedList>
            {offers.slice(0, 3).map((offer) => (
              <InfoBubble key={offer.id} icon="local_activity" title={offer.title}>
                {offer.points !== null && `${offer.points} points · `}
                expires: {offer.expiryInfo}
              </InfoBubble>
            ))}
          </JoinedList>
        </div>
      )}
      <ActionButton onClick={() => navigate("/hirewards")}>
        view and redeem
      </ActionButton>
    </WidgetCard>
  );
}

// =========================================
// 6. MY USUAL WIDGET
// =========================================
export function UsualWidget({ className = "" }) {
  const navigate = useNavigate();
  const { usual, loading, error } = useUsualOrder();

  // Fills the basket only; the order is still checked and sent by the user
  const addToBasket = () => {
    localStorage.setItem("hicafe_cart", JSON.stringify(usual.items));
    navigate("/restaurant/hicafe", { state: { initialTab: "order" } });
  };

  return (
    <WidgetCard
      title="my usual"
      badge={usual ? `ordered ${usual.times}×` : null}
      className={className}
    >
      {!usual ? (
        <InfoBubble icon="local_cafe" className="full m-0 mb-2">
          {loading
            ? "finding your usual..."
            : error
            ? "your orders couldn't be loaded."
            : "your most frequent hicafe™ order will appear here."}
        </InfoBubble>
      ) : (
        <>
          <div className="mb-2">
            <JoinedList>
              {usual.items.map((line) => (
                <InfoBubble
                  key={line.lineKey}
                  icon={line.isDrink ? "local_cafe" : "restaurant"}
                  title={`${line.qty}× ${line.name}`}
                >
                  {line.variantLabel}
                </InfoBubble>
              ))}
            </JoinedList>
          </div>
          <p className="small opacity-75 mb-2">this replaces your current basket.</p>
        </>
      )}
      <ActionButton
        onClick={usual ? addToBasket : () => navigate("/restaurant/hicafe")}
      >
        {usual ? "add to basket" : "browse the menu"}
      </ActionButton>
    </WidgetCard>
  );
}
