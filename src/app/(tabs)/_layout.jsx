import { useState } from 'react';
import { Tabs, Redirect, useRouter } from 'expo-router';
import { Text, View, TouchableOpacity, Alert, Platform, StyleSheet } from 'react-native';
import { AppDataProvider } from '../../shared/context/AppDataProvider';
import { UI_COLORS } from '../../shared/constants/ui';
import { StartupPermissionsModal, QrScannerModal } from '../../shared/ui';
import { useStartupPermissions } from '../../hooks/useStartupPermissions';
import { useAuth, useBiometricLock, BiometricLockScreen } from '../../modules/auth';
import { useSchedule, ClassFormModal } from '../../modules/schedule';
import { useTasks, TaskFormModal } from '../../modules/tasks';

function TabIcon({ emoji, focused }) {
  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      <Text style={styles.iconEmoji}>{emoji}</Text>
    </View>
  );
}

function HeaderActions({
  user,
  onSignOut,
  onOpenQr,
  biometricAvailable,
  onLockNow,
}) {
  const handleLogoutPress = () => {
    const message = `¿Deseas cerrar la sesión${user?.email ? ` de ${user.email}` : ''}?`;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Cerrar sesión\n\n${message}`)) {
        onSignOut?.();
      }
      return;
    }

    Alert.alert('Cerrar sesión', message, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: onSignOut },
    ]);
  };

  return (
    <View style={styles.headerActions}>
      {biometricAvailable ? (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onLockNow}
          style={styles.headerPillBtn}
          accessibilityLabel="Bloquear con biometría"
        >
          <Text style={styles.headerPillText}>🔒</Text>
        </TouchableOpacity>
      ) : null}

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onOpenQr}
        style={styles.headerPillBtn}
        accessibilityLabel="Escanear código QR"
      >
        <Text style={styles.headerPillText}>📷 QR</Text>
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.8} onPress={handleLogoutPress} style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Salir</Text>
      </TouchableOpacity>
    </View>
  );
}

function AuthenticatedTabs({ user, onSignOut, biometricAvailable, onLockNow }) {
  const router = useRouter();
  const { classes, addClass, updateClass } = useSchedule();
  const { tasks, addTask, updateTask } = useTasks();
  const {
    permissions,
    modalVisible,
    requesting,
    handleRequestSingle,
    handleRequestAll,
    handleOpenSettings,
    closeModal,
  } = useStartupPermissions();

  const [qrVisible, setQrVisible] = useState(false);
  const [qrClassModal, setQrClassModal] = useState({ visible: false, prefill: null });
  const [qrTaskModal, setQrTaskModal] = useState({ visible: false, prefill: null });

  return (
    <>
      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: UI_COLORS.primary,
          },
          headerTintColor: UI_COLORS.surface,
          headerTitleStyle: {
            fontWeight: '800',
            fontSize: 19,
            letterSpacing: 0.3,
          },
          headerShadowVisible: false,
          headerRight: () => (
            <HeaderActions
              user={user}
              onSignOut={onSignOut}
              onOpenQr={() => setQrVisible(true)}
              biometricAvailable={biometricAvailable}
              onLockNow={onLockNow}
            />
          ),
          tabBarActiveTintColor: UI_COLORS.primaryVibrant,
          tabBarInactiveTintColor: UI_COLORS.textSubtle,
          tabBarStyle: {
            backgroundColor: UI_COLORS.surface,
            borderTopWidth: 1.5,
            borderTopColor: UI_COLORS.borderLight,
            height: 64,
            paddingTop: 6,
            paddingBottom: 8,
          },
          tabBarLabelStyle: {
            fontWeight: '700',
            fontSize: 12,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Hoy',
            tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="schedule"
          options={{
            title: 'Horario',
            tabBarIcon: ({ focused }) => <TabIcon emoji="📚" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="tasks"
          options={{
            title: 'Tareas',
            tabBarIcon: ({ focused }) => <TabIcon emoji="✅" focused={focused} />,
          }}
        />
      </Tabs>

      <StartupPermissionsModal
        visible={modalVisible}
        permissions={permissions}
        requesting={requesting}
        onRequestSingle={handleRequestSingle}
        onRequestAll={handleRequestAll}
        onOpenSettings={handleOpenSettings}
        onClose={closeModal}
      />

      <QrScannerModal
        visible={qrVisible}
        onClose={() => setQrVisible(false)}
        onCreateClass={(prefill) => setQrClassModal({ visible: true, prefill })}
        onCreateTask={(prefill) => setQrTaskModal({ visible: true, prefill })}
        onOpenClassById={(id) => {
          const found = classes.find((c) => c.id === id);
          if (found) {
            setQrClassModal({ visible: true, prefill: found });
          } else {
            Alert.alert('No encontrada', 'No existe ninguna clase con ese código en tu cuenta.');
          }
        }}
        onOpenTaskById={(id) => {
          const found = tasks.find((t) => t.id === id);
          if (found) {
            setQrTaskModal({ visible: true, prefill: found });
          } else {
            Alert.alert('No encontrada', 'No existe ninguna actividad con ese código en tu cuenta.');
          }
        }}
        onSearchSchedule={(query) =>
          router.push({ pathname: '/(tabs)/schedule', params: { search: query } })
        }
        onSearchTasks={(query) =>
          router.push({ pathname: '/(tabs)/tasks', params: { search: query } })
        }
      />

      <ClassFormModal
        visible={qrClassModal.visible}
        initialClass={qrClassModal.prefill}
        onClose={() => setQrClassModal({ visible: false, prefill: null })}
        onSave={(payload) =>
          qrClassModal.prefill?.id
            ? updateClass(qrClassModal.prefill.id, payload)
            : addClass(payload)
        }
      />

      <TaskFormModal
        visible={qrTaskModal.visible}
        initialTask={qrTaskModal.prefill}
        classes={classes}
        onClose={() => setQrTaskModal({ visible: false, prefill: null })}
        onSave={(payload, pendingPhoto) =>
          qrTaskModal.prefill?.id
            ? updateTask(qrTaskModal.prefill.id, payload, pendingPhoto)
            : addTask(payload, pendingPhoto)
        }
      />
    </>
  );
}

export default function TabLayout() {
  const { user, isAuthenticated, sessionRestored, signOut } = useAuth();
  const {
    biometricAvailable,
    isLocked,
    unlocking,
    lockError,
    unlock,
    lockNow,
  } = useBiometricLock({ isAuthenticated, sessionRestored });

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  if (isLocked) {
    return (
      <BiometricLockScreen
        user={user}
        unlocking={unlocking}
        errorMessage={lockError}
        onUnlock={unlock}
        onSignOut={signOut}
      />
    );
  }

  return (
    <AppDataProvider key={user?.id || 'authenticated'}>
      <AuthenticatedTabs
        user={user}
        onSignOut={signOut}
        biometricAvailable={biometricAvailable}
        onLockNow={lockNow}
      />
    </AppDataProvider>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 12,
  },
  iconPillActive: {
    backgroundColor: UI_COLORS.primaryLight,
  },
  iconEmoji: {
    fontSize: 18,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 12,
  },
  headerPillBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  headerPillText: {
    color: UI_COLORS.surface,
    fontSize: 12.5,
    fontWeight: '800',
  },
  logoutBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  logoutText: {
    color: UI_COLORS.surface,
    fontSize: 12.5,
    fontWeight: '800',
  },
});
