# Beginner Web Projects (HTML, CSS, JavaScript)

This folder has two small web apps written in plain HTML, CSS and JavaScript, with no frameworks or libraries:

| Project | What it does | Folder |
|---|---|---|
| **Calculator** | A calculator with +, −, ×, ÷, %, delete, clear and keyboard support | [calculator/](calculator/) |
| **Weather App** | Searches a city and shows the current weather and a 7-day forecast | [weather-app/](weather-app/) |

Both apps are split into the same three files:

| File | Job |
|---|---|
| `index.html` | The **structure**: what is on the page (buttons, text, sections) |
| `style.css` | The **look**: colours, sizes, layout |
| `script.js` | The **behaviour**: what happens when you click or type |

Each folder also has a `PROMPT.md`, which holds the AI prompt used to create that app.

---

## How to run

You don't need to install or build anything.

1. Open the project folder (`calculator` or `weather-app`).
2. Double-click `index.html` to open it in your browser.
   - Or, in VS Code, right-click `index.html` and choose **Open with Live Server** if you have that extension.
3. The weather app needs an internet connection. The calculator works offline.

---

## 1. Calculator

### Files

```
calculator/
├── index.html   # display + button grid
├── style.css    # dark theme, 4-column grid, button colours
├── script.js    # all the calculator logic
└── PROMPT.md    # the prompt used to generate it
```

### How the HTML talks to the JavaScript

Every button has a `data-` attribute that tells the JavaScript what kind of button it is:

```html
<button data-number="7">7</button>          <!-- a digit -->
<button data-operator="*">×</button>        <!-- an operator -->
<button data-action="equals">=</button>     <!-- a special action -->
```

`script.js` finds the buttons with `document.querySelectorAll("[data-number]")` and reads the value with `button.dataset.number`.

### State (what the calculator remembers)

