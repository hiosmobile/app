// The signed in user's upcoming bookings, from every booking collection, kept
// up to date so an approval shows without reloading.
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../shared/firebase";
import { useAuth } from "../../shared/AuthContext";

// Local calendar date as YYYY-MM-DD, the format the date inputs save
export const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || "");

const SOURCES = {
  restaurant_bookings: {
    title: "table",
    icon: "table_restaurant",
    to: "/restaurant/hicafe",
  },
  breakfast_checkin: {
    title: "breakfast",
    icon: "egg_alt",
    to: "/restaurant/breakfast",
  },
  hotel_bookings: {
    title: "hotel stay",
    icon: "bed",
    to: "/hotelactivities",
  },
  hotel_checkin: {
    title: "check-in",
    icon: "key",
    to: "/hotelactivities",
    state: { initialTab: "checkin" },
  },
};

function toEvent(name, id, data) {
  const date = data.startDate || data.dateBooked || data.date;
  if (!isDate(date) || data.status === "denied" || data.status === "completed") {
    return null;
  }
  return {
    ...SOURCES[name],
    id: `${name}/${id}`,
    date,
    end: isDate(data.endDate) ? data.endDate : date,
    time: data.timeBooked || data.time || "",
    place: data.branch || data.location || data.restaurant || "",
    status: data.status === "approved" ? "approved" : "waiting",
  };
}

export const isOnDay = (event, key) => event.date <= key && key <= event.end;

// "today", "tomorrow" or "sat 2 jan", with the time when there is one
export function whenLabel(event, now = new Date()) {
  const today = dateKey(now);
  const tomorrow = dateKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  );
  const [y, m, d] = event.date.split("-").map(Number);
  const day = isOnDay(event, today)
    ? "today"
    : event.date === tomorrow
      ? "tomorrow"
      : new Date(y, m - 1, d)
          .toLocaleDateString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
          })
          .replace(",", "")
          .toLowerCase();
  return event.time ? `${day}, ${event.time}` : day;
}

export function useBookings(enabled = true) {
  const { currentUser } = useAuth();
  const email = currentUser?.email;
  const [results, setResults] = useState({});

  useEffect(() => {
    if (!enabled || !email) return;
    const stops = Object.keys(SOURCES).map((name) =>
      onSnapshot(
        query(collection(db, name), where("email", "==", email)),
        (snapshot) => {
          const events = [];
          snapshot.forEach((doc) => {
            const event = toEvent(name, doc.id, doc.data());
            if (event) events.push(event);
          });
          setResults((all) => ({ ...all, [name]: { email, events } }));
        },
        (err) => {
          console.error(`Failed to load ${name}:`, err);
          setResults((all) => ({
            ...all,
            [name]: { email, events: [], error: true },
          }));
        }
      )
    );
    return () => stops.forEach((stop) => stop());
  }, [enabled, email]);

  // Ignore anything left over from a different account
  const mine = Object.values(results).filter((r) => r.email === email);
  const today = dateKey(new Date());
  const events = mine
    .flatMap((r) => r.events)
    .filter((e) => e.end >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  return {
    events,
    loading: Boolean(enabled && email) && mine.length < Object.keys(SOURCES).length,
    error: mine.some((r) => r.error),
  };
}
