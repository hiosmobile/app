// Changes someone's HiRewards balance
import { doc, runTransaction } from "firebase/firestore";
import { db } from "../../shared/firebase";

export const STARTING_POINTS = 50;

// New members may not have a saved balance yet, so they start from 50 here too
export function addPoints(uid, change) {
  const userRef = doc(db, "users", uid);
  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRef);
    const balance = Number(snap.data()?.rewardPoints ?? STARTING_POINTS);
    transaction.set(userRef, { rewardPoints: balance + change }, { merge: true });
  });
}
