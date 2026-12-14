import { Tabs, Redirect } from 'expo-router';
import { Text, View, TouchableOpacity, Alert, Platform, StyleSheet } from 'react-native';
import { AppDataProvider } from '../../shared/context/AppDataProvider';
import { UI_COLORS } from '../../shared/constants/ui';
import { StartupPermissionsModal } from '../../shared/ui';
import { useStartupPermissions } from '../../hooks/useStartupPermissions';
import { useAuth } from '../../modules/auth';

function TabIcon({ emoji, focused }) {
  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      <Text style={styles.iconEmoji}>{emoji}</Text>
    </View>
  );
}

function HeaderLogoutButton({ user, onSignOut }) {
  const handlePress = () => {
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
    <TouchableOpacity activeOpacity={0.8} onPress={handlePress} style={styles.logoutBtn}>
      <Text style={styles.logoutText}>Salir</Text>
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  const { user, isAuthenticated, signOut } = useAuth();
  const {
    permissions,
    modalVisible,
    requesting,
    handleRequestSingle,
    handleRequestAll,
    handleOpenSettings,
    closeModal,
  } = useStartupPermissions();

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <AppDataProvider key={user?.id || 'authenticated'}>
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
          headerRight: () => <HeaderLogoutButton user={user} onSignOut={signOut} />,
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
  logoutBtn: {
    marginRight: 14,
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
