import { Modal, View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { UI_COLORS, HERO_SHADOW, CARD_SHADOW } from '../constants/ui';
import { Button } from './Button';

function getStatusBadge(item) {
  if (item.granted) {
    return {
      label: 'Permitido',
      bg: UI_COLORS.successSoft,
      color: UI_COLORS.successDark,
    };
  }
  if (!item.canAskAgain) {
    return {
      label: 'En ajustes',
      bg: UI_COLORS.dangerSoft,
      color: UI_COLORS.dangerDark,
    };
  }
  return {
    label: 'Pendiente',
    bg: UI_COLORS.warningSoft,
    color: UI_COLORS.warningDark,
  };
}

export function StartupPermissionsModal({
  visible,
  permissions,
  requesting,
  onRequestSingle,
  onRequestAll,
  onOpenSettings,
  onClose,
}) {
  const pendingCount = permissions.filter((p) => !p.granted).length;
  const hasAskablePending = permissions.some((p) => !p.granted && p.canAskAgain);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.headerBanner}>
            <View style={styles.orbPink} />
            <View style={styles.orbCyan} />
            <View style={styles.badgePill}>
              <Text style={styles.badgeText}>🔐 PERMISOS PRINCIPALES</Text>
            </View>
            <Text style={styles.title}>Activa los permisos de la app</Text>
            <Text style={styles.subtitle}>
              {pendingCount === 0
                ? 'Todos los permisos principales están activos.'
                : 'Necesitamos acceso a estas funciones para ofrecerte la mejor experiencia.'}
            </Text>
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {permissions.map((item) => {
              const badge = getStatusBadge(item);
              return (
                <TouchableOpacity
                  key={item.key}
                  activeOpacity={item.granted ? 1 : 0.8}
                  disabled={item.granted || requesting}
                  onPress={() =>
                    item.canAskAgain ? onRequestSingle(item.key) : onOpenSettings()
                  }
                  style={[styles.itemRow, item.granted && styles.itemRowGranted]}
                >
                  <View style={[styles.iconTile, { backgroundColor: item.softBg }]}>
                    <Text style={styles.iconEmoji}>{item.icon}</Text>
                  </View>

                  <View style={styles.itemContent}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.itemDesc}>{item.description}</Text>
                  </View>

                  <View style={[styles.statusPill, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.statusText, { color: badge.color }]}>{badge.label}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.actions}>
            {pendingCount > 0 ? (
              <Button
                title={
                  requesting
                    ? 'Solicitando...'
                    : hasAskablePending
                    ? 'Permitir pendientes'
                    : 'Abrir Ajustes'
                }
                onPress={hasAskablePending ? onRequestAll : onOpenSettings}
                disabled={requesting}
              />
            ) : null}
            <Button
              title={pendingCount === 0 ? '¡Listo, continuar!' : 'Continuar de todas formas'}
              variant={pendingCount === 0 ? 'primary' : 'secondary'}
              onPress={onClose}
              disabled={requesting}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: UI_COLORS.overlay,
    justifyContent: 'center',
    padding: 18,
  },
  card: {
    backgroundColor: UI_COLORS.surface,
    borderRadius: 26,
    overflow: 'hidden',
    maxHeight: '88%',
    borderWidth: 1.5,
    borderColor: UI_COLORS.primaryBorder,
    ...HERO_SHADOW,
  },
  headerBanner: {
    backgroundColor: UI_COLORS.primary,
    padding: 20,
    overflow: 'hidden',
  },
  orbPink: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: UI_COLORS.magenta,
    opacity: 0.28,
    top: -40,
    right: -25,
  },
  orbCyan: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: UI_COLORS.accent,
    opacity: 0.22,
    bottom: -35,
    left: -20,
  },
  badgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '900',
    color: UI_COLORS.accentSoft,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: UI_COLORS.surface,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
    fontWeight: '600',
  },
  list: {
    padding: 16,
    maxHeight: 340,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: UI_COLORS.surfaceMuted,
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: UI_COLORS.borderLight,
    ...CARD_SHADOW,
  },
  itemRowGranted: {
    backgroundColor: '#FAFFFD',
    borderColor: UI_COLORS.successBorder,
  },
  iconTile: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconEmoji: {
    fontSize: 20,
  },
  itemContent: {
    flex: 1,
    paddingRight: 8,
  },
  itemTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: UI_COLORS.textPrimary,
    marginBottom: 2,
  },
  itemDesc: {
    fontSize: 12,
    color: UI_COLORS.textSubtle,
    lineHeight: 16,
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  actions: {
    padding: 16,
    paddingTop: 6,
    gap: 10,
  },
});
