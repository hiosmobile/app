import { describe, expect, it } from "vitest";
import { offersOnCard, timeLeft } from "./cardOffers";

const now = Date.parse("2026-12-31T12:00:00Z");

describe("offers on the member pass", () => {
  it("drops the ones that have run out", () => {
    const offers = [
      { id: "live", cardExpiresAt: "2026-12-31T13:00:00Z" },
      { id: "gone", cardExpiresAt: "2026-12-31T11:00:00Z" },
    ];
    expect(offersOnCard(offers, now).map((o) => o.id)).toEqual(["live"]);
  });

  it("gives older entries a day from when they were added", () => {
    const offers = [
      { id: "today", redeemedAt: "2026-12-31T09:00:00Z" },
      { id: "lastWeek", redeemedAt: "2026-12-24T09:00:00Z" },
      { id: "undated" },
    ];
    expect(offersOnCard(offers, now).map((o) => o.id)).toEqual(["today"]);
  });

  it("copes with a profile that has none", () => {
    expect(offersOnCard(undefined, now)).toEqual([]);
  });

  it("says how long is left", () => {
    expect(timeLeft({ cardExpiresAt: "2026-12-31T14:05:00Z" }, now)).toBe("expires in 2h 5m");
    expect(timeLeft({ cardExpiresAt: "2026-12-31T12:00:20Z" }, now)).toBe("expires in 1m");
  });
});
