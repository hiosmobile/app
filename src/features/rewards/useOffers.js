import { useEffect, useState } from "react";
import { readUser } from "../../shared/userDb";
import { useAuth } from "../../shared/AuthContext";
import { fetchOffersByLabel, hasOfferEnded } from "./offers";
import { usedIds } from "./rewardsDb";

let cache = null; // { at, promise }

function loadActiveOffers() {
  if (!cache || Date.now() - cache.at > 5 * 60 * 1000) {
    const promise = fetchOffersByLabel("active-offer");
    cache = { at: Date.now(), promise };
    promise.catch(() => {
      cache = null;
    });
  }
  return cache.promise;
}

// Offers the signed-in user can still redeem
export function useOffers(enabled = true) {
  const { currentUser } = useAuth();
  const [state, setState] = useState({ offers: [], loading: true, error: false });

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    const load = async () => {
      try {
        const [all, data] = await Promise.all([
          loadActiveOffers(),
          currentUser?.uid
            ? readUser(currentUser.uid)
            : Promise.resolve(null),
        ]);
        const redeemed = new Set(usedIds(data || {}));
        const offers = all.filter(
          (offer) => !redeemed.has(offer.id) && !hasOfferEnded(offer)
        );
        if (active) setState({ offers, loading: false, error: false });
      } catch (err) {
        console.error("Failed to load offers:", err);
        if (active) setState({ offers: [], loading: false, error: true });
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [enabled, currentUser]);

  return state;
}
