import type { WeatherData } from '../types/weather';

const CACHE_KEY = 'agriaura_weather_cache';
const CUSTOM_CITY_KEY = 'agriaura_weather_city';

const DEFAULT_CITY = 'Vellore';
const DEFAULT_LAT = 12.9165;
const DEFAULT_LON = 79.1325;

function mapWeatherCode(code: number): string {
  if (code === 0) return 'Sunny';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Cloudy';
  if (code === 45 || code === 48) return 'Foggy';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rain';
  if ([71, 73, 75, 77].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Rain Showers';
  if (code === 85 || code === 86) return 'Snow Showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Clear';
}

export function getCachedWeather(): WeatherData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherData;
    if (typeof parsed.temperatureC !== 'number' || typeof parsed.humidityPercent !== 'number') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getCustomWeatherCity(): string {
  try {
    return localStorage.getItem(CUSTOM_CITY_KEY) || '';
  } catch {
    return '';
  }
}

export function saveCustomWeatherCity(city: string): void {
  try {
    const trimmed = city.trim();
    if (!trimmed) {
      localStorage.removeItem(CUSTOM_CITY_KEY);
    } else {
      localStorage.setItem(CUSTOM_CITY_KEY, trimmed);
    }
  } catch {
    // ignore storage quota errors
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

async function geocodeCity(cityName: string): Promise<{ lat: number; lon: number; name: string } | null> {
  const encoded = encodeURIComponent(cityName.trim());
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encoded}&count=1&format=json`;
  const data = (await fetchJsonWithTimeout(url)) as {
    results?: Array<{ latitude: number; longitude: number; name: string }>;
  };
  const first = data.results?.[0];
  if (!first) return null;
  return { lat: first.latitude, lon: first.longitude, name: first.name || cityName.trim() };
}

function getBrowserCoords(): Promise<{ lat: number; lon: number } | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => resolve(null),
      { timeout: 4500, maximumAge: 300_000 }
    );
  });
}

export const weatherService = {
  getCachedWeather,
  getCustomWeatherCity,
  saveCustomWeatherCity,

  async fetchLiveWeather(preferredCity?: string): Promise<WeatherData> {
    const customCity = preferredCity !== undefined ? preferredCity.trim() : getCustomWeatherCity();

    let lat = DEFAULT_LAT;
    let lon = DEFAULT_LON;
    let city = DEFAULT_CITY;

    if (customCity) {
      const geocoded = await geocodeCity(customCity);
      if (!geocoded) {
        throw new Error(`Could not find weather for "${customCity}".`);
      }
      lat = geocoded.lat;
      lon = geocoded.lon;
      city = geocoded.name;
    } else {
      const coords = await getBrowserCoords();
      if (coords) {
        lat = coords.lat;
        lon = coords.lon;
        city = 'Current Location';
      }
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto`;
    const json = (await fetchJsonWithTimeout(url)) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        weather_code?: number;
      };
    };

    const current = json.current;
    if (
      !current ||
      typeof current.temperature_2m !== 'number' ||
      typeof current.relative_humidity_2m !== 'number'
    ) {
      throw new Error('Weather service returned incomplete data.');
    }

    const result: WeatherData = {
      city,
      temperatureC: current.temperature_2m,
      humidityPercent: Math.round(current.relative_humidity_2m),
      condition: mapWeatherCode(current.weather_code ?? 0),
      latitude: lat,
      longitude: lon,
      fetchedAt: Date.now(),
    };

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(result));
    } catch {
      // ignore storage quota errors
    }

    return result;
  },
};
