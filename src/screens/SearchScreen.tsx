import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';

import { weatherApi } from '../api/weather';
import { useWeatherStore } from '../store/weatherStore';
import type { City, CitySearchResult, CurrentWeather } from '../types/weather';
import type { RootTabParamList } from '../navigation/AppNavigator';
import {
  citySearchResultToCity,
  containsChinese,
  filterCitySearchResults,
  getSearchResultDisplayName,
  getSearchResultMeta,
} from '../utils/city';
import { getWeatherBackground } from '../utils/weatherBackground';

type SearchNavigation = BottomTabNavigationProp<RootTabParamList, 'Search'>;

export function SearchScreen() {
  const navigation = useNavigation<SearchNavigation>();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [resultsPreferChinese, setResultsPreferChinese] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [message, setMessage] = useState('');
  const {
    addCity,
    cities,
    cityWeatherById,
    currentCity,
    setCityWeather,
    setCurrentCity,
    clearWeatherData,
    weatherData,
  } = useWeatherStore();
  const backgroundImage = getWeatherBackground(weatherData.current);

  useEffect(() => {
    let isMounted = true;
    const citiesWithoutWeather = cities.filter(
      (city) => city.coordinates && !cityWeatherById[city.id],
    );

    async function loadAddedCityWeather() {
      await Promise.allSettled(
        citiesWithoutWeather.map(async (city) => {
          if (!city.coordinates) {
            return;
          }

          const current = await weatherApi.getCurrentWeatherByCoords(
            city.coordinates.lat,
            city.coordinates.lon,
          );

          if (isMounted) {
            setCityWeather(city.id, current);
          }
        }),
      );
    }

    if (citiesWithoutWeather.length > 0) {
      loadAddedCityWeather();
    }

    return () => {
      isMounted = false;
    };
  }, [cities, cityWeatherById, setCityWeather]);

  async function handleSearch() {
    const keyword = query.trim();

    if (!keyword) {
      setResults([]);
      setMessage('请输入城市名称');
      return;
    }

    try {
      setIsSearching(true);
      setMessage('');
      setResultsPreferChinese(containsChinese(keyword));
      const nextResults = await weatherApi.searchCities(keyword);
      const filteredResults = filterCitySearchResults(nextResults, keyword);
      setResults(filteredResults);
      setMessage(filteredResults.length === 0 ? '没有找到匹配城市' : '');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '城市搜索失败');
    } finally {
      setIsSearching(false);
    }
  }

  function handleAddCity(result: CitySearchResult) {
    const city = citySearchResultToCity(result, resultsPreferChinese);
    addCity(city);
    setCurrentCity(city);
    clearWeatherData();
    navigation.navigate('Home');
  }

  function handleSelectAddedCity(city: City) {
    if (city.id !== currentCity?.id) {
      setCurrentCity(city);
      clearWeatherData();
    }

    navigation.navigate('Home');
  }

  return (
    <View style={styles.container}>
      <Image source={backgroundImage} style={styles.backgroundImage} resizeMode="cover" />
      <View style={styles.backgroundOverlay} />
      <View style={styles.content}>
        <Text style={styles.title}>城市搜索</Text>
        <Text style={styles.subtitle}>添加城市后，主页会自动刷新天气</Text>

        <View style={styles.searchBox}>
          <TextInput
            autoCapitalize="words"
            clearButtonMode="while-editing"
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            placeholder="输入城市，例如 盘锦 或 Panjin"
            placeholderTextColor="rgba(255,255,255,0.62)"
            returnKeyType="search"
            style={styles.input}
            value={query}
          />
          <Pressable style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>搜索</Text>
          </Pressable>
        </View>

        {message ? <Text style={styles.message}>{message}</Text> : null}

        {isSearching ? (
          <View style={styles.loading}>
            <ActivityIndicator color="#ffffff" />
          </View>
        ) : (
          <FlatList
            contentContainerStyle={styles.listContent}
            data={results}
            keyExtractor={(item) => `${item.name}-${item.country}-${item.lat}-${item.lon}`}
            renderItem={({ item }) => (
              <Pressable style={styles.resultRow} onPress={() => handleAddCity(item)}>
                <View style={styles.resultTextBlock}>
                  <Text style={styles.cityName}>
                    {getSearchResultDisplayName(item, resultsPreferChinese)}
                  </Text>
                  <Text style={styles.cityMeta}>
                    {getSearchResultMeta(item, resultsPreferChinese)}
                  </Text>
                </View>
                <Text style={styles.addText}>添加</Text>
              </Pressable>
            )}
            ListFooterComponent={
              <AddedCitiesSection
                cities={cities}
                cityWeatherById={cityWeatherById}
                onSelectCity={handleSelectAddedCity}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

function AddedCitiesSection({
  cities,
  cityWeatherById,
  onSelectCity,
}: {
  cities: City[];
  cityWeatherById: Record<string, CurrentWeather>;
  onSelectCity: (city: City) => void;
}) {
  return (
    <View style={styles.addedSection}>
      <Text style={styles.sectionTitle}>已添加的城市</Text>

      {cities.length === 0 ? (
        <View style={styles.emptyCityCard}>
          <Text style={styles.emptyCityIcon}>🌍</Text>
          <Text style={styles.emptyCityText}>搜索并添加你关心的城市</Text>
        </View>
      ) : (
        cities.map((city) => {
          const cityWeather = cityWeatherById[city.id];
          const cityTemp = cityWeather ? `${Math.round(cityWeather.main.temp)}°` : '--';

          return (
            <Pressable key={city.id} style={styles.resultRow} onPress={() => onSelectCity(city)}>
              <View style={styles.resultTextBlock}>
                <Text style={styles.cityName}>{getAddedCityName(city)}</Text>
                <Text style={styles.cityMeta}>{city.country ?? '未知国家'}</Text>
              </View>
              <View style={styles.addedTempBlock}>
                <Text style={styles.addedTempLabel}>当前温度</Text>
                <Text style={styles.addedTempValue}>{cityTemp}</Text>
              </View>
            </Pressable>
          );
        })
      )}
    </View>
  );
}

function getAddedCityName(city: City) {
  return city.displayName ?? city.localName ?? city.name;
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
  searchBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 24,
    padding: 8,
  },
  input: {
    color: '#ffffff',
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchButton: {
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderRadius: 15,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  searchButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  message: {
    color: '#ffffff',
    fontSize: 14,
    marginTop: 14,
  },
  loading: {
    paddingTop: 46,
  },
  listContent: {
    paddingTop: 18,
    paddingBottom: 28,
  },
  addedSection: {
    marginTop: 12,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  resultRow: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 16,
  },
  resultTextBlock: {
    flex: 1,
  },
  cityName: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  cityMeta: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 14,
    marginTop: 5,
  },
  addText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  emptyCityCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 160,
    padding: 22,
  },
  emptyCityIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyCityText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  addedTempBlock: {
    alignItems: 'flex-end',
    marginLeft: 14,
  },
  addedTempLabel: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontWeight: '700',
  },
  addedTempValue: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
  },
});
