// Points, and the offers on someone's card. Both are kept in users/{uid}.
import { arrayUnion, doc, increment, runTransaction } from "firebase/firestore";
import { db } from "../../shared/firebase";
import { readUser, saveUser } from "../../shared/userDb";
import { hasOfferEnded, parseOfferExpiryMs } from "./offers";

export const STARTING_POINTS = 50;
const DAY_MS = 24 * 60 * 60 * 1000;

// Problems worth explaining, as opposed to the connection dropping
export class RedeemError extends Error {}

export const usedIds = (data) =>
  data.redeemedOfferIds || (data.redeemedOffers || []).map((o) => o.id);

// New members may not have a saved balance yet, so they start from 50 here too
export const pointsIn = (data) => Number(data?.rewardPoints ?? STARTING_POINTS);

export const readPoints = async (uid) => pointsIn(await readUser(uid));

export function addPoints(uid, change) {
  const userRef = doc(db, "users", uid);
  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRef);
    transaction.set(userRef, { rewardPoints: pointsIn(snap.data()) + change }, { merge: true });
  });
}

// Gives a new member their points and code, if they're missing
export async function setUpRewards(uid, data, membershipCode) {
  const updates = {};
  if (data.rewardPoints === undefined) updates.rewardPoints = STARTING_POINTS;
  if (!data.membershipCode) updates.membershipCode = membershipCode;
  if (Object.keys(updates).length > 0) await saveUser(uid, updates);
}

// Checks the saved balance, so two devices can't spend the same points
export function redeem(uid, offer) {
  const userRef = doc(db, "users", uid);
  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRef);
    const data = snap.data() || {};
    const balance = Number(data.rewardPoints ?? 0);

    if (hasOfferEnded(offer)) {
      throw new RedeemError("this offer has just ended.");
    }
    if (usedIds(data).includes(offer.id)) {
      throw new RedeemError("you've already had this offer.");
    }
    if (balance < offer.points) {
      throw new RedeemError(
        `you need ${offer.points - balance} more points for this offer.`
      );
    }

    const now = Date.now();
    const offerEnds = parseOfferExpiryMs(offer.expiryInfo) ?? Infinity;

    transaction.update(userRef, {
      rewardPoints: increment(-offer.points),
      redeemedOfferIds: arrayUnion(offer.id),
      redeemedOffers: arrayUnion({
        id: offer.id,
        title: offer.title,
        points: offer.points,
        expiryInfo: offer.expiryInfo,
        redeemedAt: new Date(now).toISOString(),
        cardExpiresAt: new Date(Math.min(now + DAY_MS, offerEnds)).toISOString(),
      }),
    });
  });
}
