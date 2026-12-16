import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DAY_SHORT_NAMES } from '../../../shared/constants/schedule';
import { UI_COLORS, CARD_SHADOW } from '../../../shared/constants/ui';
import { formatTimeShort } from '../../../shared/utils/dateTime';
import { shareService } from '../../peripherals/container';

function withHexAlpha(hex, alphaHex, fallback) {
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? `${hex}${alphaHex}` : fallback;
}

export function ClassCard({ item, onEdit, onDelete }) {
  const start = formatTimeShort(item.start_time);
  const end = formatTimeShort(item.end_time);
  const accentColor = item.color || UI_COLORS.primaryVibrant;
  const softBg = withHexAlpha(accentColor, '1A', UI_COLORS.primaryLight);
  const softBorder = withHexAlpha(accentColor, '40', UI_COLORS.primaryBorder);
  const initial = (item.subject || '?').trim().charAt(0).toUpperCase();
  const hasGps = typeof item.latitude === 'number' && typeof item.longitude === 'number';

  return (
    <View style={[styles.card, { borderLeftColor: accentColor, borderColor: softBorder }]}>
      <View style={[styles.avatar, { backgroundColor: softBg, borderColor: softBorder }]}>
        <Text style={[styles.avatarText, { color: accentColor }]}>{initial}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.subject}>{item.subject}</Text>
        <View style={styles.pillsRow}>
          <View style={[styles.dayPill, { backgroundColor: softBg }]}>
            <Text style={[styles.dayPillText, { color: accentColor }]}>
              {DAY_SHORT_NAMES[item.day_of_week] || ''}
            </Text>
          </View>
          <Text style={styles.meta}>
            🕒 {start} - {end}
            {item.room ? `  •  📍 ${item.room}` : ''}
            {hasGps ? '  •  🛰️ GPS' : ''}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => void shareService.shareClass(item)}
          style={styles.shareBtn}
          accessibilityLabel="Compartir clase"
        >
          <Text style={styles.shareText}>📤</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onEdit(item)}
          style={styles.editBtn}
        >
          <Text style={styles.editText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onDelete(item.id, item.subject)}
          style={styles.deleteBtn}
        >
          <Text style={styles.deleteText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: UI_COLORS.surface,
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
    borderLeftWidth: 6,
    borderWidth: 1,
    ...CARD_SHADOW,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '900',
  },
  info: { flex: 1, paddingRight: 8 },
  subject: { fontSize: 16, fontWeight: '800', color: UI_COLORS.textPrimary, marginBottom: 5 },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  dayPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  dayPillText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  meta: { fontSize: 12.5, color: UI_COLORS.textSubtle, fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  shareBtn: {
    backgroundColor: UI_COLORS.accentSoft,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  shareText: { fontSize: 12 },
  editBtn: {
    backgroundColor: UI_COLORS.primaryLight,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  deleteBtn: {
    backgroundColor: UI_COLORS.dangerSoft,
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 10,
  },
  editText: { color: UI_COLORS.primary, fontWeight: '800', fontSize: 12 },
  deleteText: { color: UI_COLORS.danger, fontWeight: '800', fontSize: 13 },
});
