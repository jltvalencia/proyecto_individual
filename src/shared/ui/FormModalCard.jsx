import { View, Text, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Button } from './Button';
import { UI_COLORS, HERO_SHADOW } from '../constants/ui';

export function FormModalCard({
  title,
  onClose,
  onSave,
  saveLabel = 'Guardar',
  saving = false,
  children,
}) {
  return (
    <KeyboardAvoidingView
      style={styles.overlay}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <View style={styles.topStrip} />
        <View style={styles.handle} />
        <Text style={styles.title}>{title}</Text>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        <View style={styles.actions}>
          <View style={styles.actionItem}>
            <Button title="Cancelar" variant="secondary" onPress={onClose} disabled={saving} />
          </View>
          <View style={styles.actionItem}>
            <Button
              title={saving ? 'Guardando...' : saveLabel}
              onPress={onSave}
              disabled={saving}
            />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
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
    padding: 22,
    maxHeight: '88%',
    borderWidth: 1.5,
    borderColor: UI_COLORS.primaryBorder,
    overflow: 'hidden',
    ...HERO_SHADOW,
  },
  topStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: UI_COLORS.primaryVibrant,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: UI_COLORS.primaryBorder,
    marginTop: 4,
    marginBottom: 14,
  },
  title: {
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 16,
    color: UI_COLORS.primaryDark,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  actionItem: { flex: 1 },
});
