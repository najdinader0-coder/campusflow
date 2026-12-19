import { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { campusStores } from '../../data/stores';
import { formatMoney } from '../../services/money';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { OrderStatus } from '../../types/models';
import type { AppStackParamList } from '../../types/navigation';
export function OrdersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { orders, refreshOrders, cancelOrder, reorder } = useApp();
  const [filter, setFilter] = useState<OrderStatus | 'All'>('All');
  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);
  const items = orders.filter((order) => filter === 'All' || order.status === filter);
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Your orders</Text>
      <ScrollView horizontal contentContainerStyle={styles.filters} showsHorizontalScrollIndicator={false}>
        {(['All', 'Received', 'Preparing', 'On the Way', 'Delivered', 'Cancelled'] as const).map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={[styles.chip, filter === item && styles.active]}
          >
            <Text style={[styles.chipText, filter === item && styles.activeText]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {items.length ? (
        items.map((order) => {
          const store = campusStores.find((item) => item.id === order.storeId);
          return (
            <View key={order.id} style={styles.card}>
              <Text style={styles.name}>{store?.name}</Text>
              <Text style={styles.muted}>
                {order.id} · {order.slot}
              </Text>
              <Text style={styles.status}>{order.status}</Text>
              <Text style={styles.total}>{formatMoney(order.totalCents)}</Text>
              <View style={styles.actions}>
                <Pressable onPress={() => navigation.navigate('Tracking', { orderId: order.id })}>
                  <Text style={styles.action}>Track</Text>
                </Pressable>
                {order.status === 'Received' ? (
                  <Pressable onPress={() => cancelOrder(order.id)}>
                    <Text style={styles.cancel}>Cancel</Text>
                  </Pressable>
                ) : null}
                {order.status === 'Delivered' ? (
                  <Pressable onPress={() => reorder(order.id).then(() => navigation.navigate('Cart'))}>
                    <Text style={styles.action}>Reorder</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No orders here yet</Text>
          <Text style={styles.muted}>Your simulated order history will appear here.</Text>
        </View>
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { backgroundColor: colors.canvas, gap: spacing.sm, padding: spacing.lg, paddingTop: 60 },
  title: { color: colors.ink, fontSize: 30, fontWeight: '800', marginBottom: spacing.sm },
  filters: { gap: spacing.xs },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  active: { backgroundColor: colors.forest },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  activeText: { color: colors.surface },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    gap: 5,
    padding: spacing.md,
  },
  name: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  muted: { color: colors.muted, fontSize: 13 },
  status: { color: colors.forest, fontWeight: '800' },
  total: { color: colors.ink, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: 3 },
  action: { color: colors.forest, fontWeight: '800' },
  cancel: { color: colors.danger, fontWeight: '800' },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 14, padding: spacing.xl },
  emptyTitle: { color: colors.ink, fontWeight: '800', fontSize: 17 },
});
