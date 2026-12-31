// src/hooks/useOffers.js
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../AuthContext";
import { fetchOffersByLabel, parseOfferExpiryMs } from "../services/offers";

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
        const [all, snap] = await Promise.all([
          loadActiveOffers(),
          currentUser?.uid
            ? getDoc(doc(db, "users", currentUser.uid))
            : Promise.resolve(null),
        ]);
        const data = snap?.exists() ? snap.data() : {};
        const redeemed = new Set(
          data.redeemedOfferIds ||
            (data.redeemedOffers || []).map((o) => o.id)
        );
        const offers = all.filter((offer) => {
          const expiry = parseOfferExpiryMs(offer.expiryInfo);
          return !redeemed.has(offer.id) && (!expiry || expiry > Date.now());
        });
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
