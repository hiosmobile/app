// Shares a chosen weather place between devices. A device that follows its
// own location keeps that to itself, and is never changed by the others.
import { useEffect } from "react";
import { saveUser, watchUser } from "../../shared/userDb";
import { useAuth } from "../../shared/AuthContext";
import { isSynced, useSynced } from "../../shared/sync/syncPrefs";
import { savePlace, savedPlace } from "./weather";

export function usePlaceSync() {
  const { currentUser } = useAuth();
  const uid = currentUser?.uid;
  const [on] = useSynced("weather");

  useEffect(() => {
    if (!uid || !on) return;
    return watchUser(
      uid,
      (data) => {
        const shared = data.weatherPlace;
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
  saveUser(uid, { weatherPlace: { lat, lon, name } }).catch(
    (err) => console.error("Couldn't save the weather place:", err)
  );
}
