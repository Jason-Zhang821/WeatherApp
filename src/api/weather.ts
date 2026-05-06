import axios from 'axios';

import type {
  AirQuality,
  CitySearchResult,
  CurrentWeather,
  SevenDayForecast,
  TemperatureTrendPoint,
} from '../types/weather';

const API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY ?? 'YOUR_API_KEY';
const BASE_URL = 'https://api.openweathermap.org';

const weatherClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

const defaultParams = {
  appid: API_KEY,
  units: 'metric',
  lang: 'zh_cn',
};

interface ForecastListResponse {
  city: {
    name: string;
    country: string;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      pressure: number;
      humidity: number;
    };
    weather: SevenDayForecast['daily'][number]['weather'];
    clouds: {
      all: number;
    };
    wind: {
      speed: number;
      deg: number;
      gust?: number;
    };
    pop: number;
    rain?: {
      '3h'?: number;
    };
    snow?: {
      '3h'?: number;
    };
  }>;
}

function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)?.message;

    if (error.response?.status === 401) {
      return message ?? 'OpenWeather API key 无效或当前接口没有权限';
    }

    return message ?? error.message;
  }

  return error instanceof Error ? error.message : '请求失败';
}

function toForecastDate(timestamp: number, timezoneOffset: number) {
  return new Date((timestamp + timezoneOffset) * 1000).toISOString().slice(0, 10);
}

function mapForecastListToDailyForecast(
  data: ForecastListResponse,
  lat: number,
  lon: number,
): SevenDayForecast {
  const groups = new Map<string, ForecastListResponse['list']>();

  data.list.forEach((item) => {
    const date = toForecastDate(item.dt, data.city.timezone);
    const existing = groups.get(date) ?? [];
    groups.set(date, [...existing, item]);
  });

  const currentLocalDate = toForecastDate(Math.floor(Date.now() / 1000), data.city.timezone);
  const forecastDays = Array.from(groups.entries()).filter(([date]) => date !== currentLocalDate);

  const daily = forecastDays.map(([, items]) => {
    const representative =
      items.find((item) => new Date((item.dt + data.city.timezone) * 1000).getUTCHours() >= 12) ??
      items[Math.floor(items.length / 2)];
    const maxTemp = Math.max(...items.map((item) => item.main.temp_max));
    const minTemp = Math.min(...items.map((item) => item.main.temp_min));
    const maxPop = Math.max(...items.map((item) => item.pop));
    const rain = items.reduce((total, item) => total + (item.rain?.['3h'] ?? 0), 0);
    const snow = items.reduce((total, item) => total + (item.snow?.['3h'] ?? 0), 0);

    return {
      dt: representative.dt,
      sunrise: data.city.sunrise,
      sunset: data.city.sunset,
      moonrise: 0,
      moonset: 0,
      moon_phase: 0,
      temp: {
        day: representative.main.temp,
        min: minTemp,
        max: maxTemp,
        night: minTemp,
        eve: representative.main.temp,
        morn: minTemp,
      },
      feels_like: {
        day: representative.main.feels_like,
        night: representative.main.feels_like,
        eve: representative.main.feels_like,
        morn: representative.main.feels_like,
      },
      pressure: representative.main.pressure,
      humidity: representative.main.humidity,
      dew_point: 0,
      wind_speed: representative.wind.speed,
      wind_deg: representative.wind.deg,
      wind_gust: representative.wind.gust,
      weather: representative.weather,
      clouds: representative.clouds.all,
      pop: maxPop,
      rain: rain || undefined,
      snow: snow || undefined,
      uvi: 0,
    };
  });

  return {
    lat,
    lon,
    timezone: data.city.name,
    timezone_offset: data.city.timezone,
    daily: daily.slice(0, 5),
  };
}

