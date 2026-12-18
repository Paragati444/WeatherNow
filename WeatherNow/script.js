
// WeatherNow — Week 3
// Live weather dashboard using Open-Meteo API.

let unit = "C";
let currentWeatherData = null;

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

// Convert Open-Meteo weather codes into conditions.
function getWeatherCondition(code) {
  if (code === 0) return "sunny";
  if ([1, 2].includes(code)) return "partlycloudy";
  if (code === 3) return "cloudy";
  if ([45, 48].includes(code)) return "fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "thunderstorm";

  return "cloudy";
}

// Weather descriptions.
function getWeatherDescription(code) {
  const descriptions = {
    sunny: "Clear sky",
    partlycloudy: "Partly cloudy",
    cloudy: "Cloudy",
    fog: "Foggy",
    drizzle: "Light drizzle",
    rain: "Rainy",
    snow: "Snowfall",
    thunderstorm: "Thunderstorm"
  };

  return descriptions[getWeatherCondition(code)] || "Weather update";
}

// Weather emojis.
function getWeatherEmoji(condition) {
  const emojis = {
    sunny: "☀️",
    partlycloudy: "🌤️",
    cloudy: "☁️",
    fog: "🌫️",
    drizzle: "🌦️",
    rain: "🌧️",
    snow: "❄️",
    thunderstorm: "⛈️"
  };

  return emojis[condition] || "🌤️";
}

// Get city coordinates using Geocoding API.
async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to search city. Please try again.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please enter a valid city name.");
  }

  return data.results[0];
}

// Get live weather using Forecast API.
async function getWeather(latitude, longitude) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to load weather data. Please try again.");
  }

  return await response.json();
}

// Convert API data into dashboard format.
function prepareWeatherData(city, weather) {
  const current = weather.current;
  const daily = weather.daily;

  return {
    current: {
      city: city.name,
      country: city.country,
      condition: getWeatherCondition(current.weather_code),
      description: getWeatherDescription(current.weather_code),
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      windSpeed: Math.round(current.wind_speed_10m),
      humidity: current.relative_humidity_2m,
      uvIndex: "N/A",
      temperatureLabel: getWeatherDescription(current.weather_code)
    },

    daily: daily.time.map((date, index) => ({
      date: date,
      condition: getWeatherCondition(daily.weather_code[index]),
      high: daily.temperature_2m_max[index],
      low: daily.temperature_2m_min[index]
    }))
  };
}

// Render current weather.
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

  detailValues[0].innerHTML = `${data.windSpeed} <span>km/h</span>`;
  detailValues[1].innerHTML = `${data.humidity}<span>%</span>`;
  detailValues[2].textContent = data.uvIndex;

  document.querySelector("#unit-toggle").textContent =
    unit === "C" ? "Switch to °F" : "Switch to °C";
}

// Render 7-day forecast.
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
        <span class="forecast-icon" role="img" aria-label="${conditionName}">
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

// Render dashboard.
function renderDashboard() {
  if (!currentWeatherData) return;

  renderCurrent(currentWeatherData.current);
  renderForecast(currentWeatherData.daily);
}

// Celsius / Fahrenheit toggle.
document.querySelector("#unit-toggle").addEventListener("click", () => {
  unit = unit === "C" ? "F" : "C";
  renderDashboard();
});

// Search elements.
const searchForm = document.querySelector(".search-form");
const cityInput = document.querySelector("#city-search");
const searchMessage = document.querySelector("#search-message");
const searchButton = searchForm.querySelector('button');

// Search city and load live weather.
searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const cityName = cityInput.value.trim();

  if (!cityName) {
    searchMessage.textContent = "Please enter a city name.";
    cityInput.focus();
    return;
  }

  searchMessage.textContent = "Loading weather...";
  searchButton.disabled = true;

  try {
    const city = await getCoordinates(cityName);

    const weather = await getWeather(
      city.latitude,
      city.longitude
    );

    currentWeatherData = prepareWeatherData(city, weather);

    renderDashboard();

    searchMessage.textContent =
      `Live weather loaded for ${city.name}, ${city.country}.`;

    cityInput.value = "";

  } catch (error) {
    searchMessage.textContent = error.message ||
      "Something went wrong. Please try again.";

  } finally {
    searchButton.disabled = false;
  }
});

// Initial sample dashboard.
currentWeatherData = {
  current: {
    city: "Pune",
    country: "India",
    condition: "sunny",
    description: "Mostly sunny",
    temperature: 29,
    feelsLike: 27,
    windSpeed: 12,
    humidity: 64,
    uvIndex: "N/A",
    temperatureLabel: "Search a city to see live weather"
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

renderDashboard();
