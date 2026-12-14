import { Tabs } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { AppDataProvider } from '../shared/context/AppDataProvider';
import { UI_COLORS } from '../shared/constants/ui';
import { StartupPermissionsModal } from '../shared/ui';
import { useStartupPermissions } from '../hooks/useStartupPermissions';

function TabIcon({ emoji, focused }) {
  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      <Text style={styles.iconEmoji}>{emoji}</Text>
    </View>
  );
}

export default function TabLayout() {
  const {
    permissions,
    modalVisible,
    requesting,
    handleRequestSingle,
    handleRequestAll,
    handleOpenSettings,
    closeModal,
  } = useStartupPermissions();

  return (
    <AppDataProvider>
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
});
