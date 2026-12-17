
// WeatherNow — Week 2
// Dynamic weather dashboard using JavaScript data objects.

// Store all temperatures in Celsius.
const sampleWeather = {
  current: {
    city: "Pune",
    country: "India",
    condition: "sunny",
    description: "Mostly sunny",
    temperature: 29,
    feelsLike: 27,
    windSpeed: 12,
    humidity: 64,
    uvIndex: "Moderate",
    temperatureLabel: "Clear skies and a gentle breeze"
  },

  daily: [
    { date: "2026-12-18", condition: "sunny", high: 30, low: 19 },
    { date: "2026-12-19", condition: "cloudy", high: 29, low: 18 },
    { date: "2026-12-20", condition: "cloudy", high: 27, low: 18 },
    { date: "2026-12-21", condition: "rain", high: 26, low: 19 },
    { date: "2026-12-22", condition: "sunny", high: 30, low: 20 },
    { date: "2026-12-23", condition: "cloudy", high: 28, low: 19 },
    { date: "2026-12-24", condition: "sunny", high: 31, low: 20 }
  ]
};

// Current temperature unit.
let unit = "C";

// Convert Celsius to Fahrenheit.
function toFahrenheit(celsius) {
  return Math.round((celsius * 9) / 5 + 32);
}

// Format temperature according to selected unit.
function formatTemperature(celsius) {
  const value = unit === "C"
    ? Math.round(celsius)
    : toFahrenheit(celsius);

  return `${value}°`;
}

// Return an emoji based on weather condition.
function getWeatherEmoji(condition) {
  const weatherEmojis = {
    sunny: "☀️",
    cloudy: "☁️",
    rain: "🌦️",
    partlycloudy: "🌤️"
  };

  return weatherEmojis[condition.toLowerCase()] || "🌤️";
}

// Render current weather information.
function renderCurrent(data) {
  document.querySelector("#current-heading").textContent =
    `${data.city}, ${data.country}`;

  document.querySelector(".weather-description").textContent =
    data.description;

  document.querySelector(".updated").textContent =
    `Feels like ${formatTemperature(data.feelsLike)} · Updated just now`;

  document.querySelector(".current-icon").textContent =
    getWeatherEmoji(data.condition);

  document.querySelector(".temperature").innerHTML =
    `${formatTemperature(data.temperature).replace("°", "")}<span>°</span>`;

  document.querySelector(".temperature-label").textContent =
    data.temperatureLabel;

  const detailValues = document.querySelectorAll(".detail-value");

  detailValues[0].innerHTML =
    `${data.windSpeed} <span>km/h</span>`;

  detailValues[1].innerHTML =
    `${data.humidity}<span>%</span>`;

  detailValues[2].textContent = data.uvIndex;

  // Update the temperature unit button.
  document.querySelector("#unit-toggle").textContent =
    unit === "C" ? "Switch to °F" : "Switch to °C";
}

// Render the 7-day forecast dynamically.
function renderForecast(days) {
  const forecastList = document.querySelector(".forecast-list");

  forecastList.innerHTML = days.map(day => {
    const dayName = new Date(`${day.date}T12:00:00`)
      .toLocaleDateString("en-IN", { weekday: "short" });

    const conditionName =
      day.condition.charAt(0).toUpperCase() +
      day.condition.slice(1);

    return `
      <article class="forecast-card">
        <p class="forecast-day">${dayName}</p>
        <span class="forecast-icon" role="img"
          aria-label="${conditionName}">
          ${getWeatherEmoji(day.condition)}
        </span>
        <p class="forecast-condition">${conditionName}</p>
        <p class="forecast-temp">
          ${formatTemperature(day.high)}
          <span>${formatTemperature(day.low)}</span>
        </p>
      </article>
    `;
  }).join("");
}

// Render the complete dashboard.
function renderDashboard() {
  renderCurrent(sampleWeather.current);
  renderForecast(sampleWeather.daily);
}

// Celsius / Fahrenheit toggle.
document.querySelector("#unit-toggle").addEventListener("click", () => {
  unit = unit === "C" ? "F" : "C";
  renderDashboard();
});

// Handle city search.
const searchForm = document.querySelector(".search-form");
const cityInput = document.querySelector("#city-search");
const searchMessage = document.querySelector("#search-message");

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const cityName = cityInput.value.trim();

  if (!cityName) {
    searchMessage.textContent = "Please enter a city name.";
    cityInput.focus();
    return;
  }

  searchMessage.textContent =
    `Showing sample weather for ${cityName}.`;

  sampleWeather.current.city = cityName;
  renderCurrent(sampleWeather.current);

  cityInput.value = "";
});

// Initial dashboard rendering.
renderDashboard();
