const GEOCODER_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const cityInput = document.getElementById('cityInput');
const searchForm = document.getElementById('searchForm');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const errorBox = document.getElementById('error');
const weatherResult = document.getElementById('weatherResult');

const cityName = document.getElementById('cityName');
const weatherIcon = document.getElementById('weatherIcon');
const weatherCondition = document.getElementById('weatherCondition');
const temperature = document.getElementById('temperature');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    getWeather();
});

async function getWeather() {
    const city = cityInput.value.trim();

    errorBox.textContent = '';
    errorBox.classList.add('hidden');
    weatherResult.classList.add('hidden');

    if (city === '') {
        showError('Please enter a city name.');
        return;
    }

    loading.classList.remove('hidden');
    searchBtn.disabled = true;

    try {
        const location = await findCity(city);

        const response = await fetch(
            `${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}` +
            '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day'
        );

        if (!response.ok) {
            throw new Error('Something went wrong. Please try again later.');
        }

        const data = await response.json();

        displayWeather(location.name, data.current, location.country);
    } catch (err) {
        showError(err.message);
    } finally {
        loading.classList.add('hidden');
        searchBtn.disabled = false;
    }
}

async function findCity(city) {
    const response = await fetch(`${GEOCODER_URL}?name=${city}&count=1`);

    if (!response.ok) {
        throw new Error('Something went wrong. Please try again later.');
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error('City not found. Please check the name and try again.');
    }

    return data.results[0];
}

function displayWeather(city, current, country) {
    cityName.textContent = `${city}${country ? ', ' + country : ''}`;
    weatherCondition.textContent = getCondition(current.weather_code);
    weatherIcon.src = getIconUrl(current.weather_code, current.is_day);
    weatherIcon.alt = getCondition(current.weather_code);
    temperature.textContent = `${Math.round(current.temperature_2m)}°C`;
    humidity.textContent = `${current.relative_humidity_2m}%`;
    windSpeed.textContent = `${current.wind_speed_10m} km/h`;

    weatherResult.classList.remove('hidden');
}

function getCondition(code) {
    const conditions = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Rime fog',
        51: 'Light drizzle',
        53: 'Drizzle',
        55: 'Dense drizzle',
        61: 'Light rain',
        63: 'Rain',
        65: 'Heavy rain',
        71: 'Light snow',
        73: 'Snow',
        75: 'Heavy snow',
        80: 'Light rain showers',
        81: 'Rain showers',
        82: 'Violent rain showers',
        85: 'Snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with hail',
        99: 'Thunderstorm with hail'
    };
    return conditions[code] || 'Unknown';
}

function getIconUrl(code, isDay) {
    const map = {
        0: '01',
        1: '01',
        2: '02',
        3: '03',
        45: '50',
        48: '50',
        51: '09',
        53: '09',
        55: '09',
        61: '10',
        63: '10',
        65: '10',
        71: '13',
        73: '13',
        75: '13',
        80: '09',
        81: '09',
        82: '09',
        85: '13',
        95: '11',
        96: '11',
        99: '11'
    };
    const suffix = isDay ? 'd' : 'n';
    return `https://openweathermap.org/img/wn/${map[code] || '02'}${suffix}@2x.png`;
}

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
}