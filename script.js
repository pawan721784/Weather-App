// =====================================================================
// Weather App
// Uses the free Open-Meteo API (https://open-meteo.com/).
// It needs NO API key, so the app works as soon as you open it.
//
// How it works:
//   1. The user types a city name.
//   2. We ask Open-Meteo's *geocoding* API for that city's latitude/longitude.
//   3. We ask Open-Meteo's *forecast* API for the weather at those coordinates.
//   4. We put the results on the page.
// =====================================================================

// ---------- API addresses ----------

// Turns a city name into coordinates (latitude & longitude)
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

// Gives the weather for a pair of coordinates
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// ---------- Grab the HTML elements we need ----------
// We look each one up once and keep it in a variable, so we don't search
// the page again every time we want to change it.

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const locationBtn = document.getElementById("locationBtn");
const unitToggle = document.getElementById("unitToggle");
const statusEl = document.getElementById("status");

const currentSection = document.getElementById("current");
const forecastSection = document.getElementById("forecastSection");

const placeEl = document.getElementById("place");
const localTimeEl = document.getElementById("localTime");
const iconEl = document.getElementById("icon");
const tempEl = document.getElementById("temp");
const descriptionEl = document.getElementById("description");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const pressureEl = document.getElementById("pressure");
const sunriseEl = document.getElementById("sunrise");
const sunsetEl = document.getElementById("sunset");
const forecastList = document.getElementById("forecast");

// ---------- App state (things we need to remember) ----------

// true = show Fahrenheit and mph, false = show Celsius and km/h
let useFahrenheit = false;

// The last place we looked up. We keep it so that when the user switches
// °C/°F we can fetch the same place again in the new units.
// Shape: { name: "London, England, United Kingdom", latitude: 51.5, longitude: -0.12 }
let lastPlace = null;

// ---------- Weather codes ----------
// Open-Meteo describes the sky with a number called a "WMO weather code".
// This table turns each number into readable text and an emoji icon.
// (Codes come from the Open-Meteo docs.)
const WEATHER_CODES = {
  0: { text: "Clear sky", day: "☀️", night: "🌙" },
  1: { text: "Mainly clear", day: "🌤️", night: "🌙" },
  2: { text: "Partly cloudy", day: "⛅", night: "☁️" },
  3: { text: "Overcast", day: "☁️", night: "☁️" },
  45: { text: "Fog", day: "🌫️", night: "🌫️" },
  48: { text: "Freezing fog", day: "🌫️", night: "🌫️" },
  51: { text: "Light drizzle", day: "🌦️", night: "🌧️" },
  53: { text: "Drizzle", day: "🌦️", night: "🌧️" },
  55: { text: "Heavy drizzle", day: "🌧️", night: "🌧️" },
  56: { text: "Light freezing drizzle", day: "🌧️", night: "🌧️" },
  57: { text: "Freezing drizzle", day: "🌧️", night: "🌧️" },
  61: { text: "Light rain", day: "🌦️", night: "🌧️" },
  63: { text: "Rain", day: "🌧️", night: "🌧️" },
  65: { text: "Heavy rain", day: "🌧️", night: "🌧️" },
  66: { text: "Light freezing rain", day: "🌧️", night: "🌧️" },
  67: { text: "Freezing rain", day: "🌧️", night: "🌧️" },
  71: { text: "Light snow", day: "🌨️", night: "🌨️" },
  73: { text: "Snow", day: "🌨️", night: "🌨️" },
  75: { text: "Heavy snow", day: "❄️", night: "❄️" },
  77: { text: "Snow grains", day: "🌨️", night: "🌨️" },
  80: { text: "Light showers", day: "🌦️", night: "🌧️" },
  81: { text: "Showers", day: "🌧️", night: "🌧️" },
  82: { text: "Violent showers", day: "⛈️", night: "⛈️" },
  85: { text: "Light snow showers", day: "🌨️", night: "🌨️" },
  86: { text: "Snow showers", day: "❄️", night: "❄️" },
  95: { text: "Thunderstorm", day: "⛈️", night: "⛈️" },
  96: { text: "Thunderstorm with hail", day: "⛈️", night: "⛈️" },
  99: { text: "Severe thunderstorm with hail", day: "⛈️", night: "⛈️" },
};

// Returns { text, icon } for a weather code.
// isDay decides whether we show a sun or a moon style icon.
function describeWeather(code, isDay = true) {
  // If we ever get a code that isn't in the table, fall back to a safe default
  const info = WEATHER_CODES[code] || { text: "Unknown", day: "🌡️", night: "🌡️" };
  return { text: info.text, icon: isDay ? info.day : info.night };
}

// ---------- Small helpers ----------

// Shows a message under the search bar. isError = true makes it red.
function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

// The temperature symbol for the current unit
function tempUnit() {
  return useFahrenheit ? "°F" : "°C";
}

// The wind speed unit for the current unit setting
function windUnit() {
  return useFahrenheit ? "mph" : "km/h";
}

// Turns "2026-12-21T07:45" into "7:45 AM".
// We read the hours and minutes straight from the text, because Open-Meteo
// already gives us the time in the *city's* time zone. If we used new Date()
// the browser would shift it into *your* time zone instead.
function formatTime(isoString) {
  const timePart = isoString.split("T")[1]; // "07:45"
  let [hours, minutes] = timePart.split(":").map(Number);
  const amPm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12; // 0 -> 12, 13 -> 1, etc.
  return `${hours}:${String(minutes).padStart(2, "0")} ${amPm}`;
}

// Turns "2026-12-21" into "Mon", "Tue", ...
// We build the date from its parts so the browser's time zone can't move it
// to the previous day.
function formatDay(dateString, index) {
  if (index === 0) return "Today";
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day); // months start at 0 in JS
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

