const LIVE_API_URL = 'https://grokdev-api.vercel.app';

/**
 * Dynamically determines the API Base URL.
 * Defaults to the live Vercel backend unless overridden by EXPO_PUBLIC_API_BASE_URL.
 */
const getApiBaseUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;

  return LIVE_API_URL;
};

export const API_BASE_URL = getApiBaseUrl();
console.log('[Connection] Initialized with API_BASE_URL:', API_BASE_URL);
