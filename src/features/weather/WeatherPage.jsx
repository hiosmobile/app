// The full weather page: today, the week ahead, and choosing the place
import React, { useState } from "react";
import {
  Card,
  Col,
  InfoBubble,
  MenuActionBtn,
  Pivot,
  ProgressDots,
  Row,
} from "../../../components/HiMaterial";
import { Field, Fields, FormError, SubmitBtn } from "../../../components/forms/FormKit";
import { useAuth } from "../../AuthContext";
import { choosePlace } from "./placeSync";
import { degrees, findMe, savePlace, searchPlaces } from "./weather";
import { useWeather } from "./useWeather";
import "./weather.css";

const Icon = ({ name }) => (
  <span className="material-symbols-sharp" aria-hidden="true">
    {name}
  </span>
);

// Midday, so the date is right in every timezone
const dayName = (date, options) =>
  new Date(`${date}T12:00`).toLocaleDateString("en-GB", options);

function Fact({ label, value, unit, note }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <strong>
          {value}
          {unit && <small> {unit}</small>}
        </strong>
        {note}
      </dd>
    </div>
  );
}

const uvWord = (uv) =>
  uv < 3 ? "low" : uv < 6 ? "moderate" : uv < 8 ? "high" : "very high";

function Today({ place, forecast }) {
  const { now, hours, days } = forecast;
  const today = days[0];
  const temperatures = hours.map((hour) => hour.temperature);
  const coldest = Math.min(...temperatures);
  const range = Math.max(...temperatures) - coldest || 1;

  return (
    <Row className="g-1">
      <Col size={12} md={6}>
        <Card className="joinMiddle hios-weather-now metro-anim-list-item delay-2">
          <h2>{place.name}</h2>
          <div className="hios-weather-big">
            <span>{degrees(now.temperature)}</span>
            <Icon name={now.icon} />
          </div>
          <p className="hios-weather-sky">{now.text}</p>
          <p>
            feels like {degrees(now.feelsLike)} · high {degrees(today.high)} · low{" "}
            {degrees(today.low)}
          </p>
        </Card>
      </Col>

      <Col size={12} md={6}>
        <Card className="joinMiddle metro-anim-list-item delay-3">
          <dl className="hios-weather-facts">
            <Fact label="wind" value={now.wind} unit="km/h" note={`from the ${now.windFrom}`} />
            <Fact label="rain or snow" value={today.rain ?? "--"} unit="%" note="chance today" />
            <Fact label="humidity" value={now.humidity} unit="%" note="right now" />
            <Fact label="uv" value={Math.round(today.uv)} note={uvWord(today.uv)} />
            <Fact label="sunrise" value={today.sunrise || "--"} />
            <Fact label="sunset" value={today.sunset || "--"} />
          </dl>
        </Card>
      </Col>

      <Col size={12}>
        <Card className="joinBottom metro-anim-list-item delay-4">
          <h3>next 24 hours</h3>
          <ol className="hios-weather-hours" tabIndex={0} aria-label="Next 24 hours">
            {hours.map((hour, i) => (
              <li key={hour.time}>
                <span>{degrees(hour.temperature)}</span>
                <span
                  className="hios-weather-bar"
                  style={{ height: `${12 + ((hour.temperature - coldest) / range) * 68}px` }}
                />
                <span title={hour.text}>
                  <Icon name={hour.icon} />
                  <span className="visually-hidden">{hour.text}</span>
                </span>
                <small>{hour.rain ?? 0}%</small>
                <strong>{i === 0 ? "now" : hour.time.slice(11)}</strong>
              </li>
            ))}
          </ol>
          <p className="hios-weather-key">The bars show temperature. % is the chance of rain or snow.</p>
        </Card>
      </Col>
    </Row>
  );
}

