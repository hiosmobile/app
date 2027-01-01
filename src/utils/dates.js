// Dates as forms use them: "2026-12-31", in the user's own time zone
const pad = (n) => String(n).padStart(2, "0");

export const todayIso = (now = new Date()) =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export const timeNow = (now = new Date()) =>
  `${pad(now.getHours())}:${pad(now.getMinutes())}`;

export const isPast = (date, time, now = new Date()) =>
  date < todayIso(now) || (date === todayIso(now) && time < timeNow(now));

// "thursday 31 december"
export const longDate = (iso) =>
  new Date(`${iso}T12:00`)
    .toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
    .toLowerCase();

export const dayAfter = (iso) => {
  if (!iso) return "";
  const date = new Date(`${iso}T12:00`);
  date.setDate(date.getDate() + 1);
  return todayIso(date);
};

export const nightsBetween = (from, to) =>
  Math.round((new Date(to) - new Date(from)) / 86400000);

// "sat 2 jan", with the year if it isn't this one
export const shortDate = (iso, now = new Date()) => {
  const date = new Date(`${iso}T12:00`);
  if (Number.isNaN(date.getTime())) return iso || "";
  return date
    .toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      ...(date.getFullYear() !== now.getFullYear() && { year: "numeric" }),
    })
    .replace(",", "")
    .toLowerCase();
};
