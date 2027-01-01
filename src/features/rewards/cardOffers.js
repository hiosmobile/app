// src/features/rewards/cardOffers.js
// Offers stay on the member pass for a day, or until the offer itself ends
const DAY_MS = 24 * 60 * 60 * 1000;

// Older entries have no cardExpiresAt, so count a day from when they were added
const endsAt = (offer) =>
  offer.cardExpiresAt
    ? Date.parse(offer.cardExpiresAt)
    : (offer.redeemedAt ? Date.parse(offer.redeemedAt) : 0) + DAY_MS;

export const offersOnCard = (offers, nowMs) =>
  (Array.isArray(offers) ? offers : []).filter((offer) => endsAt(offer) > nowMs);

export function timeLeft(offer, nowMs) {
  const totalMins = Math.floor(Math.max(0, endsAt(offer) - nowMs) / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return hours > 0
    ? `expires in ${hours}h ${mins}m`
    : `expires in ${Math.max(1, mins)}m`;
}
