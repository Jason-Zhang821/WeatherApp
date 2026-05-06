import { create } from 'zustand';

import type {
  AirQuality,
  City,
  CurrentWeather,
  SevenDayForecast,
  WeatherData,
  WeatherStoreState,
} from '../types/weather';

const initialWeatherData: WeatherData = {};

export const useWeatherStore = create<WeatherStoreState>((set) => ({
  cities: [],
  currentCity: null,
  weatherData: initialWeatherData,
  cityWeatherById: {},
  isLoading: false,
  error: null,

  addCity: (city: City) =>
    set((state) => {
      const cityExists = state.cities.some((item) => item.id === city.id);

      return {
        cities: cityExists ? state.cities : [...state.cities, city],
      };
    }),

  removeCity: (cityId: string) =>
    set((state) => ({
      cities: state.cities.filter((city) => city.id !== cityId),
      currentCity: state.currentCity?.id === cityId ? null : state.currentCity,
      cityWeatherById: Object.fromEntries(
        Object.entries(state.cityWeatherById).filter(([id]) => id !== cityId),
      ),
    })),

  setCurrentCity: (city: City | null) => set({ currentCity: city }),

  setWeatherData: (weatherData: WeatherData) => set({ weatherData }),

  setCurrentWeather: (current: CurrentWeather) =>
    set((state) => ({
      weatherData: {
        ...state.weatherData,
        current,
      },
    })),

  setCityWeather: (cityId: string, current: CurrentWeather) =>
    set((state) => ({
      cityWeatherById: {
        ...state.cityWeatherById,
        [cityId]: current,
      },
    })),

  setForecast: (forecast: SevenDayForecast) =>
    set((state) => ({
      weatherData: {
        ...state.weatherData,
        forecast,
      },
    })),

  setAirQuality: (airQuality: AirQuality) =>
    set((state) => ({
      weatherData: {
        ...state.weatherData,
        airQuality,
      },
    })),

  setLoading: (isLoading: boolean) => set({ isLoading }),

  setError: (error: string | null) => set({ error }),

  clearWeatherData: () => set({ weatherData: initialWeatherData }),
}));
