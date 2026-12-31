// Sums and names for the Highland Cafe basket

// 100 points takes £5 off, once per order
export const REDEEM_POINTS = 100;
export const REDEEM_POUNDS = 5;

export const pounds = (amount) => `£${amount.toFixed(2)}`;

// The same dish with the same options shares a line in the basket
export const lineKeyFor = (item, variant, choices = [], addons = []) =>
  JSON.stringify({
    id: item.id,
    v: variant?.id || null,
    c: [...choices].sort(),
    a: addons.map((addon) => addon.id).sort(),
  });

export const lineExtras = (line) =>
  [
    line.variantLabel,
    ...(line.choices || []),
    ...(line.addons || []).map((addon) => addon.name.replace(/^\+\s*/, "")),
  ].filter(Boolean);

// How a line is written on the kitchen's copy
export const lineText = (line) => {
  const extras = [
    line.variantLabel,
    ...(line.choices || []),
    ...(line.addons || []).map((addon) => addon.name),
  ].filter(Boolean);
  return `${line.qty}x ${line.name}${extras.length ? ` (${extras.join(", ")})` : ""}`;
};

export function basketTotals(cart, points = 0, usePoints = false) {
  const subtotal = Number(
    cart.reduce((sum, line) => sum + line.unitPrice * line.qty, 0).toFixed(2)
  );
  const canRedeem = points >= REDEEM_POINTS && subtotal >= REDEEM_POUNDS;
  const discount = canRedeem && usePoints ? REDEEM_POUNDS : 0;
  const total = Number((subtotal - discount).toFixed(2));
  return {
    count: cart.reduce((sum, line) => sum + line.qty, 0),
    subtotal,
    canRedeem,
    discount,
    total,
    earns: cart.length > 0 ? Math.max(10, Math.round(total * 2)) : 0,
  };
}
