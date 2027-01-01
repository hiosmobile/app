// Month view that marks the days with bookings. Tap a day to see what's on it.
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, ProgressDots, Row } from "../../design/HiMaterial";
import {
  dateKey,
  isOnDay,
  useBookings,
  whenLabel,
} from "./useBookings";
import "./bookingsCalendar.css";

const DAY_NAMES = ["su", "mo", "tu", "we", "th", "fr", "sa"];

export default function BookingsCalendar() {
  const navigate = useNavigate();
  const { events, loading, error } = useBookings();
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = useState(null);

  const year = month.getFullYear();
  const index = month.getMonth();
  const blanks = month.getDay();
  const days = new Date(year, index + 1, 0).getDate();
  const today = dateKey(new Date());
  const monthName = month
    .toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    .toLowerCase();

  const shown = selected ? events.filter((e) => isOnDay(e, selected)) : events;

  const step = (by) => {
    setMonth(new Date(year, index + by, 1));
    setSelected(null);
  };

  return (
    <Row className="g-1 hios-bookings">
      <Col size={12} md={6}>
        <Card className="joinTop metro-anim-list-item delay-1">
          <div className="hios-bookings-bar">
            <h3>{monthName}</h3>
            <button type="button" aria-label="Previous month" onClick={() => step(-1)}>
              <span className="material-symbols-sharp" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button type="button" aria-label="Next month" onClick={() => step(1)}>
              <span className="material-symbols-sharp" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>

          <div className="hios-bookings-grid">
            {DAY_NAMES.map((name) => (
              <span key={name} className="hios-bookings-weekday">
                {name}
              </span>
            ))}
            {Array.from({ length: blanks }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const date = new Date(year, index, i + 1);
              const key = dateKey(date);
              const booked = events.some((e) => isOnDay(e, key));
              return (
                <button
                  key={key}
                  type="button"
                  className={`hios-bookings-day ${key === today ? "is-today" : ""}`}
                  aria-pressed={selected === key}
                  aria-label={`${date.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                  })}${booked ? ", has a booking" : ""}`}
                  onClick={() => setSelected(selected === key ? null : key)}
                >
                  {i + 1}
                  {booked && <span className="hios-bookings-mark" />}
                </button>
              );
            })}
          </div>

        </Card>
      </Col>
      <Col size={12} md={6}>
        <Card className="joinBottom metro-anim-list-item delay-2">
          <h4>{selected ? "on this day" : "coming up"}</h4>
          {error && <p>Some bookings couldn't be loaded.</p>}
          {loading ? (
            <ProgressDots label="Loading your bookings" />
          ) : shown.length === 0 ? (
            <p>{selected ? "Nothing booked." : "No bookings coming up."}</p>
          ) : (
            <ul className="hios-bookings-list">
              {shown.map((event) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => navigate(event.to, { state: event.state })}
                  >
                    <span className="material-symbols-sharp" aria-hidden="true">
                      {event.icon}
                    </span>
                    <span className="hios-bookings-info">
                      <strong>{event.title}</strong>
                      <span>
                        {[whenLabel(event), event.place].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className={`hios-bookings-status is-${event.status}`}>
                      {event.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </Col>
    </Row>
  );
}
