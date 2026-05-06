export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface City {
  id: string;
  name: string;
  displayName?: string;
  localName?: string;
  country?: string;
  state?: string;
  localState?: string;
  preferChinese?: boolean;
  coordinates?: Coordinates;
}

export interface CitySearchResult {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export interface CurrentWeather {
  id: number;
  name: string;
  coord: Coordinates;
  weather: WeatherCondition[];
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  clouds: {
    all: number;
  };
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  visibility?: number;
  timezone: number;
  dt: number;
}

export interface DailyTemperature {
  day: number;
  min: number;
  max: number;
  night: number;
  eve: number;
  morn: number;
}

export interface DailyFeelsLike {
  day: number;
  night: number;
  eve: number;
  morn: number;
}

export interface DailyForecast {
  dt: number;
  sunrise: number;
  sunset: number;
  moonrise: number;
  moonset: number;
  moon_phase: number;
  summary?: string;
  temp: DailyTemperature;
  feels_like: DailyFeelsLike;
  pressure: number;
  humidity: number;
  dew_point: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: WeatherCondition[];
  clouds: number;
  pop: number;
  rain?: number;
  snow?: number;
  uvi: number;
}

export interface SevenDayForecast {
  lat: number;
  lon: number;
  timezone: string;
  timezone_offset: number;
  daily: DailyForecast[];
}

export interface TemperatureTrendPoint {
  dt: number;
  temp: number;
  feels_like: number;
  label: string;
  pop: number;
  isEstimated?: boolean;
  weather: WeatherCondition[];
}

export interface AirQualityComponents {
  co: number;
  no: number;
  no2: number;
  o3: number;
  so2: number;
  pm2_5: number;
  pm10: number;
  nh3: number;
}

export interface AirQualityItem {
  dt: number;
  main: {
    aqi: number;
  };
  components: AirQualityComponents;
}

export interface AirQuality {
  coord: Coordinates;
  list: AirQualityItem[];
}

export interface WeatherData {
  current?: CurrentWeather;
  forecast?: SevenDayForecast;
  airQuality?: AirQuality;
}

export interface WeatherStoreState {
  cities: City[];
  currentCity: City | null;
  weatherData: WeatherData;
  cityWeatherById: Record<string, CurrentWeather>;
  isLoading: boolean;
  error: string | null;
  addCity: (city: City) => void;
  removeCity: (cityId: string) => void;
  setCurrentCity: (city: City | null) => void;
  setWeatherData: (weatherData: WeatherData) => void;
  setCurrentWeather: (current: CurrentWeather) => void;
  setCityWeather: (cityId: string, current: CurrentWeather) => void;
  setForecast: (forecast: SevenDayForecast) => void;
  setAirQuality: (airQuality: AirQuality) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  clearWeatherData: () => void;
}
