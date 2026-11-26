import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useRepoStore } from '../store/repoStore';
import { useSettingsStore } from '../store/settingsStore';
import { View, ActivityIndicator } from 'react-native';
import Onboarding from '../components/Onboarding';
import { Colors } from '../constants/theme';

export default function RootLayout() {
  const { isAuthenticated, hasOnboarded, loadAuth, finishOnboarding } = useAuthStore();
  const { loadSavedRepo } = useRepoStore();
  const { loadSettings } = useSettingsStore();
  const segments = useSegments();
  const router = useRouter();
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadAuth(), loadSavedRepo(), loadSettings()]);
      setIsInitialLoad(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (!isInitialLoad && !hasOnboarded) {
      setShowOnboarding(true);
    }
  }, [isInitialLoad, hasOnboarded]);

  useEffect(() => {
    if (isInitialLoad) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOAuth = segments[0] === 'oauth';

    if (!isAuthenticated && !inAuthGroup && !inOAuth) {
      // Redirect to the login page if not authenticated
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Redirect to the home page if authenticated
      router.replace('/(tabs)/home');
    }
  }, [isAuthenticated, segments, isInitialLoad]);

  if (isInitialLoad) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="diff" options={{ presentation: 'modal' }} />
        <Stack.Screen name="editor" options={{ animation: 'slide_from_right' }} />
      </Stack>
      
      {showOnboarding && (
        <Onboarding 
          visible={true} 
          onFinish={() => {
            finishOnboarding();
            setShowOnboarding(false);
          }} 
        />
      )}
    </>
  );
}
