import { describe as group, it, expect, beforeEach } from "vitest";
import { currentPlace, degrees, describe, savePlace, savedPlace, shapeForecast, windFrom } from "./weather";

group("describe", () => {
  it("uses a moon at night", () => {
    expect(describe(0, 1).icon).toBe("light_mode");
    expect(describe(0, 0).icon).toBe("dark_mode");
  });
  it("covers every code the service sends", () => {
    const codes = [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];
    codes.forEach((code) => expect(describe(code).text).not.toBe("cloudy"));
  });
});

group("small helpers", () => {
  it("names the wind, going all the way round", () => {
    expect(windFrom(265)).toBe("west");
    expect(windFrom(359)).toBe("north");
  });
  it("never shows minus zero", () => {
    expect(degrees(-0.4)).toBe("0°");
    expect(degrees(-3.6)).toBe("-4°");
    expect(degrees(undefined)).toBe("--");
  });
});

group("saved place", () => {
  beforeEach(() => localStorage.clear());
  it("falls back when nothing usable is saved", () => {
    expect(savedPlace()).toBe(null);
    localStorage.setItem("hios_weather_pref", "not json");
    expect(currentPlace().name).toBe("Dundee");
  });
  it("still reads places saved by the old widget", () => {
    localStorage.setItem("hios_weather_pref", '{"lat":"55.95","lon":"-3.19","name":"Edinburgh, United Kingdom"}');
    expect(currentPlace()).toMatchObject({ name: "Edinburgh", follow: false });
  });
  it("looks again on devices that were stuck on the first place they found", () => {
    localStorage.setItem("hios_weather_pref", '{"lat":54.78,"lon":-2.1,"name":"Rookhope"}');
    expect(savedPlace().follow).toBe(true);
  });
  it("keeps a chosen place fixed", () => {
    savePlace({ lat: 55.95, lon: -3.19, name: "Edinburgh" });
    expect(savedPlace().follow).toBe(false);
  });
});

group("shapeForecast", () => {
  it("starts at the current hour and stops after 24", () => {
    const time = Array.from({ length: 48 }, (_, i) =>
      `2027-01-0${1 + Math.floor(i / 24)}T${String(i % 24).padStart(2, "0")}:00`
    );
    const fill = (value) => time.map(() => value);
    const { hours } = shapeForecast({
      current: { time: "2027-01-01T16:45", weather_code: 3, wind_speed_10m: 9.7, wind_direction_10m: 90 },
      hourly: { time, temperature_2m: fill(4), precipitation_probability: fill(10), weather_code: fill(3), is_day: fill(1) },
      daily: {
        time: [], temperature_2m_max: [], temperature_2m_min: [], precipitation_probability_max: [],
        uv_index_max: [], sunrise: [], sunset: [], weather_code: [],
      },
    });
    expect(hours[0].time).toBe("2027-01-01T16:00");
    expect(hours).toHaveLength(24);
    expect(hours[23].time).toBe("2027-01-02T15:00");
  });
});
