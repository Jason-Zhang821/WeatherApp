import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';

import { weatherApi } from '../api/weather';
import { useWeatherStore } from '../store/weatherStore';
import type { TemperatureTrendPoint } from '../types/weather';
import type { RootTabParamList } from '../navigation/AppNavigator';
import { formatCityName } from '../utils/city';
import { getWeatherBackground } from '../utils/weatherBackground';

type HomeNavigation = BottomTabNavigationProp<RootTabParamList, 'Home'>;
const CHART_HEIGHT = 190;
const CHART_SIDE_PADDING = 26;
const CHART_DOT_SIZE = 8;

interface TemperatureRange {
  max: number;
  min: number;
}

const fallbackCity = {
  id: 'beijing-cn',
  name: 'Beijing',
  displayName: 'Beijing',
  country: 'CN',
  state: 'Beijing',
  coordinates: {
    lat: 39.9042,
    lon: 116.4074,
  },
};

function formatTime(timestamp?: number, timezoneOffset = 0) {
  if (!timestamp) {
    return '--:--';
  }

  return new Date((timestamp + timezoneOffset) * 1000).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  });
}

export function HomeScreen() {
  const navigation = useNavigation<HomeNavigation>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { width: windowWidth } = useWindowDimensions();
  const [temperatureTrend, setTemperatureTrend] = useState<TemperatureTrendPoint[]>([]);
  const [todayTemperatureRange, setTodayTemperatureRange] = useState<TemperatureRange | null>(null);
  const [isTrendLoading, setIsTrendLoading] = useState(false);
  const {
    currentCity,
    weatherData,
    isLoading,
    error,
    setCurrentCity,
    setCurrentWeather,
    setCityWeather,
    setLoading,
    setError,
  } = useWeatherStore();

  const weather = weatherData.current;
  const activeCity = currentCity ?? fallbackCity;
  const weatherIconCode = weather?.weather[0]?.icon;
  const backgroundImage = getWeatherBackground(weather);
  const weatherIconUrl = weatherIconCode
    ? `https://openweathermap.org/img/wn/${weatherIconCode}@2x.png`
    : undefined;

  useEffect(() => {
    let isMounted = true;

    async function loadWeather() {
      try {
        setLoading(true);
        setError(null);
        setTemperatureTrend([]);
        setTodayTemperatureRange(null);

        const nextWeather = activeCity.coordinates
          ? await weatherApi.getCurrentWeatherByCoords(
              activeCity.coordinates.lat,
              activeCity.coordinates.lon,
            )
          : await weatherApi.getCurrentWeatherByCity(activeCity.name);
        const trendCoordinates = activeCity.coordinates ?? nextWeather.coord;
        let nextTemperatureTrend: TemperatureTrendPoint[] = [];
        let nextTodayTemperatureRange: TemperatureRange | null = null;

        try {
          setIsTrendLoading(true);
          const [trend, temperatureRange] = await Promise.all([
            weatherApi.getTwentyFourHourTemperatureTrend(trendCoordinates.lat, trendCoordinates.lon),
            weatherApi.getTodayTemperatureRange(
              trendCoordinates.lat,
              trendCoordinates.lon,
              nextWeather.dt,
            ),
          ]);
          nextTemperatureTrend = trend;
          nextTodayTemperatureRange = temperatureRange;
        } catch {
          nextTemperatureTrend = [];
          nextTodayTemperatureRange = null;
        } finally {
          if (isMounted) {
            setIsTrendLoading(false);
          }
        }

        if (!isMounted) {
          return;
        }

        setCurrentWeather(nextWeather);
        setCityWeather(activeCity.id, nextWeather);
        setTemperatureTrend(nextTemperatureTrend);
        setTodayTemperatureRange(nextTodayTemperatureRange);
        if (!currentCity) {
          setCurrentCity(activeCity);
        }
      } catch (requestError) {
        if (!isMounted) {
          return;
        }

        const message = requestError instanceof Error ? requestError.message : '天气数据加载失败';
        setError(message);
        Alert.alert('加载失败', message);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadWeather();

    return () => {
      isMounted = false;
    };
  }, [
    activeCity,
    currentCity,
    setCityWeather,
    setCurrentCity,
    setCurrentWeather,
    setError,
    setLoading,
  ]);

  return (
    <ImageBackground
      source={backgroundImage}
      style={styles.container}
      imageStyle={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.backgroundOverlay} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.locationBlock}>
            <Text style={styles.locationLabel}>当前城市</Text>
            <Text style={styles.cityName}>{formatCityName(activeCity)}</Text>
          </View>

          <Pressable style={styles.searchButton} onPress={() => navigation.navigate('Search')}>
            <Text style={styles.searchButtonText}>搜索</Text>
          </Pressable>
        </View>

        {isLoading && !weather ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator color="#ffffff" />
            <Text style={styles.loadingText}>正在加载天气</Text>
          </View>
        ) : (
          <View style={styles.hero}>
            {weatherIconUrl ? (
              <Image source={{ uri: weatherIconUrl }} style={styles.weatherIcon} />
            ) : null}
            <Text style={styles.condition}>{weather?.weather[0]?.description ?? '暂无天气数据'}</Text>
            <Text style={styles.temperature}>
              {weather ? `${Math.round(weather.main.temp)}°` : '--°'}
            </Text>
            <Text style={styles.feelsLike}>
              体感 {weather ? `${Math.round(weather.main.feels_like)}°` : '--°'}
            </Text>
          </View>
        )}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={[styles.metricsGrid, isDark && styles.darkPanel]}>
          <WeatherMetric
            label="今日最高"
            value={todayTemperatureRange ? `${Math.round(todayTemperatureRange.max)}°` : '--'}
          />
          <WeatherMetric
            label="今日最低"
            value={todayTemperatureRange ? `${Math.round(todayTemperatureRange.min)}°` : '--'}
          />
          <WeatherMetric label="湿度" value={weather ? `${weather.main.humidity}%` : '--'} />
          <WeatherMetric label="风速" value={weather ? `${weather.wind.speed.toFixed(1)} m/s` : '--'} />
          <WeatherMetric
            label="日出"
            value={formatTime(weather?.sys.sunrise, weather?.timezone)}
          />
          <WeatherMetric
            label="日落"
            value={formatTime(weather?.sys.sunset, weather?.timezone)}
          />
        </View>

        <Text style={styles.localTimeNote}>该界面显示时间均为当地时间</Text>

        <TemperatureTrendChart
          data={temperatureTrend}
          isLoading={isTrendLoading}
          isDark={isDark}
          screenWidth={windowWidth}
        />
      </ScrollView>
    </ImageBackground>
  );
}

function WeatherMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function TemperatureTrendChart({
  data,
  isLoading,
  isDark,
  screenWidth,
}: {
  data: TemperatureTrendPoint[];
  isLoading: boolean;
  isDark: boolean;
  screenWidth: number;
}) {
  const temperatures = data.map((item) => item.temp);
  const minTemp = temperatures.length > 0 ? Math.min(...temperatures) : 0;
  const maxTemp = temperatures.length > 0 ? Math.max(...temperatures) : 0;
  const tempRange = Math.max(1, maxTemp - minTemp);
  const chartWidth = Math.max(320, screenWidth - 84);
  const chartStep =
    data.length > 1 ? (chartWidth - CHART_SIDE_PADDING * 2 - CHART_DOT_SIZE) / (data.length - 1) : 0;
  const points = data.map((item, index) => ({
    ...item,
    x: CHART_SIDE_PADDING + index * chartStep,
    y: 26 + ((maxTemp - item.temp) / tempRange) * (CHART_HEIGHT - 72),
  }));
  const rainySegments = points.slice(0, -1).map((point, index) => ({
    start: point,
    end: points[index + 1],
    shouldHighlight: Math.max(point.pop, points[index + 1].pop) > 0.5,
  }));
  const hasRainProbabilityBand = rainySegments.some((segment) => segment.shouldHighlight);
  const maxTempIndex = temperatures.reduce(
    (bestIndex, temp, index) => (temp > temperatures[bestIndex] ? index : bestIndex),
    0,
  );
  const minTempIndex = temperatures.reduce(
    (bestIndex, temp, index) => (temp < temperatures[bestIndex] ? index : bestIndex),
    0,
  );
  const labelInterval = screenWidth >= 900 ? 1 : screenWidth >= 700 ? 2 : screenWidth < 520 ? 4 : 3;
  const minLabelGap = screenWidth >= 900 ? 0 : screenWidth >= 700 ? 52 : screenWidth < 520 ? 58 : 70;
  const visibleLabelIndexes = new Set<number>();

  [maxTempIndex, minTempIndex, 0, points.length - 1].forEach((index) => {
    const point = points[index];

    if (!point) {
      return;
    }

    const isTooClose = Array.from(visibleLabelIndexes).some(
      (visibleIndex) => Math.abs(points[visibleIndex].x - point.x) < minLabelGap,
    );

    if (!isTooClose) {
      visibleLabelIndexes.add(index);
    }
  });

  points.forEach((point, index) => {
    if (index % labelInterval !== 0) {
      return;
    }

    const isTooClose = Array.from(visibleLabelIndexes).some(
      (visibleIndex) => Math.abs(points[visibleIndex].x - point.x) < minLabelGap,
    );

    if (!isTooClose) {
      visibleLabelIndexes.add(index);
    }
  });

  return (
    <View style={[styles.trendPanel, isDark && styles.darkPanel]}>
      <View style={styles.trendHeader}>
        <View>
          <Text style={styles.trendTitle}>未来24小时温度变化</Text>
          <Text style={styles.trendSubtitle}>未来逐小时温度趋势</Text>
          {hasRainProbabilityBand ? (
            <View style={styles.rainLegend}>
              <View style={styles.rainLegendSwatch} />
              <Text style={styles.rainLegendText}>浅蓝色区域为高概率降雨区间</Text>
            </View>
          ) : null}
        </View>
        {data.length > 0 ? (
          <Text style={styles.trendRange}>
            {Math.round(minTemp)}° / {Math.round(maxTemp)}°
          </Text>
        ) : null}
      </View>

      {isLoading ? (
        <View style={styles.trendEmpty}>
          <ActivityIndicator color="#ffffff" />
          <Text style={styles.trendEmptyText}>正在加载趋势</Text>
        </View>
      ) : data.length === 0 ? (
        <View style={styles.trendEmpty}>
          <Text style={styles.trendEmptyText}>暂无温度趋势数据</Text>
        </View>
      ) : (
        <View style={styles.chartViewport}>
          <View style={[styles.chartCanvas, { width: chartWidth }]}>
            {rainySegments.map(({ start, end, shouldHighlight }) => {
              if (!shouldHighlight) {
                return null;
              }

              const left = start.x + CHART_DOT_SIZE / 2;
              const width = Math.max(0, end.x - start.x);

              return (
                <View
                  key={`rain-${start.dt}-${end.dt}`}
                  style={[
                    styles.rainProbabilityBand,
                    {
                      left,
                      width,
                    },
                  ]}
                />
              );
            })}

            {[0, 1, 2].map((line) => (
              <View
                key={line}
                style={[
                  styles.chartGridLine,
                  {
                    top: 34 + line * 50,
                    width: chartWidth,
                  },
                ]}
              />
            ))}

            {points.slice(0, -1).map((point, index) => {
              const nextPoint = points[index + 1];
              const dx = nextPoint.x - point.x;
              const dy = nextPoint.y - point.y;
              const length = Math.sqrt(dx * dx + dy * dy);
              const angle = `${Math.atan2(dy, dx)}rad`;

              return (
                <View
                  key={`${point.dt}-${nextPoint.dt}`}
                  style={[
                    styles.chartSegment,
                    {
                      left: (point.x + nextPoint.x) / 2 - length / 2 + CHART_DOT_SIZE / 2,
                      top: (point.y + nextPoint.y) / 2 + CHART_DOT_SIZE / 2,
                      width: length,
                      transform: [{ rotate: angle }],
                    },
                  ]}
                />
              );
            })}

            {points.map((point, index) => {
              const roundedTemp = Math.round(point.temp);
              const shouldShowLabel = visibleLabelIndexes.has(index);

              return (
                <View key={point.dt}>
                  {shouldShowLabel ? (
                    <Text style={[styles.chartTempLabel, { left: point.x - 12, top: point.y - 28 }]}>
                      {roundedTemp}°
                    </Text>
                  ) : null}
                  <View
                    style={[
                      styles.chartDot,
                      point.isEstimated && styles.estimatedChartDot,
                      { left: point.x, top: point.y },
                    ]}
                  />
                  {shouldShowLabel ? (
                    <Text style={[styles.chartTimeLabel, { left: point.x - 16, top: CHART_HEIGHT + 8 }]}>
                      {point.label}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1f2937',
    flex: 1,
    minHeight: '100%',
    overflow: 'hidden',
    width: '100%',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    height: '100%',
    width: '100%',
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 68,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'space-between',
  },
  locationBlock: {
    flex: 1,
  },
  locationLabel: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 13,
  },
  cityName: {
    color: '#ffffff',
    flexShrink: 1,
    fontSize: 27,
    fontWeight: '700',
    marginTop: 4,
  },
  searchButton: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  searchButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  loadingCard: {
    alignItems: 'center',
    gap: 12,
    justifyContent: 'center',
    minHeight: 300,
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 15,
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 330,
  },
  weatherIcon: {
    height: 100,
    marginBottom: 2,
    width: 100,
  },
  condition: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 20,
    textTransform: 'capitalize',
  },
  temperature: {
    color: '#ffffff',
    fontSize: 112,
    fontWeight: '200',
    lineHeight: 130,
  },
  feelsLike: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 18,
  },
  errorText: {
    color: '#fff1f2',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  metricsGrid: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 18,
    padding: 10,
  },
  darkPanel: {
    backgroundColor: 'rgba(15,23,42,0.34)',
  },
  metricCard: {
    padding: 14,
    width: '50%',
  },
  metricLabel: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 13,
    marginBottom: 7,
  },
  metricValue: {
    color: '#ffffff',
    fontSize: 21,
    fontWeight: '700',
  },
  localTimeNote: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: -6,
    textAlign: 'right',
  },
  trendPanel: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
  },
  trendHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  trendTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  trendSubtitle: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 13,
    marginTop: 5,
  },
  rainLegend: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    marginTop: 8,
  },
  rainLegendSwatch: {
    backgroundColor: 'rgba(125,211,252,0.34)',
    borderColor: 'rgba(186,230,253,0.36)',
    borderRadius: 5,
    borderWidth: 1,
    height: 10,
    width: 22,
  },
  rainLegendText: {
    color: 'rgba(255,255,255,0.76)',
    fontSize: 12,
    fontWeight: '700',
  },
  trendRange: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  trendEmpty: {
    alignItems: 'center',
    gap: 10,
    justifyContent: 'center',
    minHeight: 150,
  },
  trendEmptyText: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 14,
  },
  chartCanvas: {
    height: CHART_HEIGHT + 48,
    position: 'relative',
  },
  chartViewport: {
    alignItems: 'center',
    overflow: 'hidden',
    width: '100%',
  },
  chartGridLine: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    height: 1,
    position: 'absolute',
  },
  rainProbabilityBand: {
    backgroundColor: 'rgba(125,211,252,0.24)',
    borderColor: 'rgba(186,230,253,0.28)',
    borderRadius: 10,
    borderWidth: 1,
    height: CHART_HEIGHT - 36,
    position: 'absolute',
    top: 18,
  },
  chartSegment: {
    backgroundColor: '#ffffff',
    borderRadius: 999,
    height: 3,
    position: 'absolute',
  },
  chartDot: {
    backgroundColor: '#ffffff',
    borderColor: 'rgba(255,255,255,0.44)',
    borderRadius: CHART_DOT_SIZE / 2,
    borderWidth: 2,
    height: CHART_DOT_SIZE,
    position: 'absolute',
    width: CHART_DOT_SIZE,
  },
  estimatedChartDot: {
    opacity: 0.72,
  },
  chartTempLabel: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
    position: 'absolute',
    textAlign: 'center',
    width: 32,
  },
  chartTimeLabel: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 9,
    fontWeight: '700',
    position: 'absolute',
    textAlign: 'center',
    width: 40,
  },
});
