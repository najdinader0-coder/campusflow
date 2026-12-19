import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getStoreAvailability } from '../services/storeAvailability';
import { colors, spacing } from '../theme';
import type { CampusStore } from '../types/models';
import { StoreImage } from './Photo';
export function StoreCard({ store, onPress, now }: { store: CampusStore; onPress?: () => void; now?: Date }) {
  const availability = getStoreAvailability(store, now);
  return (
    <Pressable
      accessibilityLabel={`View ${store.name}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <StoreImage alt={store.imageAlt} style={styles.image} uri={store.imageUrl} />
      <View style={styles.content}>
        <View style={styles.titleLine}>
          <Text numberOfLines={1} style={styles.name}>
            {store.name}
          </Text>
          <View style={styles.rating}>
            <Ionicons color={colors.amber} name="star" size={13} />
            <Text style={styles.ratingText}>{store.rating}</Text>
          </View>
        </View>
        <Text numberOfLines={2} style={styles.description}>
          {store.description}
        </Text>
        <View style={styles.meta}>
          <View style={[styles.statusPill, !availability.isOpen && styles.closedPill]}>
            <Text style={[styles.status, !availability.isOpen && styles.closed]}>{availability.label}</Text>
          </View>
          <Text style={styles.detail}>{store.eta}</Text>
        </View>
        <Text numberOfLines={1} style={styles.location}>
          {store.location} · {availability.detail}
        </Text>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    overflow: 'hidden',
    padding: spacing.sm,
  },
  image: { borderRadius: 12, height: 108, width: 100 },
  content: { flex: 1, gap: 5, paddingVertical: 2 },
  titleLine: { alignItems: 'center', flexDirection: 'row', gap: spacing.xs, justifyContent: 'space-between' },
  name: { color: colors.ink, flex: 1, fontSize: 16, fontWeight: '800' },
  rating: { alignItems: 'center', flexDirection: 'row', gap: 2 },
  ratingText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  description: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  meta: { alignItems: 'center', flexDirection: 'row', gap: spacing.xs, marginTop: 2 },
  statusPill: { backgroundColor: colors.mint, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
  closedPill: { backgroundColor: '#FBE5E5' },
  status: { color: colors.forest, fontSize: 11, fontWeight: '800' },
  closed: { color: colors.danger },
  detail: { color: colors.muted, fontSize: 12 },
  location: { color: colors.muted, fontSize: 11 },
  pressed: { opacity: 0.8 },
});
