function getWeatherIcon(code) {
    const icons = {
        0: "☀️", 1: "🌤️", 2: "🌥️", 3: "☁️", 45: "🌫️", 48: "🌫️",
        51: "🌦️", 61: "🌧️", 63: "⛈️", 65: "⛈️",
        71: "❄️", 73: "❄️", 75: "❄️", 95: "⛈️"
    };
    return icons[code] || "❓";
}

function getWeatherDescription(code) {
    const desc = {
        0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy",
        3: "Overcast", 45: "Fog", 61: "Rain", 63: "Heavy Rain", 95: "Thunderstorm"
    };
    return desc[code] || "Cloudy";
}

async function searchWeather() {
    const city = document.getElementById("cityInput").value;
    if (!city) return;

    document.getElementById("loading").style.display = "block";
    document.getElementById("weathercontent").style.display = "none";

    try {
        const loc = await getCoordinates(city);
        const weather = await getWeather(loc.latitude, loc.longitude);

        updateCurrentWeather(loc, weather);
        updateHourlyForecast(weather);
        updateDailyForecast(weather);

        document.getElementById("loading").style.display = "none";
        document.getElementById("weathercontent").style.display = "block";
    } catch (e) {
        document.getElementById("loading").style.display = "none";
        document.getElementById("err-msg").innerText = e.message;
        document.getElementById("err-msg").style.display = "block";
    }
}

async function getCoordinates(city) {
    const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
    );
    const data = await res.json();
    if (!data.results) throw new Error("City not found");
    return data.results[0];
}

async function getWeather(lat, lon) {
    const url =
        "https://api.open-meteo.com/v1/forecast" +
        `?latitude=${lat}&longitude=${lon}` +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure" +
        "&hourly=temperature_2m,weather_code" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&timezone=auto";

    const response = await fetch(url);
    return await response.json();
}


function updateCurrentWeather(loc, w) {
    const c = w.current;
    document.getElementById("location").innerText = `${loc.name}, ${loc.country}`;
    document.getElementById("date").innerText = new Date().toDateString();
    document.getElementById("currentIcon").innerText = getWeatherIcon(c.weather_code);
    document.getElementById("temperature").innerText = Math.round(c.temperature_2m) + "°C";
    document.getElementById("description").innerText = getWeatherDescription(c.weather_code);
    document.getElementById("feelsLike").innerText = Math.round(c.apparent_temperature) + "°C";
    document.getElementById("humidity").innerText = c.relative_humidity_2m + "%";
    document.getElementById("windspeed").innerText = c.wind_speed_10m + " km/h";
    document.getElementById("pressure").innerText = Math.round(c.surface_pressure) + " hPa";
}

function updateHourlyForecast(w) {
    const box = document.getElementById("hourlyForecast");
    box.innerHTML = "";
    for (let i = 0; i < 24; i++) {
        const time = new Date(w.hourly.time[i]).toLocaleTimeString([], { hour: "2-digit" });
        box.innerHTML += `
            <div class="hourly-item">
                <div class="time">${time}</div>
                <div>${getWeatherIcon(w.hourly.weather_code[i])}</div>
                <div class="temp">${Math.round(w.hourly.temperature_2m[i])}°</div>
            </div>`;
    }
}

function updateDailyForecast(w) {
    const box = document.getElementById("dailyForecast");
    box.innerHTML = "";
    for (let i = 0; i < 7; i++) {
        const day = new Date(w.daily.time[i])
            .toLocaleDateString("en-US", { weekday: "short" });
        box.innerHTML += `
            <div class="daily-item">
                <div class="day">${i === 0 ? "Today" : day}</div>
                <div>${getWeatherIcon(w.daily.weather_code[i])}</div>
                <div><b>${Math.round(w.daily.temperature_2m_max[i])}°</b></div>
                <small>${Math.round(w.daily.temperature_2m_min[i])}°</small>
            </div>`;
    }
}
