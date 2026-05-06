import type { City, CitySearchResult } from '../types/weather';

const chineseProvinceNames: Record<string, string> = {
  Anhui: '安徽省',
  Beijing: '北京市',
  Chongqing: '重庆市',
  Fujian: '福建省',
  Gansu: '甘肃省',
  Guangdong: '广东省',
  Guangxi: '广西壮族自治区',
  Guizhou: '贵州省',
  Hainan: '海南省',
  Hebei: '河北省',
  Heilongjiang: '黑龙江省',
  Henan: '河南省',
  Hubei: '湖北省',
  Hunan: '湖南省',
  Jiangsu: '江苏省',
  Jiangxi: '江西省',
  Jilin: '吉林省',
  Liaoning: '辽宁省',
  'Inner Mongolia': '内蒙古自治区',
  Ningxia: '宁夏回族自治区',
  Qinghai: '青海省',
  Shaanxi: '陕西省',
  Shandong: '山东省',
  Shanghai: '上海市',
  Shanxi: '山西省',
  Sichuan: '四川省',
  Tianjin: '天津市',
  Tibet: '西藏自治区',
  Xinjiang: '新疆维吾尔自治区',
  Yunnan: '云南省',
  Zhejiang: '浙江省',
};

export function containsChinese(text: string) {
  return /[\u3400-\u9fff]/.test(text);
}

export function getChineseStateName(state?: string) {
  return state ? chineseProvinceNames[state] ?? state : undefined;
}

export function getSearchResultDisplayName(result: CitySearchResult, preferChinese: boolean) {
  if (preferChinese) {
    return result.local_names?.zh ?? result.local_names?.['zh-CN'] ?? result.name;
  }

  return result.local_names?.en ?? result.name;
}

export function filterCitySearchResults(results: CitySearchResult[], query: string) {
  if (!containsChinese(query)) {
    return results;
  }

  const normalizedQuery = normalizePlaceName(query);
  const localNameMatches = results.filter((result) => {
    const localName = result.local_names?.zh ?? result.local_names?.['zh-CN'];
    return normalizePlaceName(localName) === normalizedQuery;
  });

  if (localNameMatches.length > 0) {
    return dedupeCitySearchResults(localNameMatches);
  }

  const nameMatches = results.filter((result) => {
    const displayName = getSearchResultDisplayName(result, true);
    return normalizePlaceName(displayName)?.includes(normalizedQuery ?? '');
  });

  return dedupeCitySearchResults(nameMatches.length > 0 ? nameMatches : results);
}

export function getSearchResultMeta(result: CitySearchResult, preferChinese: boolean) {
  const state = preferChinese ? getChineseStateName(result.state) : result.state;
  return [state, result.country].filter(Boolean).join(', ');
}

export function citySearchResultToCity(result: CitySearchResult, preferChinese: boolean): City {
  const localName = result.local_names?.zh ?? result.local_names?.['zh-CN'];

  return {
    id: `${result.name}-${result.country}-${result.lat}-${result.lon}`,
    name: result.name,
    displayName: getSearchResultDisplayName(result, preferChinese),
    localName,
    country: result.country,
    state: result.state,
    localState: getChineseStateName(result.state),
    preferChinese,
    coordinates: {
      lat: result.lat,
      lon: result.lon,
    },
  };
}

export function formatCityName(city: City) {
  const cityName = city.displayName ?? (city.preferChinese ? city.localName ?? city.name : city.name);
  const stateName = city.preferChinese ? city.localState ?? getChineseStateName(city.state) : city.state;
  const normalizedCityName = normalizePlaceName(cityName);
  const normalizedStateName = normalizePlaceName(stateName);
  const shouldShowState = stateName && normalizedCityName !== normalizedStateName;

  return [cityName, shouldShowState ? stateName : undefined, city.country].filter(Boolean).join(', ');
}

function normalizePlaceName(name?: string) {
  return name
    ?.toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[市省县区]/g, '')
    .replace(/municipality|province|city/g, '');
}

function dedupeCitySearchResults(results: CitySearchResult[]) {
  const seen = new Set<string>();

  return results.filter((result) => {
    const key = [
      normalizePlaceName(getSearchResultDisplayName(result, true)),
      result.state,
      result.country,
    ].join('-');

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}