export async function getTodayTemperatureRange(
  lat: number,
  lon: number,
  referenceTimestamp?: number,
): Promise<{ max: number; min: number }> {
  const response = await weatherClient.get<ForecastListResponse>('/data/2.5/forecast', {
    params: {
      ...defaultParams,
      lat,
      lon,
    },
  });
  const timezoneOffset = response.data.city.timezone;
  const today = toForecastDate(referenceTimestamp ?? Math.floor(Date.now() / 1000), timezoneOffset);
  const todayItems = response.data.list.filter((item) => toForecastDate(item.dt, timezoneOffset) === today);
  const items = todayItems.length > 0 ? todayItems : response.data.list.slice(0, 8);

  return {
    max: Math.max(...items.map((item) => item.main.temp_max)),
    min: Math.min(...items.map((item) => item.main.temp_min)),
  };
}

export async function getCurrentWeatherByCity(cityName: string): Promise<CurrentWeather> {
  const response = await weatherClient.get<CurrentWeather>('/data/2.5/weather', {
    params: {
      ...defaultParams,
      q: cityName,
    },
  });

  return response.data;
}

export async function getCurrentWeatherByCoords(
  lat: number,
  lon: number,
): Promise<CurrentWeather> {
  const response = await weatherClient.get<CurrentWeather>('/data/2.5/weather', {
    params: {
      ...defaultParams,
      lat,
      lon,
    },
  });

  return response.data;
}

export async function getSevenDayForecast(lat: number, lon: number): Promise<SevenDayForecast> {
  const response = await weatherClient.get<ForecastListResponse>('/data/2.5/forecast', {
    params: {
      ...defaultParams,
      lat,
      lon,
    },
  });

  return mapForecastListToDailyForecast(response.data, lat, lon);
}

export async function getTwentyFourHourTemperatureTrend(
  lat: number,
  lon: number,
): Promise<TemperatureTrendPoint[]> {
  const response = await weatherClient.get<ForecastListResponse>('/data/2.5/forecast', {
    params: {
      ...defaultParams,
      lat,
      lon,
    },
  });

  const forecastItems = response.data.list.slice(0, 9);
  const hourlyPoints: TemperatureTrendPoint[] = [];

  for (let index = 0; index < forecastItems.length - 1; index += 1) {
    const current = forecastItems[index];
    const next = forecastItems[index + 1];
    const hoursBetween = Math.max(1, Math.round((next.dt - current.dt) / 3600));

    for (let hourOffset = 0; hourOffset < hoursBetween; hourOffset += 1) {
      if (hourlyPoints.length >= 24) {
        break;
      }

      const progress = hourOffset / hoursBetween;
      const timestamp = current.dt + hourOffset * 3600;

      hourlyPoints.push({
        dt: timestamp,
        temp: current.main.temp + (next.main.temp - current.main.temp) * progress,
        feels_like:
          current.main.feels_like + (next.main.feels_like - current.main.feels_like) * progress,
        label: formatForecastHour(timestamp, response.data.city.timezone),
        pop: current.pop + (next.pop - current.pop) * progress,
        isEstimated: hourOffset !== 0,
        weather: progress < 0.5 ? current.weather : next.weather,
      });
    }
  }

  return hourlyPoints;
}

function formatForecastHour(timestamp: number, timezoneOffset: number) {
  return new Date((timestamp + timezoneOffset) * 1000).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  });
}

export async function getAirQuality(lat: number, lon: number): Promise<AirQuality> {
  const response = await weatherClient.get<AirQuality>('/data/2.5/air_pollution', {
    params: {
      appid: API_KEY,
      lat,
      lon,
    },
  });

  return response.data;
}

export async function searchCities(query: string): Promise<CitySearchResult[]> {
  const response = await weatherClient.get<CitySearchResult[]>('/geo/1.0/direct', {
    params: {
      appid: API_KEY,
      q: query,
      limit: 8,
    },
  });

  return response.data;
}

export const weatherApi = {
  getCurrentWeatherByCity,
  getCurrentWeatherByCoords,
  getTodayTemperatureRange,
  getSevenDayForecast,
  getTwentyFourHourTemperatureTrend,
  getAirQuality,
  searchCities,
};
