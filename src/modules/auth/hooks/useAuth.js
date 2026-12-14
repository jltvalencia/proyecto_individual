import { useState, useEffect, useCallback, useContext, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../../../shared/context/contexts';
import { configureApiAuth } from '../../../shared/services/apiClient';
import {
  loginRequest,
  registerRequest,
  refreshSessionRequest,
  fetchMeRequest,
  logoutRequest,
} from '../services/authService';

const AUTH_STORAGE_KEY = 'horario_auth_session_v1';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [sessionRestored, setSessionRestored] = useState(false);

  const sessionRef = useRef(null);
  const refreshPromiseRef = useRef(null);

  const persistAuth = useCallback(async (nextSession, nextUser) => {
    sessionRef.current = nextSession;
    setSession(nextSession);
    setUser(nextUser);
    try {
      if (nextSession && nextUser) {
        await AsyncStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ session: nextSession, user: nextUser })
        );
      } else {
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (err) {
      console.warn('No se pudo persistir la sesión:', err);
    }
  }, []);

  const clearAuth = useCallback(async () => {
    setSessionRestored(false);
    await persistAuth(null, null);
  }, [persistAuth]);

  const refreshAccessToken = useCallback(async () => {
    const refreshToken = sessionRef.current?.refresh_token;
    if (!refreshToken) return null;

    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    refreshPromiseRef.current = (async () => {
      const res = await refreshSessionRequest(refreshToken);
      if (res.ok && res.raw?.session && res.raw?.user) {
        await persistAuth(res.raw.session, res.raw.user);
        return res.raw.session.access_token;
      }
      return null;
    })().finally(() => {
      refreshPromiseRef.current = null;
    });

    return refreshPromiseRef.current;
  }, [persistAuth]);

  useEffect(() => {
    configureApiAuth({
      getAccessToken: () => sessionRef.current?.access_token ?? null,
      refreshAccessToken,
      onUnauthorized: () => {
        clearAuth();
      },
    });
  }, [refreshAccessToken, clearAuth]);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (!stored) return;

        const parsed = JSON.parse(stored);
        if (!parsed?.session?.access_token || !parsed?.user) {
          await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
          return;
        }

        if (!active) return;
        sessionRef.current = parsed.session;
        setSession(parsed.session);
        setUser(parsed.user);
        setSessionRestored(true);

        const meRes = await fetchMeRequest();
        if (!active) return;

        if (meRes.ok && meRes.raw?.user) {
          await persistAuth(sessionRef.current, meRes.raw.user);
        } else if (meRes.status === 401) {
          await clearAuth();
        }
      } catch (err) {
        console.warn('Error restaurando sesión:', err);
      } finally {
        if (active) setInitializing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [persistAuth, clearAuth]);

  const signIn = useCallback(
    async ({ email, password }) => {
      const res = await loginRequest({ email, password });
      if (res.ok && res.raw?.session && res.raw?.user) {
        setSessionRestored(false);
        await persistAuth(res.raw.session, res.raw.user);
        return { ok: true, user: res.raw.user, error: null };
      }
      return {
        ok: false,
        user: null,
        error: res.error || { message: 'No se pudo iniciar sesión.' },
      };
    },
    [persistAuth]
  );

  const signUp = useCallback(
    async ({ name, email, password, confirmPassword }) => {
      const res = await registerRequest({ name, email, password, confirmPassword });
      if (res.ok && res.raw?.session && res.raw?.user) {
        setSessionRestored(false);
        await persistAuth(res.raw.session, res.raw.user);
        return { ok: true, user: res.raw.user, error: null };
      }
      return {
        ok: false,
        user: null,
        error: res.error || { message: 'No se pudo crear la cuenta.' },
      };
    },
    [persistAuth]
  );

  const signOut = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Ignoramos errores de red al cerrar sesión localmente
    }
    await clearAuth();
  }, [clearAuth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        initializing,
        sessionRestored,
        isAuthenticated: Boolean(session?.access_token && user),
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.');
  }
  return ctx;
}
