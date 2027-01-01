// Shares a chosen weather place between devices. A device that follows its
// own location keeps that to itself, and is never changed by the others.
import { useEffect } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../../shared/firebase";
import { useAuth } from "../../shared/AuthContext";
import { isSynced, useSynced } from "../../shared/sync/syncPrefs";
import { savePlace, savedPlace } from "./weather";

export function usePlaceSync() {
  const { currentUser } = useAuth();
  const uid = currentUser?.uid;
  const [on] = useSynced("weather");

  useEffect(() => {
    if (!uid || !on) return;
    return onSnapshot(
      doc(db, "users", uid),
      (snap) => {
        const shared = snap.data()?.weatherPlace;
        const mine = savedPlace();
        if (!shared?.lat || !shared?.lon || mine?.follow) return;
        if (mine?.lat === shared.lat && mine?.lon === shared.lon) return;
        savePlace(shared);
      },
      (err) => console.error("Couldn't load the weather place:", err)
    );
  }, [uid, on]);
}

export function choosePlace({ lat, lon, name }, uid) {
  savePlace({ lat, lon, name });
  if (!uid || !isSynced("weather")) return;
  setDoc(doc(db, "users", uid), { weatherPlace: { lat, lon, name } }, { merge: true }).catch(
    (err) => console.error("Couldn't save the weather place:", err)
  );
}
