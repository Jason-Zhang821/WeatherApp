import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useColorScheme } from 'react-native';

import { ForecastScreen } from '../screens/ForecastScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { SearchScreen } from '../screens/SearchScreen';

export type RootTabParamList = {
  Home: undefined;
  Forecast: undefined;
  Search: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export function AppNavigator() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <NavigationContainer theme={isDark ? DarkTheme : DefaultTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: isDark ? '#93c5fd' : '#2563eb',
          tabBarInactiveTintColor: isDark ? '#7b8798' : '#94a3b8',
          sceneStyle: {
            backgroundColor: '#1f2937',
          },
          tabBarStyle: {
            backgroundColor: isDark ? '#111827' : '#ffffff',
            borderTopColor: isDark ? '#253044' : '#e2e8f0',
            height: 74,
            paddingBottom: 12,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '700',
          },
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: '主页' }} />
        <Tab.Screen name="Forecast" component={ForecastScreen} options={{ tabBarLabel: '预报' }} />
        <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarLabel: '搜索' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
