import type { ImageSourcePropType } from 'react-native';

import type { CurrentWeather } from '../types/weather';

const weatherBackgrounds = {
  sunny: require('../../assets/backgrounds/sunny.jpg'),
  cloudy: require('../../assets/backgrounds/cloudy.jpg'),
  rainy: require('../../assets/backgrounds/rainy.jpg'),
  snowy: require('../../assets/backgrounds/snowy.jpg'),
  night: require('../../assets/backgrounds/night.jpg'),
  thunder: require('../../assets/backgrounds/thunder.jpg'),
  foggy: require('../../assets/backgrounds/foggy.jpg'),
} satisfies Record<string, ImageSourcePropType>;

export function getWeatherBackground(weather?: CurrentWeather): ImageSourcePropType {
  if (!weather) {
    return weatherBackgrounds.cloudy;
  }

  const conditionCode = weather.weather[0]?.id;
  const isNight = weather.dt < weather.sys.sunrise || weather.dt > weather.sys.sunset;

  if (isNight) {
    return weatherBackgrounds.night;
  }

  if (conditionCode >= 200 && conditionCode < 300) {
    return weatherBackgrounds.thunder;
  }

  if ((conditionCode >= 300 && conditionCode < 400) || (conditionCode >= 500 && conditionCode < 600)) {
    return weatherBackgrounds.rainy;
  }

  if (conditionCode >= 600 && conditionCode < 700) {
    return weatherBackgrounds.snowy;
  }

  if (conditionCode >= 700 && conditionCode < 800) {
    return weatherBackgrounds.foggy;
  }

  if (conditionCode === 800) {
    return weatherBackgrounds.sunny;
  }

  if (conditionCode > 800 && conditionCode < 900) {
    return weatherBackgrounds.cloudy;
  }

  return weatherBackgrounds.cloudy;
}
