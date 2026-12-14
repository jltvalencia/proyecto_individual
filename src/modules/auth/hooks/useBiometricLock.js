import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getBiometricAvailability,
  authenticateWithBiometrics,
} from '../../../shared/services/biometricService';

const BIOMETRIC_PREF_KEY = 'horario_biometric_lock_enabled_v1';
const BACKGROUND_LOCK_THRESHOLD_MS = 3000;

export function useBiometricLock({ isAuthenticated, sessionRestored }) {
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [lockError, setLockError] = useState('');

  const promptingRef = useRef(false);
  const initialCheckedRef = useRef(false);
  const backgroundAtRef = useRef(null);
  const appStateRef = useRef(AppState.currentState);

  const unlock = useCallback(async () => {
    if (promptingRef.current || Platform.OS === 'web') return true;
    promptingRef.current = true;
    setUnlocking(true);
    setLockError('');

    try {
      const result = await authenticateWithBiometrics();
      if (result.success) {
        setIsLocked(false);
        return true;
      }

      setLockError(
        result.error === 'user_cancel' || result.error === 'system_cancel'
          ? 'Autenticación cancelada. Toca Desbloquear para intentar de nuevo.'
          : 'No se pudo verificar tu identidad. Intenta nuevamente.'
      );
      return false;
    } finally {
      promptingRef.current = false;
      setUnlocking(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      initialCheckedRef.current = false;
      setIsLocked(false);
      setLockError('');
      return;
    }

    if (Platform.OS === 'web' || initialCheckedRef.current) return;
    initialCheckedRef.current = true;

    let active = true;
    (async () => {
      const [storedPref, availability] = await Promise.all([
        AsyncStorage.getItem(BIOMETRIC_PREF_KEY).catch(() => null),
        getBiometricAvailability(),
      ]);

      if (!active) return;

      const enabled = storedPref === null ? true : storedPref === 'true';
      setBiometricEnabled(enabled);
      setBiometricAvailable(availability.ready);

      if (sessionRestored && enabled && availability.ready) {
        setIsLocked(true);
        await unlock();
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticated, sessionRestored, unlock]);

  useEffect(() => {
    if (!isAuthenticated || Platform.OS === 'web') return;

    const subscription = AppState.addEventListener('change', async (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (nextState === 'background') {
        backgroundAtRef.current = Date.now();
        return;
      }

      if (
        prevState === 'background' &&
        nextState === 'active' &&
        backgroundAtRef.current &&
        Date.now() - backgroundAtRef.current >= BACKGROUND_LOCK_THRESHOLD_MS
      ) {
        backgroundAtRef.current = null;
        if (biometricEnabled && biometricAvailable && !isLocked) {
          setIsLocked(true);
          await unlock();
        }
      }
    });

    return () => subscription.remove();
  }, [isAuthenticated, biometricEnabled, biometricAvailable, isLocked, unlock]);

  const toggleBiometricEnabled = useCallback(
    async (nextValue) => {
      const target = typeof nextValue === 'boolean' ? nextValue : !biometricEnabled;
      setBiometricEnabled(target);
      try {
        await AsyncStorage.setItem(BIOMETRIC_PREF_KEY, String(target));
      } catch (err) {
        console.warn('No se pudo guardar preferencia biométrica:', err);
      }
    },
    [biometricEnabled]
  );

  const lockNow = useCallback(async () => {
    const availability = await getBiometricAvailability();
    setBiometricAvailable(availability.ready);
    if (!availability.ready) return false;
    setIsLocked(true);
    return unlock();
  }, [unlock]);

  return {
    biometricAvailable,
    biometricEnabled,
    isLocked,
    unlocking,
    lockError,
    unlock,
    lockNow,
    toggleBiometricEnabled,
  };
}
