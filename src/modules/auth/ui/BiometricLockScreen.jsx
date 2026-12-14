import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UI_COLORS, CARD_SHADOW, HERO_SHADOW } from '../../../shared/constants/ui';
import { Button } from '../../../shared/ui';

export function BiometricLockScreen({
  user,
  unlocking,
  errorMessage,
  onUnlock,
  onSignOut,
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <View style={styles.orbMagenta} />
          <View style={styles.orbCyan} />
          <View style={styles.iconCircle}>
            <Text style={styles.iconEmoji}>🔒</Text>
          </View>
          <Text style={styles.title}>App bloqueada</Text>
          <Text style={styles.subtitle}>
            Verifica tu huella o reconocimiento facial para acceder a tu horario y tareas
            {user?.name ? `, ${user.name}` : ''}.
          </Text>
        </View>

        <View style={styles.actionCard}>
          {user?.email ? <Text style={styles.userEmail}>{user.email}</Text> : null}

          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
            </View>
          ) : null}

          <Button
            title={unlocking ? 'Verificando identidad...' : 'Desbloquear con biometría'}
            disabled={unlocking}
            onPress={onUnlock}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onSignOut}
            style={styles.logoutLink}
            disabled={unlocking}
          >
            <Text style={styles.logoutLinkText}>Cerrar sesión e ingresar con contraseña</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: UI_COLORS.background,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  heroCard: {
    backgroundColor: UI_COLORS.primary,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
    ...HERO_SHADOW,
  },
  orbMagenta: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: UI_COLORS.magenta,
    opacity: 0.28,
    top: -45,
    right: -25,
  },
  orbCyan: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: UI_COLORS.accent,
    opacity: 0.22,
    bottom: -40,
    left: -20,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconEmoji: {
    fontSize: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: UI_COLORS.surface,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontWeight: '600',
  },
  actionCard: {
    backgroundColor: UI_COLORS.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
    borderColor: UI_COLORS.borderLight,
    ...CARD_SHADOW,
  },
  userEmail: {
    fontSize: 13,
    fontWeight: '800',
    color: UI_COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 14,
  },
  errorBanner: {
    backgroundColor: UI_COLORS.dangerSoft,
    borderWidth: 1.5,
    borderColor: UI_COLORS.dangerBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  errorText: {
    color: UI_COLORS.dangerDark,
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  logoutLink: {
    marginTop: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  logoutLinkText: {
    fontSize: 13,
    fontWeight: '800',
    color: UI_COLORS.primaryVibrant,
  },
});
