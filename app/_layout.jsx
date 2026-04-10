import '../global.css';
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { initDatabase } from '../src/db/database';

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const { setColorScheme } = useColorScheme();

  useEffect(() => {
    // Forzar dark mode global
    setColorScheme('dark');
    initDatabase()
      .then(() => setReady(true))
      .catch(e => setError(e.message));
  }, []);

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-dark-bg px-8">
        <Text className="text-danger text-base text-center">{error}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View className="flex-1 justify-center items-center bg-dark-bg gap-3">
        <ActivityIndicator size="large" color="#0A84FF" />
        <Text className="text-label-tertiary text-sm">Iniciando Homelist…</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}
