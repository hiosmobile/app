// The weather for the current place, kept in step wherever it's shown
import { useCallback, useEffect, useState } from "react";
import { PLACE_CHANGED, currentPlace, fetchForecast, lookAgain } from "./weather";

const STALE_MS = 15 * 60 * 1000;

export function useWeather(enabled = true) {
  const [place, setPlace] = useState(currentPlace);
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const update = () => setPlace(currentPlace());
    // An installed app can stay open for days, and travel in that time
    const onShow = () => {
      if (document.visibilityState !== "visible") return;
      lookAgain();
      setResult((r) => {
        if (r && Date.now() - r.at > STALE_MS) setAttempt((n) => n + 1);
        return r;
      });
    };
    lookAgain();
    window.addEventListener(PLACE_CHANGED, update);
    document.addEventListener("visibilitychange", onShow);
    return () => {
      window.removeEventListener(PLACE_CHANGED, update);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fetchForecast(place)
      .then((forecast) => active && setResult({ place, forecast, at: Date.now() }))
      .catch((err) => {
        console.error("Couldn't load the weather:", err);
        if (active) setResult({ place, failed: true, at: 0 });
      });
    return () => {
      active = false;
    };
  }, [enabled, place, attempt]);

  const retry = useCallback(() => {
    setResult(null);
    setAttempt((n) => n + 1);
  }, []);

  // Never show one place's weather under another's name
  const mine = result?.place === place ? result : null;
  return {
    place,
    forecast: mine?.forecast || null,
    failed: Boolean(mine?.failed),
    retry,
  };
}
