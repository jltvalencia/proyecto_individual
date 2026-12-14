import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import {
  getStartupPermissionsStatus,
  requestMissingStartupPermissions,
  requestSingleStartupPermission,
} from '../shared/services/permissionsService';

export function useStartupPermissions() {
  const [permissions, setPermissions] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const startedRef = useRef(false);

  const refreshStatuses = useCallback(async () => {
    const statuses = await getStartupPermissionsStatus();
    setPermissions(statuses);
    return statuses;
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' || startedRef.current) return;
    startedRef.current = true;

    let active = true;
    (async () => {
      const initial = await getStartupPermissionsStatus();
      if (!active) return;

      const hasPending = initial.some((item) => !item.granted);
      if (!hasPending) {
        setPermissions(initial);
        return;
      }

      setRequesting(true);
      try {
        const updated = await requestMissingStartupPermissions();
        if (!active) return;
        setPermissions(updated);
        if (updated.some((item) => !item.granted)) {
          setModalVisible(true);
        }
      } finally {
        if (active) setRequesting(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!modalVisible || Platform.OS === 'web') return;

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshStatuses();
      }
    });

    return () => subscription.remove();
  }, [modalVisible, refreshStatuses]);

  const handleRequestSingle = useCallback(async (key) => {
    setRequesting(true);
    try {
      const updatedItem = await requestSingleStartupPermission(key);
      if (updatedItem) {
        setPermissions((prev) => prev.map((item) => (item.key === key ? updatedItem : item)));
      }
    } finally {
      setRequesting(false);
    }
  }, []);

  const handleRequestAll = useCallback(async () => {
    setRequesting(true);
    try {
      const updated = await requestMissingStartupPermissions();
      setPermissions(updated);
    } finally {
      setRequesting(false);
    }
  }, []);

  const handleOpenSettings = useCallback(() => {
    Linking.openSettings();
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  return {
    permissions,
    modalVisible,
    requesting,
    handleRequestSingle,
    handleRequestAll,
    handleOpenSettings,
    closeModal,
  };
}
