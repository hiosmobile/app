import { describe, expect, it } from "vitest";
import { dayAfter, isPast, longDate, nightsBetween, todayIso } from "./dates";

describe("form dates", () => {
  const now = new Date(2026, 11, 31, 23, 5);

  it("uses the local day", () => {
    expect(todayIso(now)).toBe("2026-12-31");
    expect(todayIso(new Date(2026, 6, 1, 0, 30))).toBe("2026-07-01");
  });

  it("knows what's already gone", () => {
    expect(isPast("2026-12-30", "23:59", now)).toBe(true);
    expect(isPast("2026-12-31", "23:00", now)).toBe(true);
    expect(isPast("2026-12-31", "23:30", now)).toBe(false);
    expect(isPast("2027-01-01", "08:00", now)).toBe(false);
  });

  it("steps over month and year ends", () => {
    expect(dayAfter("2026-12-31")).toBe("2027-01-01");
    expect(dayAfter("")).toBe("");
    expect(nightsBetween("2026-12-30", "2027-01-02")).toBe(3);
  });

  it("writes dates out", () => {
    expect(longDate("2026-12-31").replace(",", "")).toBe("thursday 31 december");
  });
});
