// The points someone has, and what they're good for
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../../design/HiMaterial";
import { useAuth } from "../../../shared/AuthContext";
import { watchUser } from "../../../shared/userDb";
import { pointsIn } from "../../rewards/rewardsDb";

const BalanceTile = ({ className, icon, number, unit, label }) => (
  <div
    className={className}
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
      {icon}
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
        {number}
        {unit && (
          <span style={{ fontSize: "var(--text-body)", opacity: 0.55, fontWeight: "300" }}>
            {" "}{unit}
          </span>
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
        {label}
      </span>
    </div>
  </div>
);

// `points` can be null while it loads. `nextOffer` is the next one to save for.
export default function PointsBalanceWidget({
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
    return watchUser(
      currentUser.uid,
      (data) => setInternalPoints(pointsIn(data)),
      (err) => {
        console.error("Error listening to points in PointsBalanceWidget:", err);
        setInternalPoints(0);
      }
    );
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
          <BalanceTile
            className="joinLeft"
            icon="stars"
            number={isLoaded ? currentPoints : "–"}
            unit="pts"
            label="available points"
          />
          {canSpend ? (
            <BalanceTile
              className="joinRight"
              icon="redeem"
              number="£5"
              label="off your next order"
            />
          ) : (
            <BalanceTile
              className="joinRight"
              icon="trending_up"
              number={isLoaded ? 100 - currentPoints : "–"}
              unit="pts"
              label="until £5 off"
            />
          )}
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
