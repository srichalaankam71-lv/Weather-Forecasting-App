
/* =========================================
   WEATHERLY - JAVASCRIPT
   Open-Meteo API
========================================= */


// HTML ELEMENTS

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");

const forecastContainer =
    document.getElementById("forecastContainer");

const statusMessage =
    document.getElementById("statusMessage");

const celsiusBtn =
    document.getElementById("celsiusBtn");

const fahrenheitBtn =
    document.getElementById("fahrenheitBtn");


// APP STATE

let currentUnit = "C";
let lastWeatherData = null;


// WEATHER INFORMATION

function getWeatherInfo(code) {

    const weatherTypes = {

        0: ["Clear Sky", "☀️", "sunny"],
        1: ["Mainly Clear", "🌤️", "sunny"],
        2: ["Partly Cloudy", "⛅", "cloudy"],
        3: ["Overcast", "☁️", "cloudy"],

        45: ["Foggy", "🌫️", "foggy"],
        48: ["Foggy", "🌫️", "foggy"],

        51: ["Light Drizzle", "🌦️", "rainy"],
        53: ["Drizzle", "🌦️", "rainy"],
        55: ["Heavy Drizzle", "🌧️", "rainy"],

        61: ["Light Rain", "🌧️", "rainy"],
        63: ["Moderate Rain", "🌧️", "rainy"],
        65: ["Heavy Rain", "🌧️", "rainy"],

        71: ["Light Snow", "🌨️", "snowy"],
        73: ["Snow", "❄️", "snowy"],
        75: ["Heavy Snow", "❄️", "snowy"],

        80: ["Rain Showers", "🌦️", "rainy"],
        81: ["Rain Showers", "🌧️", "rainy"],
        82: ["Heavy Showers", "⛈️", "rainy"],

        95: ["Thunderstorm", "⛈️", "stormy"],
        96: ["Thunderstorm with Hail", "⛈️", "stormy"],
        99: ["Heavy Thunderstorm", "⛈️", "stormy"]

    };

    return weatherTypes[code] ||
        ["Unknown Weather", "🌡️", "default-weather"];
}


// TEMPERATURE CONVERSION

function convertTemperature(value) {

    if (currentUnit === "F") {
        return (value * 9 / 5) + 32;
    }

    return value;
}


function formatTemperature(value) {

    return `${Math.round(convertTemperature(value))}°${currentUnit}`;

}


// DISPLAY WEATHER

function displayWeather(data, location) {

    const current = data.current;

    const weather = getWeatherInfo(
        current.weather_code
    );

    // Update location

    cityName.textContent =
        `${location.name}, ${location.country}`;

    // Update temperature

    temperature.textContent =
        formatTemperature(current.temperature_2m);

    description.textContent = weather[0];

    weatherIcon.textContent = weather[1];

    // Update weather details

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    feelsLike.textContent =
        formatTemperature(current.apparent_temperature);

    // Change background

    document.body.className = weather[2];

}


// DISPLAY 5-DAY FORECAST

function displayForecast(data) {

    const daily = data.daily;

    forecastContainer.innerHTML = "";

    daily.time.forEach((date, index) => {

        const weather = getWeatherInfo(
            daily.weather_code[index]
        );

        const dayName = new Date(
            date + "T12:00:00"
        ).toLocaleDateString("en-US", {
            weekday: "short"
        });

        const maxTemp = formatTemperature(
            daily.temperature_2m_max[index]
        );

        const minTemp = formatTemperature(
            daily.temperature_2m_min[index]
        );

        const card = document.createElement("div");

        card.className = "forecast-day";

        card.style.animationDelay = `${index * 0.1}s`;

        const day = document.createElement("h3");
        day.textContent = dayName;

        const icon = document.createElement("div");
        icon.className = "icon";
        icon.textContent = weather[1];

        const condition = document.createElement("p");
        condition.textContent = weather[0];

        const max = document.createElement("p");
        max.className = "max-temp";
        max.textContent = maxTemp;

        const min = document.createElement("p");
        min.className = "min-temp";
        min.textContent = minTemp;

        card.append(day, icon, condition, max, min);

        forecastContainer.appendChild(card);

    });

}


// FETCH WEATHER DATA

async function getWeather(city) {

    try {

        searchBtn.disabled = true;

        searchBtn.textContent = "Loading...";

        statusMessage.textContent =
            "Fetching weather information...";


        // STEP 1: FIND CITY

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find location.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results ||
            geoData.results.length === 0) {

            throw new Error(
                "City not found. Please check the spelling."
            );

        }


        const location = geoData.results[0];

        const latitude = location.latitude;

        const longitude = location.longitude;


        // STEP 2: FETCH WEATHER

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to retrieve weather data.");
        }

        const weatherData = await weatherResponse.json();


        // SAVE DATA

        lastWeatherData = {
            weather: weatherData,
            location: location
        };


        // DISPLAY RESULTS

        displayWeather(weatherData, location);

        displayForecast(weatherData);

        statusMessage.textContent =
            `Weather updated for ${location.name}`;


    } catch (error) {

        console.error("Weather Error:", error);

        statusMessage.textContent = error.message;

    } finally {

        searchBtn.disabled = false;

        searchBtn.innerHTML = "Search <span>→</span>";

    }

}


// SEARCH BUTTON

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city === "") {

        statusMessage.textContent =
            "Please enter a city name.";

        cityInput.focus();

        return;
    }

    getWeather(city);

});


// ENTER KEY SEARCH

cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        searchBtn.click();

    }

});


// CELSIUS BUTTON

celsiusBtn.addEventListener("click", () => {

    currentUnit = "C";

    celsiusBtn.classList.add("active");

    fahrenheitBtn.classList.remove("active");

    if (lastWeatherData) {

        displayWeather(
            lastWeatherData.weather,
            lastWeatherData.location
        );

        displayForecast(lastWeatherData.weather);

    }

});


// FAHRENHEIT BUTTON

fahrenheitBtn.addEventListener("click", () => {

    currentUnit = "F";

    fahrenheitBtn.classList.add("active");

    celsiusBtn.classList.remove("active");

    if (lastWeatherData) {

        displayWeather(
            lastWeatherData.weather,
            lastWeatherData.location
        );

        displayForecast(lastWeatherData.weather);

    }

});