// Turns "2026-12-21T10:15" into "Monday, 21 December · 10:15 AM"
function formatLocalDateTime(isoString) {
  const [datePart] = isoString.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const dateText = date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return `${dateText} · ${formatTime(isoString)}`;
}

// ---------- Step 1: city name -> coordinates ----------

async function findCity(cityName) {
  // encodeURIComponent makes names like "São Paulo" safe to put in a URL
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not reach the location service.");
  }

  const data = await response.json();

  // If nothing matched, Open-Meteo leaves out the "results" list
  if (!data.results || data.results.length === 0) {
    throw new Error(`No city found called "${cityName}".`);
  }

  const city = data.results[0];

  // Build a readable name like "Paris, Île-de-France, France",
  // skipping any part that is missing
  const name = [city.name, city.admin1, city.country].filter(Boolean).join(", ");

  return { name, latitude: city.latitude, longitude: city.longitude };
}

// ---------- Step 2: coordinates -> weather ----------

async function getWeather(latitude, longitude) {
  // URLSearchParams builds the "?a=1&b=2" part of the URL for us
  const params = new URLSearchParams({
    latitude,
    longitude,
    // Values for right now
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,pressure_msl",
    // Values for each of the next days
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
    // "auto" = give us times in the city's own time zone
    timezone: "auto",
    forecast_days: 7,
    temperature_unit: useFahrenheit ? "fahrenheit" : "celsius",
    wind_speed_unit: useFahrenheit ? "mph" : "kmh",
  });

  console.log(`${FORECAST_URL}?${params}`);

  const response = await fetch(`${FORECAST_URL}?${params}`);
  if (!response.ok) {
    throw new Error("Could not load the weather. Please try again.");
  }
  return response.json();
}

// ---------- Step 3: put the weather on the page ----------

function showWeather(placeName, data) {
  const current = data.current;
  const daily = data.daily;
  const isDay = current.is_day === 1;
  const weather = describeWeather(current.weather_code, isDay);

  // Switch the page background between day and night colours
  document.body.classList.toggle("night", !isDay);

  // Current conditions
  placeEl.textContent = placeName;
  localTimeEl.textContent = formatLocalDateTime(current.time);
  iconEl.textContent = weather.icon;
  tempEl.textContent = `${Math.round(current.temperature_2m)}${tempUnit()}`;
  descriptionEl.textContent = weather.text;

  // Detail boxes
  feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}${tempUnit()}`;
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  windEl.textContent = `${Math.round(current.wind_speed_10m)} ${windUnit()}`;
  pressureEl.textContent = `${Math.round(current.pressure_msl)} hPa`;
  sunriseEl.textContent = formatTime(daily.sunrise[0]); // [0] = today
  sunsetEl.textContent = formatTime(daily.sunset[0]);

  // Forecast: clear the old list, then add one <li> per day.
  // The daily values come as parallel lists: daily.time[i], daily.weather_code[i], ...
  forecastList.innerHTML = "";
  daily.time.forEach((date, i) => {
    const dayWeather = describeWeather(daily.weather_code[i], true);
    const max = Math.round(daily.temperature_2m_max[i]);
    const min = Math.round(daily.temperature_2m_min[i]);

    const li = document.createElement("li");
    li.innerHTML = `
      <span class="day">${formatDay(date, i)}</span>
      <span class="day-icon" title="${dayWeather.text}">${dayWeather.icon}</span>
      <span class="range">${max}°<span class="min">${min}°</span></span>
    `;
    forecastList.appendChild(li);
  });

  // Reveal the sections that were hidden at the start
  currentSection.classList.remove("hidden");
  forecastSection.classList.remove("hidden");
}

// ---------- Load weather for a place and handle loading / errors ----------

async function loadPlace(place) {
  setStatus("Loading weather...");
  try {
    const data = await getWeather(place.latitude, place.longitude);
    lastPlace = place; // remember it for the °C/°F toggle
    showWeather(place.name, data);
    setStatus(""); // clear the "Loading..." message
  } catch (error) {
    setStatus(error.message, true);
  }
}

// ---------- Event: user searches for a city ----------

searchForm.addEventListener("submit", async (event) => {
  // A form normally reloads the page when submitted; stop that
  event.preventDefault();

  const cityName = cityInput.value.trim();
  if (!cityName) return;

  setStatus("Searching...");
  try {
    const place = await findCity(cityName);
    await loadPlace(place);
  } catch (error) {
    // fetch() itself fails (TypeError) when there is no internet connection
    const message =
      error instanceof TypeError ? "Network error. Check your internet connection." : error.message;
    setStatus(message, true);
  }
});

// ---------- Event: user clicks the 📍 "use my location" button ----------

locationBtn.addEventListener("click", () => {
  // Some older browsers don't support location at all
  if (!navigator.geolocation) {
    setStatus("Your browser does not support location.", true);
    return;
  }

  setStatus("Finding your location...");

  // The browser will ask the user for permission first
  navigator.geolocation.getCurrentPosition(
    // Success: we got coordinates
    (position) => {
      loadPlace({
        name: "Your location",
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    },
    // Failure: permission denied, or location unavailable
    () => {
      setStatus("Could not get your location. Please search for a city instead.", true);
    }
  );
});

// ---------- Event: user switches between °C and °F ----------

unitToggle.addEventListener("click", () => {
  useFahrenheit = !useFahrenheit;
  unitToggle.textContent = tempUnit();

  // If we're already showing a place, reload it in the new units
  if (lastPlace) {
    loadPlace(lastPlace);
  }
});

// ---------- Start: show a default city so the page isn't empty ----------

cityInput.value = "London";
searchForm.requestSubmit();