function Week({ days }) {
  const coldest = Math.min(...days.map((day) => day.low));
  const range = Math.max(...days.map((day) => day.high)) - coldest || 1;

  return (
    <Card className="joinBottom metro-anim-list-item delay-2">
      <ol className="hios-weather-week">
        {days.map((day, i) => (
          <li key={day.date}>
            <Icon name={day.icon} />
            <div className="hios-weather-day">
              <strong>{i === 0 ? "today" : dayName(day.date, { weekday: "long" })}</strong>
              <span>
                {day.text} · {day.rain ?? 0}% rain or snow
              </span>
            </div>
            <span className="hios-weather-low">
              <span className="visually-hidden">low </span>
              {degrees(day.low)}
            </span>
            <span className="hios-weather-range" aria-hidden="true">
              <span
                style={{
                  left: `${((day.low - coldest) / range) * 100}%`,
                  width: `${((day.high - day.low) / range) * 100}%`,
                }}
              />
            </span>
            <span className="hios-weather-high">
              <span className="visually-hidden">high </span>
              {degrees(day.high)}
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function Place({ following, onChosen }) {
  const { currentUser } = useAuth();
  const [name, setName] = useState("");
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const choose = (place) => {
    choosePlace(place, currentUser?.uid);
    onChosen();
  };

  const run = async (what, problem, task) => {
    setBusy(what);
    setError("");
    try {
      await task();
    } catch (err) {
      console.error(problem, err);
      setError(problem);
    } finally {
      setBusy("");
    }
  };

  const search = (e) => {
    e.preventDefault();
    setResults([]);
    run("search", "That search didn't work. Check your connection and try again.", async () => {
      const found = await searchPlaces(name.trim());
      setResults(found);
      if (!found.length) setError("No places found. Check the spelling, or try a bigger town nearby.");
    });
  };

  const locate = () =>
    run("locate", "Couldn't find where you are. Allow location, or search instead.", async () => {
      savePlace({ ...(await findMe()), follow: true });
      onChosen();
    });

  return (
    <Card className="joinBottom metro-anim-list-item delay-2">
      <MenuActionBtn
        icon="my_location"
        text={
          busy === "locate"
            ? "Finding you..."
            : following
              ? "Following your location"
              : "Follow my location"
        }
        onClick={locate}
        disabled={!!busy}
      />
      <p className="hios-weather-key">
        {following
          ? "This device checks where it is each time you open the app."
          : "This device stays on the place you chose, wherever it goes."}
      </p>
      <form onSubmit={search} className="mt-4">
        <Fields title="Or search for a place">
          <Field label="town or city" value={name} onChange={setName} autoComplete="off" />
        </Fields>
        <FormError>{error}</FormError>
        <SubmitBtn
          sending={busy === "search"}
          sendingText="Searching..."
          text="Search"
          disabled={!!busy}
        />
      </form>

      {results.length > 0 && (
        <ul className="hios-weather-places">
          {results.map((place) => (
            <li key={place.id}>
              <button type="button" onClick={() => choose(place)}>
                <strong>{place.name}</strong>
                <span>{place.area}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="hios-weather-key">
        Weather from <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>.
        Place names from Open-Meteo and{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          OpenStreetMap
        </a>.
      </p>
    </Card>
  );
}

export default function WeatherPage() {
  const [tab, setTab] = useState("today");
  const { place, forecast, failed, retry } = useWeather();

  const tabs = [
    {
      id: "today",
      label: "Today",
      description: forecast
        ? dayName(forecast.days[0].date, { weekday: "long", day: "numeric", month: "long" })
        : "The weather right now",
    },
    { id: "week", label: "This week", description: `The next seven days in ${place.name}` },
    { id: "place", label: "Place", description: place.follow ? `Following you, now in ${place.name}` : `Showing ${place.name}` },
  ];

  return (
    <main className="container mt-4 mb-5 hios-weather">
      <Pivot
        tabs={tabs}
        value={tab}
        onChange={setTab}
        className="joinTop metro-anim-list-item delay-1"
      >
        {tab === "place" ? (
          <Place following={place.follow} onChosen={() => setTab("today")} />
        ) : failed ? (
          <Card className="joinBottom">
            <InfoBubble icon="cloud_off" title="The weather didn't load.">
              Check your connection and try again.
            </InfoBubble>
            <MenuActionBtn icon="refresh" text="Try again" onClick={retry} className="mt-2" />
          </Card>
        ) : !forecast ? (
          <Card className="joinBottom">
            <ProgressDots label="Loading the weather" />
          </Card>
        ) : tab === "week" ? (
          <Week days={forecast.days} />
        ) : (
          <Today place={place} forecast={forecast} />
        )}
      </Pivot>
    </main>
  );
}
