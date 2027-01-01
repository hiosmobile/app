import { describe, expect, it } from "vitest";
import { basketTotals, lineKeyFor, lineText } from "./cart";

const line = (unitPrice, qty = 1, more = {}) => ({ name: "Toast", unitPrice, qty, ...more });

describe("basket", () => {
  it("adds up without rounding slips", () => {
    expect(basketTotals([line(0.1), line(0.2)]).subtotal).toBe(0.3);
    expect(basketTotals([line(8.5, 2)])).toMatchObject({ count: 2, total: 17, earns: 34 });
  });

  it("takes £5 off only when it's asked for and allowed", () => {
    expect(basketTotals([line(20)], 100, true)).toMatchObject({ discount: 5, total: 15, earns: 30 });
    expect(basketTotals([line(20)], 100, false).discount).toBe(0);
    expect(basketTotals([line(20)], 99, true).discount).toBe(0);
    expect(basketTotals([line(4)], 500, true).discount).toBe(0);
  });

  it("earns at least 10 points, but nothing for an empty basket", () => {
    expect(basketTotals([line(1)]).earns).toBe(10);
    expect(basketTotals([]).earns).toBe(0);
  });

  it("treats the same options as the same line, in any order", () => {
    const item = { id: "x" };
    expect(lineKeyFor(item, null, ["a", "b"])).toBe(lineKeyFor(item, null, ["b", "a"]));
    expect(lineKeyFor(item, { id: "large" })).not.toBe(lineKeyFor(item, null));
  });

  it("writes lines for the kitchen", () => {
    expect(lineText(line(2, 2, { variantLabel: "Large", addons: [{ name: "+ jam" }] }))).toBe(
      "2x Toast (Large, + jam)"
    );
  });
});
