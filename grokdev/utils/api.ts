import { useAuthStore } from '../store/authStore';

let isLoggingOut = false;

/**
 * Wrapper around fetch that automatically signs the user out if the backend
 * returns 401 (e.g. an expired 7-day JWT), preventing silent broken sessions.
 */
export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const response = await fetch(input, init);

  if (response.status === 401 && !isLoggingOut) {
    const { isAuthenticated, logout } = useAuthStore.getState();
    if (isAuthenticated) {
      isLoggingOut = true;
      try {
        await logout();
      } finally {
        isLoggingOut = false;
      }
    }
  }

  return response;
}
