import { degrees } from "../../weather/weather";
import { useWeather } from "../../weather/useWeather";

// The dashboard card; tapping it opens the full weather page
export default function WeatherWidget({ className = "" }) {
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
