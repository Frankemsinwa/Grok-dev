import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, Image, ActivityIndicator, AppState } from 'react-native';
import * as Linking from 'expo-linking';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, Radius, Spacing } from '../../constants/theme';
import { API_BASE_URL } from '../../constants/Config';

const GROK_LOGO = require('../../assets/Grok-trans.png');

export default function LoginScreen() {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const pendingOAuthRef = useRef(false);

  useEffect(() => {
    const urlSub = Linking.addEventListener('url', ({ url }) => {
      if (url && url.includes('oauth')) {
        pendingOAuthRef.current = true;
        setIsAuthenticating(true);
      }
    });

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && isAuthenticating) {
        // Give deep-link routing a moment to navigate to /oauth; if user cancelled, reset button.
        setTimeout(() => {
          if (!pendingOAuthRef.current) {
            setIsAuthenticating(false);
          }
        }, 1200);
      }
    });

    return () => {
      urlSub.remove();
      appStateSub.remove();
    };
  }, [isAuthenticating]);

  const handleGitHubAuth = async () => {
    if (isAuthenticating) return;
    try {
      pendingOAuthRef.current = false;
      setIsAuthenticating(true);
      const appRedirect = Linking.createURL('oauth');
      const authUrl = `${API_BASE_URL}/auth/github/start?app_redirect=${encodeURIComponent(appRedirect)}`;
      await Linking.openURL(authUrl);
    } catch (error: any) {
      setIsAuthenticating(false);
      Alert.alert('Connection Error', error.message || 'Failed to open GitHub authentication.');
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <Image source={GROK_LOGO} style={styles.logo} resizeMode="contain" />
          </View>

          <Text style={styles.title}>Welcome</Text>
          <Text style={styles.subtitle}>
            Sign in to connect your GitHub repositories and start coding.
          </Text>

          <View style={styles.card}>
            <TouchableOpacity
              style={[styles.githubButton, isAuthenticating && styles.githubButtonDisabled]}
              onPress={handleGitHubAuth}
              disabled={isAuthenticating}
              activeOpacity={0.85}
            >
              {isAuthenticating ? (
                <>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.githubButtonText}>Connecting to GitHub...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="logo-github" size={22} color="#fff" />
                  <Text style={styles.githubButtonText}>Continue with GitHub</Text>
                </>
              )}
            </TouchableOpacity>

            <Text style={styles.terms}>
              By continuing, you authorize GrokDev to access your repositories and user profile.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
  },
  logo: {
    width: 160,
    height: 50,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Font.sizeXXXL,
    fontWeight: '700',
    fontFamily: Font.sans,
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Font.sizeLG,
    fontFamily: Font.sans,
    textAlign: 'center',
    lineHeight: 24,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xxxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
  },
  githubButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    height: 54,
    width: '100%',
    gap: Spacing.md,
  },
  githubButtonDisabled: {
    opacity: 0.75,
  },
  githubButtonText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: Font.sizeLG,
    fontFamily: Font.sans,
  },
  terms: {
    color: Colors.textMuted,
    fontSize: Font.sizeSM,
    textAlign: 'center',
    marginTop: Spacing.lg,
    lineHeight: 18,
    paddingHorizontal: Spacing.sm,
  },
});
