import React, { useEffect, useRef } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Image, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { Colors, Font, Radius, Spacing } from '../constants/theme';

import { API_BASE_URL } from '../constants/Config';

const GROK_LOGO = require('../assets/Grok-trans.png');

export default function OAuthCallback() {
  const { code, error } = useLocalSearchParams<{ code?: string; error?: string }>();
  const { setAuth } = useAuthStore();
  const router = useRouter();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    if (error || !code) {
      handled.current = true;
      if (error) {
        Alert.alert('GitHub Sign-In Cancelled', 'Authorization was not completed.');
      }
      router.replace('/(auth)/login');
      return;
    }

    handled.current = true;
    exchangeCode();
  }, [code, error]);

  const exchangeCode = async () => {
    try {
      const redirectUri = `${API_BASE_URL}/auth/github/callback`;
      const response = await fetch(`${API_BASE_URL}/auth/github`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, redirectUri }),
      });

      const data = await response.json();

      if (response.ok && data.user && data.token) {
        await setAuth(data.user, data.token);
        router.replace('/(tabs)/home');
      } else {
        Alert.alert('Sign-In Failed', data.error || 'Could not complete GitHub sign-in.');
        router.replace('/(auth)/login');
      }
    } catch {
      Alert.alert('Connection Error', 'Network error while completing GitHub sign-in.');
      router.replace('/(auth)/login');
    }
  };

  return (
    <View style={styles.container} pointerEvents="box-only">
      <View style={styles.card}>
        <Image source={GROK_LOGO} style={styles.logo} resizeMode="contain" />
        <ActivityIndicator size="large" color={Colors.accent} style={styles.spinner} />
        <Text style={styles.title}>Signing in with GitHub</Text>
        <Text style={styles.text}>Connecting your account and repositories...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  card: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxxl,
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 38,
    marginBottom: Spacing.xxl,
  },
  spinner: {
    marginBottom: Spacing.lg,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Font.sizeLG,
    fontWeight: '600',
    fontFamily: Font.sans,
    textAlign: 'center',
  },
  text: {
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    fontSize: Font.sizeMD,
    fontFamily: Font.sans,
    textAlign: 'center',
    lineHeight: 20,
  },
});
