// Everything to do with getting the weather, shared by the page, the
// dashboard card and the live tile
const PLACE_KEY = "hios_weather_pref";
export const PLACE_CHANGED = "hiosWeatherUpdated";
const DEFAULT_PLACE = { lat: 56.462, lon: -2.9707, name: "Dundee" };

export function describe(code, isDay = true) {
  if (code === 0) return { icon: isDay ? "light_mode" : "dark_mode", text: "clear sky" };
  if (code === 1 || code === 2) {
    return {
      icon: isDay ? "partly_cloudy_day" : "partly_cloudy_night",
      text: code === 1 ? "mostly clear" : "partly cloudy",
    };
  }
  if (code === 3) return { icon: "cloud", text: "overcast" };
  if (code === 45 || code === 48) return { icon: "foggy", text: "fog" };
  if (code >= 51 && code <= 57) return { icon: "rainy", text: "drizzle" };
  if (code >= 61 && code <= 67) return { icon: "rainy", text: "rain" };
  if (code >= 71 && code <= 77) return { icon: "cloudy_snowing", text: "snow" };
  if (code >= 80 && code <= 82) return { icon: "rainy", text: "rain showers" };
  if (code === 85 || code === 86) return { icon: "cloudy_snowing", text: "snow showers" };
  if (code >= 95 && code <= 99) return { icon: "thunderstorm", text: "thunderstorms" };
  return { icon: "cloud", text: "cloudy" };
}

const DIRECTIONS = [
  "north", "north east", "east", "south east",
  "south", "south west", "west", "north west",
];
export const windFrom = (degrees) => DIRECTIONS[Math.round(degrees / 45) % 8];

// Rounds without ever giving "-0"
export const degrees = (value) =>
  Number.isFinite(value) ? `${Math.round(value) || 0}°` : "--";

// The place to show, or null if there isn't one yet. `follow` means it came
// from the device's location, and should be looked up again.
export function savedPlace() {
  try {
    const place = JSON.parse(localStorage.getItem(PLACE_KEY));
    if (!place?.lat || !place?.lon) return null;
    // Places saved before HiMaterial 9 have the country on the end
    const name = place.name?.split(",")[0] || "your location";
    // They also kept the first location found as if it had been chosen. Those
    // were saved as numbers, and places from a search as text.
    const follow = place.follow ?? typeof place.lat === "number";
    return { lat: place.lat, lon: place.lon, name, follow };
  } catch {
    return null;
  }
}

export const currentPlace = () => savedPlace() || DEFAULT_PLACE;

export function savePlace({ lat, lon, name, follow = false }) {
  localStorage.setItem(PLACE_KEY, JSON.stringify({ lat, lon, name, follow }));
  window.dispatchEvent(new Event(PLACE_CHANGED));
}

async function getJson(url, params) {
  const res = await fetch(`${url}?${new URLSearchParams(params)}`);
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res.json();
}

// Turns the reply into one object per hour and per day. Times are the local
// time of the place itself, as "2027-01-01T16:00".
export function shapeForecast({ current, hourly, daily }) {
  const thisHour = current.time.slice(0, 13);
  return {
    now: {
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      wind: Math.round(current.wind_speed_10m),
      windFrom: windFrom(current.wind_direction_10m),
      ...describe(current.weather_code, current.is_day),
    },
    hours: hourly.time
      .map((time, i) => ({
        time,
        temperature: hourly.temperature_2m[i],
        rain: hourly.precipitation_probability[i],
        ...describe(hourly.weather_code[i], hourly.is_day[i]),
      }))
      .filter((hour) => hour.time.slice(0, 13) >= thisHour)
      .slice(0, 24),
    days: daily.time.map((date, i) => ({
      date,
      high: daily.temperature_2m_max[i],
      low: daily.temperature_2m_min[i],
      rain: daily.precipitation_probability_max[i],
      uv: daily.uv_index_max[i],
      sunrise: daily.sunrise[i]?.slice(11),
      sunset: daily.sunset[i]?.slice(11),
      ...describe(daily.weather_code[i]),
    })),
  };
}

export const fetchForecast = async ({ lat, lon }) =>
  shapeForecast(
    await getJson("https://api.open-meteo.com/v1/forecast", {
      latitude: lat,
      longitude: lon,
      current:
        "temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m,wind_direction_10m",
      hourly: "temperature_2m,precipitation_probability,weather_code,is_day",
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset",
      timezone: "auto",
    })
  );

export async function searchPlaces(name) {
  const { results = [] } = await getJson(
    "https://geocoding-api.open-meteo.com/v1/search",
    { name, count: 6, language: "en" }
  );
  return results.map((place) => ({
    id: place.id,
    lat: place.latitude,
    lon: place.longitude,
    name: place.name,
    area: [...new Set([place.admin2, place.admin1, place.country])]
      .filter((part) => part && part !== place.name)
      .join(", "),
  }));
}

// Where the device is. Fails if they say no, or it can't be found.
export async function findMe() {
  const { coords } = await new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject(new Error("No location on this device"));
    else navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15000 });
  });
  const place = { lat: coords.latitude, lon: coords.longitude, name: "your location" };
  try {
    const { address } = await getJson("https://nominatim.openstreetmap.org/reverse", {
      lat: place.lat,
      lon: place.lon,
      format: "json",
    });
    place.name = address.city || address.town || address.village || place.name;
  } catch {
    // The weather only needs the position, so the name can go without
  }
  return place;
}

// Checks where a device that follows its location is now
const LOOK_EVERY_MS = 10 * 60 * 1000;
let lastLook = 0;

export async function lookAgain() {
  const fixed = () => savedPlace()?.follow === false;
  if (fixed() || Date.now() - lastLook < LOOK_EVERY_MS) return;
  lastLook = Date.now();
  try {
    const found = await findMe();
    // They may have picked somewhere while this was looking
    if (!fixed()) savePlace({ ...found, follow: true });
  } catch {
    // Keep the last place it knew
  }
}
