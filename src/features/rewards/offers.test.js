import { describe, expect, it } from "vitest";
import { describeOfferEnd, hasOfferEnded, parseOfferExpiryMs } from "./offers";

const at = (...args) => new Date(...args).getTime();
const offer = (expiryInfo) => ({ expiryInfo });

describe("offer dates", () => {
  it("reads UK dates with a time", () => {
    expect(parseOfferExpiryMs("31/12/2026 23:59")).toBe(at(2026, 11, 31, 23, 59, 59, 999));
    expect(parseOfferExpiryMs("07/08/2025 12:00")).toBe(at(2025, 7, 7, 12, 0, 59, 999));
  });

  it("doesn't swap the day and month", () => {
    expect(parseOfferExpiryMs("05/01/2027 23:59")).toBe(at(2027, 0, 5, 23, 59, 59, 999));
  });

  it("lasts all day when there's no time", () => {
    expect(parseOfferExpiryMs("05/01/2027")).toBe(at(2027, 0, 5, 23, 59, 59, 999));
    expect(parseOfferExpiryMs("2027-01-05")).toBe(at(2027, 0, 5, 23, 59, 59, 999));
  });

  it("copes with no date", () => {
    expect(parseOfferExpiryMs("No expiry information.")).toBe(null);
    expect(hasOfferEnded(offer("No expiry information."))).toBe(false);
  });

  it("ends when it says it does", () => {
    const o = offer("31/12/2026 23:59");
    expect(hasOfferEnded(o, at(2026, 11, 31, 23, 58))).toBe(false);
    expect(hasOfferEnded(o, at(2027, 0, 1))).toBe(true);
  });

  it("describes the end in words", () => {
    const now = at(2026, 11, 31, 15, 0);
    expect(describeOfferEnd(offer("31/12/2026 23:59"), now)).toBe("ends today");
    expect(describeOfferEnd(offer("01/01/2027 09:00"), now)).toBe("ends tomorrow");
    expect(describeOfferEnd(offer("03/01/2027"), now)).toBe("ends in 3 days");
    expect(describeOfferEnd(offer("14/02/2027"), now)).toBe("ends 14 february 2027");
  });
});
