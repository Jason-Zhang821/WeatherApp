import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#ffffff' },
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#f6f7f9' },
        }}
      >
        <Stack.Screen name="(auth)/login" options={{ title: 'Log in' }} />
        <Stack.Screen name="(auth)/register" options={{ title: 'Create account' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="listing/[id]" options={{ title: 'Listing details' }} />
        <Stack.Screen name="seller/[id]" options={{ title: 'Seller profile' }} />
        <Stack.Screen name="chat/[id]" options={{ title: 'Chat' }} />
        <Stack.Screen name="address/index" options={{ title: 'My addresses' }} />
        <Stack.Screen name="address/edit" options={{ title: 'Address details' }} />
      </Stack>
    </>
  );
}