The calculator keeps everything it needs in four variables ([calculator/script.js:17-20](calculator/script.js#L17-L20)):

| Variable | Stores | Example |
|---|---|---|
| `currentValue` | The number on the big display, kept as **text** | `"123"` |
| `previousValue` | The first number, saved when you press an operator | `"12"` |
| `operator` | The operator you picked | `"+"` |
| `shouldResetScreen` | `true` means the next digit starts a new number | `true` after `=` |

### Functions

| Function | When it runs | What it does |
|---|---|---|
| `appendNumber(digit)` | A digit or `.` is pressed | Adds the digit to `currentValue`. Blocks a second `.` and replaces a leading `0`. |
| `chooseOperator(op)` | `+ − × ÷` is pressed | Saves the first number and the operator. If a calculation is already waiting, it works that out first, so `5 + 3 ×` becomes `8 ×`. |
| `operate(a, b, op)` | Called by `calculate()` | Does the maths with a `switch`. Returns `null` for division by zero. |
| `calculate()` | `=` is pressed | Turns the text into numbers, calls `operate()`, rounds the result and shows it. |
| `clearAll()` | `AC` | Resets every state variable. |
| `deleteLast()` | `DEL` | Removes the last character. |
| `percent()` | `%` | Divides the current number by 100. |
| `updateDisplay()` | After every change | Copies the state onto the screen and highlights the chosen operator button. |

### Example: what happens when you type `12 + 3 =`

```
press 1  -> appendNumber("1")     currentValue = "1"
press 2  -> appendNumber("2")     currentValue = "12"
press +  -> chooseOperator("+")   previousValue = "12", operator = "+", shouldResetScreen = true
press 3  -> appendNumber("3")     screen resets, currentValue = "3"
press =  -> calculate()           operate(12, 3, "+") = 15, currentValue = "15"
```

### Details worth knowing

- **No `eval()`.** The maths is done with a `switch` in `operate()`, because `eval()` can run any code and is unsafe.
- **Floating-point fix.** `0.1 + 0.2` gives `0.30000000000000004` in JavaScript. `result.toPrecision(12)` rounds this to `0.3`.
- **Divide by zero** shows `Error`. The next key you press starts fresh.
- **Keyboard support** ([calculator/script.js:216-234](calculator/script.js#L216-L234)): digits, `.`, `+ - * /`, `Enter` or `=`, `Backspace`, `Escape`, `%`.

---

## 2. Weather App

### Files

```
weather-app/
├── index.html   # search bar, current weather card, forecast list
├── style.css    # sky gradient, night mode, details grid
├── script.js    # API calls and page updates
└── PROMPT.md    # the prompt used to generate it
```

### The API

The app uses **[Open-Meteo](https://open-meteo.com/)**, which is free and needs **no API key**. It calls two addresses:

| API | Input | Output |
|---|---|---|
| Geocoding: `geocoding-api.open-meteo.com/v1/search` | A city name, e.g. `London` | Latitude and longitude |
| Forecast: `api.open-meteo.com/v1/forecast` | Latitude and longitude | Current weather plus 7 days of forecast |

### How it works, step by step

```
User types "Paris" and presses Search
        │
        ▼
findCity("Paris")            ── asks the Geocoding API ──►  { name, latitude, longitude }
        │
        ▼
loadPlace(place)             ── shows "Loading weather..."
        │
        ▼
getWeather(lat, lon)         ── asks the Forecast API  ──►  JSON weather data
        │
        ▼
showWeather(name, data)      ── writes everything onto the page
```

### Main parts of `script.js`

| Part | Lines | What it does |
|---|---|---|
| API addresses | [16-19](weather-app/script.js#L16-L19) | The two Open-Meteo URLs |
| Element lookups | [25-45](weather-app/script.js#L25-L45) | Finds each HTML element once and stores it in a variable |
| App state | [50-55](weather-app/script.js#L50-L55) | `useFahrenheit` (unit setting) and `lastPlace` (the last city shown) |
| `WEATHER_CODES` | [61-90](weather-app/script.js#L61-L90) | Turns Open-Meteo's number codes (e.g. `63`) into text and emoji (`"Rain"`, 🌧️) |
| Helpers | [94-151](weather-app/script.js#L94-L151) | `describeWeather`, `setStatus`, `tempUnit`, `windUnit`, and date/time formatting |
| `findCity()` | [155](weather-app/script.js#L155) | Step 1: city name to coordinates |
| `getWeather()` | [184](weather-app/script.js#L184) | Step 2: coordinates to weather data |
| `showWeather()` | [213](weather-app/script.js#L213) | Step 3: fills the page with the data |
| `loadPlace()` | [263](weather-app/script.js#L263) | Runs steps 2 and 3 and handles loading and error messages |
| Event listeners | [278-337](weather-app/script.js#L278-L337) | Search form, 📍 location button, °C/°F toggle |
| Start-up | [341-342](weather-app/script.js#L341-L342) | Loads London when the page opens |

### Features and where they live

- **Search a city.** The form's `submit` event calls `findCity()` and then `loadPlace()`. `event.preventDefault()` stops the page from reloading.
- **Use my location (📍).** `navigator.geolocation.getCurrentPosition()` asks the browser for your coordinates, then skips straight to `loadPlace()`.
- **°C / °F toggle.** It flips `useFahrenheit` and reloads `lastPlace`. The API then returns the values in the new unit, so the app does no conversion maths itself.
- **Day and night background.** The API sends `is_day`. `showWeather()` adds the `night` class to `<body>` at night, and `style.css` swaps the gradient.
- **Sections hidden until data arrives.** The weather sections start with the `hidden` class, and `showWeather()` removes it.

### Details worth knowing

- **Times are in the city's time zone.** The request uses `timezone: "auto"`, so Open-Meteo returns local times for the city. `formatTime()` reads the hours and minutes straight from the text (`"2026-12-21T07:45"`) instead of using `new Date()`, which would convert the time into *your* time zone.
- **Parallel lists.** The daily forecast arrives as several lists of the same length: `daily.time[i]`, `daily.weather_code[i]`, `daily.temperature_2m_max[i]` and so on. Index `i` is the same day in every list.
- **Error messages.** Each failure shows a red message: city not found, server error, no internet (`fetch` throws a `TypeError`), or location permission denied.
- **`encodeURIComponent()`** makes city names like `São Paulo` safe to put in a URL.

---

## Concepts used in these projects

| Concept | Where to see it |
|---|---|
| `document.getElementById` / `querySelectorAll` | Top of both `script.js` files |
| `addEventListener` (`click`, `submit`, `keydown`) | Bottom of both `script.js` files |
| `data-*` attributes and `dataset` | Calculator buttons |
| `classList.toggle` / `add` / `remove` | Operator highlight, night mode, hidden sections |
| `fetch()` with `async` / `await` | Weather `findCity()` and `getWeather()` |
| `try` / `catch` error handling | Weather `loadPlace()` and the search handler |
| Template literals (`` `${value}°C` ``) | Weather `showWeather()` |
| CSS Grid and Flexbox | Calculator button grid, weather details grid |
| `@media` queries (responsive design) | Bottom of both `style.css` files |
