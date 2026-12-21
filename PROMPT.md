# Prompt: Weather App (HTML, CSS, JavaScript)

Copy the prompt below into Claude (or any AI assistant) to generate the weather app.

---

Build a weather web app using only plain HTML, CSS, and JavaScript (no frameworks or libraries).

**Files**
- `index.html` – the page structure
- `style.css` – all the styling
- `script.js` – all the logic
- Put all three files in the same folder, and link the CSS and JS from `index.html`.

**API**
- Use the free Open-Meteo API, which needs no API key:
  - Geocoding (city name → latitude/longitude): `https://geocoding-api.open-meteo.com/v1/search`
  - Forecast (latitude/longitude → weather): `https://api.open-meteo.com/v1/forecast`
- Use `fetch()` with `async`/`await`.

**Features**
1. A search box where the user types a city name and presses Enter or a Search button.
2. A "use my location" button that uses the browser's geolocation.
3. Show the current weather: city name, local date and time, an emoji icon, temperature, and a text description (e.g. "Partly cloudy").
4. Show details: feels-like temperature, humidity, wind speed, pressure, sunrise and sunset.
5. Show a 7-day forecast with the day name, an icon, and the max/min temperature.
6. A °C / °F toggle that reloads the current city in the other unit (wind in km/h or mph).
7. Load a default city (London) when the page opens.

**Rules**
- Convert Open-Meteo's WMO weather codes into readable text and emoji icons with a lookup table.
- Show the times in the searched city's own time zone, not the user's.
- Show a "Loading..." message while waiting, and a clear red error message if the city is not found or the network fails.

**Design**
- A centered card with rounded corners and a soft shadow over a sky-blue gradient background.
- Switch to a dark night gradient when it is night in the searched city.
- A 3-column grid of small boxes for the details.
- Make it responsive so it fits on a phone screen.

**Code comments (important – I am a beginner)**
- Add clear, beginner-friendly comments in all three files.
- In HTML, comment each section.
- In CSS, comment what each block of styles is for.
- In JavaScript, explain every variable and function: what it stores or does, and why.

At the end, tell me how to open and run the app.
