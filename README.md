# Weather App

A weather app that runs in your browser, written in plain **HTML, CSS and JavaScript** (no frameworks, no libraries, nothing to install).

Type a city (or use your location) and it shows the current weather plus a 7-day forecast, using live data from the free **[Open-Meteo](https://open-meteo.com/)** API.

---

## How to run it

1. Open this `weather-app` folder.
2. Double-click **`index.html`**. It opens in your web browser.
   - In VS Code you can also right-click `index.html` and choose **Open with Live Server** (if you have the Live Server extension).
3. You need an **internet connection**, because the weather data comes from Open-Meteo.

**No API key needed.** Open-Meteo is free for personal use and does not ask you to sign up, so the app works as soon as you open it.

> The 📍 "use my location" button may be blocked when the page is opened straight from a file (`file://...`). If it doesn't work, open the page with Live Server instead and allow location access when the browser asks.

---

## What's in this folder

```
weather-app/
├── index.html   # STRUCTURE: header, search bar, current weather card, forecast list
├── style.css    # LOOK: gradient background, night mode, details grid
├── script.js    # BEHAVIOUR: calls the API and fills in the page
├── PROMPT.md    # the AI prompt that was used to generate this app
└── README.md    # this file
```

| File | Job | Analogy |
|---|---|---|
| [index.html](index.html) | What is on the page | The skeleton |
| [style.css](style.css) | How it looks | The clothes |
| [script.js](script.js) | Fetches data and updates the page | The brain |

---

## Features

1. **Search any city** — type a name and press **Enter** or **Search**.
2. **Use my location (📍)** — uses your browser's location instead of a typed city.
3. **Current weather** — place name, local date and time, an emoji icon, temperature and a description such as "Partly cloudy".
4. **Details** — feels-like temperature, humidity, wind speed, air pressure, sunrise and sunset.
5. **7-day forecast** — day name, icon, and the highest / lowest temperature.
6. **°C / °F toggle** — the button in the top-right corner. Wind speed switches between km/h and mph too.
7. **Day and night themes** — the background goes dark when it is night in the city you searched.
8. **Friendly messages** — "Searching...", "Loading weather..." and red error messages when something goes wrong.
9. **London loads automatically** when the page opens, so it is never empty.

---

## The API

Open-Meteo has two separate services, and the app uses both:

| API | URL | You send | You get back |
|---|---|---|---|
| **Geocoding** | `https://geocoding-api.open-meteo.com/v1/search` | A city name, e.g. `London` | Its latitude and longitude |
| **Forecast** | `https://api.open-meteo.com/v1/forecast` | A latitude and longitude | Current weather + daily forecast |

Why two steps? The forecast API only understands **coordinates**, not city names. So the app first asks "where is London?" and then asks "what's the weather at 51.5, -0.12?".

You can try the APIs yourself by pasting these into your browser's address bar:

```
https://geocoding-api.open-meteo.com/v1/search?name=London&count=1
https://api.open-meteo.com/v1/forecast?latitude=51.5&longitude=-0.12&current=temperature_2m
```

---

## How the code works

### The big picture

```
User types "Paris" and presses Search
        │
        ▼
findCity("Paris")          ── Geocoding API ──►  { name: "Paris, Île-de-France, France",
        │                                          latitude: 48.85, longitude: 2.35 }
        ▼
loadPlace(place)           ── shows "Loading weather..."
        │
        ▼
getWeather(lat, lon)       ── Forecast API  ──►  JSON with current + daily weather
        │
        ▼
showWeather(name, data)    ── writes everything onto the page
```

The 📍 button skips `findCity()`, because the browser already gives it coordinates, and goes straight to `loadPlace()`.

### Parts of [script.js](script.js)

| Part | Lines | What it does |
|---|---|---|
| API addresses | [16-19](script.js#L16-L19) | The two Open-Meteo URLs |
| Element lookups | [25-45](script.js#L25-L45) | Finds each HTML element **once** with `getElementById` and keeps it in a variable |
| App state | [50-55](script.js#L50-L55) | `useFahrenheit` (which unit to show) and `lastPlace` (the place on screen) |
| `WEATHER_CODES` | [61-90](script.js#L61-L90) | Lookup table: weather code number → text + day/night emoji |
| Helpers | [94-151](script.js#L94-L151) | `describeWeather`, `setStatus`, `tempUnit`, `windUnit`, `formatTime`, `formatDay`, `formatLocalDateTime` |
| `findCity()` | [155-180](script.js#L155-L180) | **Step 1:** city name → coordinates |
| `getWeather()` | [184-209](script.js#L184-L209) | **Step 2:** coordinates → weather data |
| `showWeather()` | [213-259](script.js#L213-L259) | **Step 3:** puts the data on the page |
| `loadPlace()` | [263-274](script.js#L263-L274) | Runs steps 2 and 3, with loading and error messages |
| Event listeners | [278-339](script.js#L278-L339) | Search form, 📍 button, °C/°F toggle |
| Start-up | [343-344](script.js#L343-L344) | Types "London" into the box and submits the form |

### State: what the app remembers

| Variable | What it stores | Why |
|---|---|---|
| `useFahrenheit` | `true` = °F and mph, `false` = °C and km/h | Decides which units to ask the API for |
| `lastPlace` | `{ name, latitude, longitude }` of the place on screen | So the °C/°F toggle can reload the **same** place in the new unit |

### Key functions explained

**`findCity(cityName)`** builds a URL like `...search?name=Paris&count=1`, waits for the answer with `await fetch(url)`, and takes the first result. It glues the name together from the parts that exist (`city`, `region`, `country`), e.g. `"Paris, Île-de-France, France"`. If nothing matches, it throws an error: `No city found called "...".`

**`getWeather(latitude, longitude)`** uses `URLSearchParams` to build the long query string. It asks for:
- `current`: temperature, humidity, feels-like, day/night, weather code, wind, pressure
- `daily`: weather code, max/min temperature, sunrise, sunset (7 days)
- `timezone: "auto"`: return times in the **city's** time zone
- `temperature_unit` and `wind_speed_unit`: based on `useFahrenheit`

**`showWeather(placeName, data)`** writes each value into its element with `textContent`, builds one `<li>` per forecast day, then removes the `hidden` class so the sections appear.

**`loadPlace(place)`** wraps steps 2 and 3 in `try` / `catch`, so any failure becomes a red message instead of a broken page.

### Weather codes → text and icons

Open-Meteo doesn't say "rain"; it sends a number called a **WMO weather code**. The `WEATHER_CODES` table translates it:

```js
63: { text: "Rain", day: "🌧️", night: "🌧️" },
0:  { text: "Clear sky", day: "☀️", night: "🌙" },
```

`describeWeather(code, isDay)` looks up the code and picks the day or night icon. Unknown codes fall back to `"Unknown"` 🌡️.

---

## Walkthrough: clicking °C → °F

```
click toggle -> useFahrenheit = true, button text becomes "°F"
             -> lastPlace exists, so loadPlace(lastPlace)
             -> getWeather() now sends temperature_unit=fahrenheit, wind_speed_unit=mph
             -> showWeather() displays the new numbers
```

The app does **no conversion maths** itself. It simply asks the API again in the other unit.

---

## Details worth knowing

- **Times are in the city's time zone, not yours.** The API returns local times like `"2026-12-21T07:45"`. `formatTime()` reads the hours and minutes straight from that text. Using `new Date()` would shift the time into *your* computer's time zone, so a 7:45 AM sunrise in Tokyo could show as the wrong time.
- **Parallel lists.** The daily forecast comes as several lists of the same length. Position `i` is the same day in every list:
  ```
  daily.time[2]              -> "2026-12-23"
  daily.weather_code[2]      -> 61
  daily.temperature_2m_max[2]-> 9.4
  ```
- **Error handling.** Each problem gets its own message:
  | Problem | Message |
  |---|---|
  | City not found | `No city found called "xyz".` |
  | API server error | `Could not load the weather. Please try again.` |
  | No internet (`fetch` throws a `TypeError`) | `Network error. Check your internet connection.` |
  | Location blocked or unavailable | `Could not get your location. Please search for a city instead.` |
- **`event.preventDefault()`** in the search handler stops the form from reloading the page (which is what forms do by default).
- **`encodeURIComponent()`** makes names with spaces or accents, like `São Paulo`, safe to put in a URL.
- **Debug messages.** `script.js` prints messages such as `inside find city` and the full forecast URL with `console.log`. Open your browser's DevTools (**F12** → **Console**) to watch each step happen. You can click the printed URL to see the raw JSON the API returned.

---

## The styling at a glance ([style.css](style.css))

| Part | What it does |
|---|---|
| `body` | Colourful gradient background (blue → green → orange), card centered with Flexbox |
| `body.night` | Dark blue night gradient, switched on by `showWeather()` when `is_day` is `0` |
| `.app` | The white card: max 440px wide, rounded corners, soft shadow |
| `.search` | Flexbox row: the input stretches (`flex: 1`), the buttons keep their size |
| `.status.error` | Turns the status message red |
| `.details` | CSS Grid with 3 columns of small info boxes |
| `.forecast li` | A 3-column grid per row: day name, icon, max/min temperature |
| `.hidden` | `display: none`, used to hide the weather sections until data arrives |
| `@media (max-width: 380px)` | On small phones, the details grid drops to 2 columns |

---

## Ideas to try next

- Remember the last searched city with `localStorage`, and load it instead of London.
- Show an hourly forecast for today (Open-Meteo supports `hourly=temperature_2m`).
- Let the user pick from several matching cities (set `count=5` in `findCity()`).
- Remove the `console.log` lines once you're done learning from them.
