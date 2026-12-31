// src/pages/MemberPass.jsx
// The member pass on its own, big enough to scan from across the counter.
import React, { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../AuthContext";
import { useMemberQr } from "../hooks/useMemberQr";
import { offersOnCard, timeLeft } from "../features/rewards/cardOffers";
import "../features/liveTiles/openTile.css";
import "./memberPass.css";

// Stops the screen dimming while someone queues, where the device allows it
function useKeepAwake() {
  useEffect(() => {
    let lock = null;
    let closed = false;
    const ask = async () => {
      if (document.hidden) return;
      try {
        const next = await navigator.wakeLock?.request("screen");
        if (closed) next?.release();
        else lock = next;
      } catch {
        // Low battery or not supported: the screen just dims as usual
      }
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", ask);
      lock?.release();
    };
  }, []);
}

export default function MemberPass() {
  const { currentUser } = useAuth();
  const uid = currentUser?.uid;

  const [profile, setProfile] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useKeepAwake();

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      doc(db, "users", uid),
      (snap) => setProfile(snap.exists() ? snap.data() : {}),
      (err) => console.error("Error loading the member pass:", err)
    );
  }, [uid]);

  const code = profile?.membershipCode || uid?.slice(0, 10).toUpperCase() || "";
  const qr = useMemberQr(code);
  const offers = offersOnCard(profile?.redeemedOffers, nowMs);

  return (
    <main className="hios-pass">
      <div className="hios-pass-body">
        <div className="hios-pass-code">
          <div className="hios-pass-qr">
            {qr && <img src={qr} alt={`QR code for member ${code}`} />}
          </div>
          <p>{code}</p>
        </div>

        <div className="hios-pass-info">
          {currentUser?.displayName && <h2>{currentUser.displayName}</h2>}
          {profile?.rewardPoints !== undefined && (
            <p>{profile.rewardPoints} points</p>
          )}
          {offers.length > 0 && (
            <ul>
              {offers.map((offer) => (
                <li key={offer.id}>
                  <strong>{offer.title}</strong>
                  <span>{timeLeft(offer, nowMs)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
