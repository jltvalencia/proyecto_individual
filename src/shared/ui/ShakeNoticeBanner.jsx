import { View, Text, StyleSheet } from 'react-native';
import { UI_COLORS } from '../constants/ui';

export function ShakeNoticeBanner({ visible }) {
  if (!visible) return null;

  return (
    <View style={styles.pill}>
      <Text style={styles.text}>🔄 Actualizado al agitar el teléfono</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'center',
    backgroundColor: UI_COLORS.accentSoft,
    borderWidth: 1,
    borderColor: UI_COLORS.accentBorder,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 10,
  },
  text: {
    fontSize: 12,
    fontWeight: '800',
    color: UI_COLORS.accentDark,
  },
});
