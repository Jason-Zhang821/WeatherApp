import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { weatherApi } from '../api/weather';
import { useWeatherStore } from '../store/weatherStore';
import type { DailyForecast } from '../types/weather';
import { formatCityName } from '../utils/city';
import { getWeatherBackground } from '../utils/weatherBackground';

function getDayLabel(timestamp: number, timezoneOffset: number) {
  return new Date((timestamp + timezoneOffset) * 1000).toLocaleDateString('zh-CN', {
    weekday: 'long',
    month: 'numeric',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function getIconUrl(icon: string) {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

export function ForecastScreen() {
  const [isCityListOpen, setIsCityListOpen] = useState(false);
  const {
    cities,
    currentCity,
    weatherData,
    isLoading,
    error,
    setCurrentCity,
    setForecast,
    setLoading,
    setError,
    removeCity,
    clearWeatherData,
  } = useWeatherStore();
  const forecast = weatherData.forecast?.daily ?? [];
  const timezoneOffset = weatherData.forecast?.timezone_offset ?? 0;
  const backgroundImage = getWeatherBackground(weatherData.current);

  function handleSelectCity(cityId: string) {
    const nextCity = cities.find((city) => city.id === cityId);

    if (!nextCity || nextCity.id === currentCity?.id) {
      return;
    }

    setCurrentCity(nextCity);
    clearWeatherData();
    setIsCityListOpen(false);
  }

  function handleRemoveCity(cityId: string) {
    const isRemovingCurrentCity = cityId === currentCity?.id;
    const nextCity = cities.find((city) => city.id !== cityId) ?? null;

    removeCity(cityId);

    if (isRemovingCurrentCity) {
      setCurrentCity(nextCity);
      clearWeatherData();
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadForecast() {
      if (!currentCity?.coordinates) {
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const nextForecast = await weatherApi.getSevenDayForecast(
          currentCity.coordinates.lat,
          currentCity.coordinates.lon,
        );

        if (isMounted) {
          setForecast(nextForecast);
        }
      } catch (error) {
        if (isMounted) {
          setError(error instanceof Error ? error.message : '预报数据加载失败');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadForecast();

    return () => {
      isMounted = false;
    };
  }, [currentCity, setError, setForecast, setLoading]);

  return (
    <View style={styles.container}>
      <Image source={backgroundImage} style={styles.backgroundImage} resizeMode="cover" />
      <View style={styles.backgroundOverlay} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>5天预报</Text>
          <Text style={styles.subtitle}>
            {currentCity ? formatCityName(currentCity) : '请选择城市'}
          </Text>
        </View>

        {cities.length > 0 ? (
          <ScrollView
            contentContainerStyle={styles.cityTabs}
            horizontal
            style={styles.cityTabsScroller}
            showsHorizontalScrollIndicator={false}
          >
            {cities.map((city) => {
              const isSelected = city.id === currentCity?.id;

              return (
                <Pressable
                  key={city.id}
                  onPress={() => handleSelectCity(city.id)}
                  style={[
                    styles.cityTab,
                    isSelected && styles.selectedCityTab,
                  ]}
                >
                  <Text
                    style={[
                      styles.cityTabText,
                      isSelected && styles.selectedCityTabText,
                    ]}
                    numberOfLines={1}
                  >
                    {formatCityName(city)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {cities.length > 0 ? (
          <View style={styles.cityListPanel}>
            <Pressable
              onPress={() => setIsCityListOpen((value) => !value)}
              style={styles.cityListToggle}
            >
              <Text style={styles.cityListToggleText}>已添加城市</Text>
              <Text style={styles.cityListToggleAction}>{isCityListOpen ? '收起' : '展开'}</Text>
            </Pressable>

            {isCityListOpen ? (
              <View style={styles.cityList}>
                {cities.map((city) => {
                  const isSelected = city.id === currentCity?.id;

                  return (
                    <View
                      key={city.id}
                      style={[
                        styles.cityListRow,
                        isSelected && styles.selectedCityListRow,
                      ]}
                    >
                      <Pressable
                        onPress={() => handleSelectCity(city.id)}
                        style={styles.cityListNameButton}
                      >
                        <Text
                          style={[
                            styles.cityListName,
                            isSelected && styles.selectedCityListText,
                          ]}
                          numberOfLines={1}
                        >
                          {formatCityName(city)}
                        </Text>
                      </Pressable>

                      <View style={styles.cityListActions}>
                        {isSelected ? (
                          <View style={[styles.cityActionPill, styles.currentCityPill]}>
                            <Text style={styles.cityActionText}>当前</Text>
                          </View>
                        ) : (
                          <Pressable
                            onPress={() => handleSelectCity(city.id)}
                            style={styles.cityActionPill}
                          >
                            <Text style={styles.cityActionText}>切换</Text>
                          </Pressable>
                        )}

                        <Pressable
                          onPress={() => handleRemoveCity(city.id)}
                          style={[styles.cityActionPill, styles.deleteCityPill]}
                        >
                          <Text style={[styles.cityActionText, styles.deleteCityText]}>删除</Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </View>
        ) : null}

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : null}

        {isLoading && forecast.length === 0 ? (
          <View style={styles.emptyState}>
            <ActivityIndicator color="#ffffff" />
            <Text style={styles.emptyText}>正在加载预报</Text>
          </View>
        ) : (
          <FlatList
            contentContainerStyle={styles.listContent}
            data={forecast}
            keyExtractor={(item) => String(item.dt)}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  {currentCity ? '正在等待预报数据，请稍后刷新' : '添加城市后会显示未来 5 天预报'}
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <ForecastRow forecast={item} timezoneOffset={timezoneOffset} />
            )}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

function ForecastRow({
  forecast,
  timezoneOffset,
}: {
  forecast: DailyForecast;
  timezoneOffset: number;
}) {
  const condition = forecast.weather[0];

  return (
    <View style={styles.row}>
      <View style={styles.dayBlock}>
        <Text style={styles.dayText}>
          {getDayLabel(forecast.dt, timezoneOffset)}
        </Text>
        <Text style={styles.conditionText}>
          {condition?.description ?? '暂无'}
        </Text>
      </View>

      {condition?.icon ? <Image source={{ uri: getIconUrl(condition.icon) }} style={styles.icon} /> : null}

      <View style={styles.tempBlock}>
        <View style={styles.tempRow}>
          <Text style={styles.tempLabel}>最高</Text>
          <Text style={styles.highTemp}>
            {Math.round(forecast.temp.max)}°
          </Text>
        </View>
        <View style={styles.tempRow}>
          <Text style={styles.tempLabel}>最低</Text>
          <Text style={styles.lowTemp}>
            {Math.round(forecast.temp.min)}°
          </Text>
        </View>
      </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 64,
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
  header: {
    marginBottom: 18,
  },
  title: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '800',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 15,
    marginTop: 6,
  },
  cityTabs: {
    alignItems: 'center',
    gap: 10,
    paddingBottom: 18,
  },
  cityTabsScroller: {
    flexGrow: 0,
    maxHeight: 58,
  },
  cityTab: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderRadius: 16,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    maxWidth: 220,
    paddingHorizontal: 14,
  },
  selectedCityTab: {
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderColor: 'rgba(255,255,255,0.55)',
  },
  cityTabText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  selectedCityTabText: {
    color: '#ffffff',
  },
  cityListPanel: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
    padding: 12,
  },
  cityListToggle: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cityListToggleText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  cityListToggleAction: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  cityList: {
    gap: 8,
    marginTop: 12,
  },
  cityListRow: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  selectedCityListRow: {
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderColor: 'rgba(255,255,255,0.55)',
  },
  cityListName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  cityListNameButton: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 4,
  },
  cityListActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  cityActionPill: {
    alignItems: 'center',
    borderColor: 'rgba(255,255,255,0.42)',
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minWidth: 52,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  currentCityPill: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderColor: 'rgba(255,255,255,0.62)',
  },
  deleteCityPill: {
    borderColor: 'rgba(255,255,255,0.34)',
  },
  cityActionText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  deleteCityText: {
    color: 'rgba(255,255,255,0.82)',
  },
  selectedCityListText: {
    color: '#ffffff',
  },
  errorText: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderRadius: 16,
    borderWidth: 1,
    color: '#ffffff',
    fontSize: 14,
    marginBottom: 14,
    padding: 12,
  },
  listContent: {
    paddingBottom: 28,
  },
  row: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
  },
  dayBlock: {
    flex: 1,
  },
  dayText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
  conditionText: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
    marginTop: 5,
    textTransform: 'capitalize',
  },
  icon: {
    height: 52,
    marginHorizontal: 12,
    width: 52,
  },
  tempBlock: {
    alignItems: 'flex-end',
    gap: 5,
    minWidth: 82,
  },
  tempRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 6,
  },
  tempLabel: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    fontWeight: '700',
  },
  highTemp: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  lowTemp: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    paddingTop: 120,
  },
  emptyText: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
});
