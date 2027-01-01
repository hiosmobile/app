// A calendar for one month at a time
import { useState } from "react";

export default function DateWidget({ className = "", isExpanded = false }) {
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
