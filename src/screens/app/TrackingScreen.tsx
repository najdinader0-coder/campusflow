import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { campusStores } from '../../data/stores';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { AppStackParamList } from '../../types/navigation';
const steps = ['Received', 'Preparing', 'On the Way', 'Delivered'];
type Props = NativeStackScreenProps<AppStackParamList, 'Tracking'>;
export function TrackingScreen({ route }: Props) {
  const { orders, rateOrder, clockMode, clockNow, advanceDemoMinutes, useRealClock } = useApp();
  const order = orders.find((item) => item.id === route.params.orderId);
  if (!order) return null;
  const store = campusStores.find((item) => item.id === order.storeId);
  const activeIndex = steps.indexOf(order.status);
  const cancelled = order.status === 'Cancelled';
  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.eyebrow}>SIMULATED DELIVERY</Text>
      <Text style={styles.title}>
        {cancelled
          ? 'Order cancelled'
          : order.status === 'Delivered'
            ? 'Delivered successfully'
            : 'Your order is moving'}
      </Text>
      <Text style={styles.sub}>
        {store?.name} - {order.id}
      </Text>
      {cancelled ? (
        <View style={styles.cancelled}>
          <Text style={styles.cancelledTitle}>This order will not progress further.</Text>
          <Text style={styles.cancelledText}>
            {order.paymentMethod === 'wallet'
              ? 'Your simulated wallet refund has been recorded.'
              : 'No wallet refund was required for cash payment.'}
          </Text>
        </View>
      ) : (
        <View style={styles.timeline}>
          {steps.map((step, index) => {
            const completed = index < activeIndex;
            const current = index === activeIndex;
            return (
              <View key={step} style={styles.step}>
                <View style={[styles.dot, completed && styles.dotCompleted, current && styles.dotCurrent]}>
                  <Text style={styles.dotText}>{completed ? '✓' : current ? String(index + 1) : ''}</Text>
                </View>
                <View>
                  <Text style={[styles.stepName, (completed || current) && styles.stepNameActive]}>
                    {step}
                  </Text>
                  <Text style={[styles.stepText, current && styles.currentText]}>
                    {current ? 'Current status' : completed ? 'Completed' : 'Upcoming'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Courier - {order.courierName}</Text>
        <Text style={styles.cardText}>Delivering to {order.location.label}</Text>
        <Text style={styles.cardText}>
          Scheduled: {order.deliveryDate} at {order.slot}
        </Text>
      </View>
      {__DEV__ ? (
        <View style={styles.demo}>
          <Text style={styles.demoTitle}>Development tracking controls</Text>
          <Text style={styles.demoText}>
            Clock: {clockMode === 'demo' ? 'Demo mode' : 'Real time'} ({clockNow.toLocaleString()})
          </Text>
          <View style={styles.demoActions}>
            <Pressable onPress={() => advanceDemoMinutes(30)} style={styles.demoButton}>
              <Text style={styles.demoButtonText}>+30 min</Text>
            </Pressable>
            <Pressable onPress={() => advanceDemoMinutes(20)} style={styles.demoButton}>
              <Text style={styles.demoButtonText}>+20 min</Text>
            </Pressable>
            <Pressable onPress={() => advanceDemoMinutes(30)} style={styles.demoButton}>
              <Text style={styles.demoButtonText}>+30 min</Text>
            </Pressable>
          </View>
          {clockMode === 'demo' ? (
            <Pressable onPress={useRealClock}>
              <Text style={styles.realTime}>Return to real time</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {order.status === 'Delivered' ? (
        <View style={styles.rate}>
          <Text style={styles.cardTitle}>Rate this order</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <Text key={rating} onPress={() => rateOrder(order.id, rating)} style={styles.star}>
                {rating <= (order.rating ?? 0) ? '★' : '☆'}
              </Text>
            ))}
          </View>
        </View>
      ) : null}
      <Text style={styles.note}>
        Status timing follows the selected delivery window: preparation begins 30 minutes before the slot,
        courier handoff begins 10 minutes before it, and delivery completes at slot end.
      </Text>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.canvas,
    flexGrow: 1,
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: 70,
  },
  eyebrow: { color: colors.forest, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  title: { color: colors.ink, fontSize: 30, fontWeight: '800' },
  sub: { color: colors.muted },
  timeline: { backgroundColor: colors.surface, borderRadius: 16, gap: spacing.md, padding: spacing.lg },
  step: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  dot: {
    alignItems: 'center',
    backgroundColor: colors.line,
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  dotCompleted: { backgroundColor: colors.forest },
  dotCurrent: { backgroundColor: colors.lime, borderColor: colors.forest, borderWidth: 2 },
  dotText: { color: colors.surface, fontSize: 11, fontWeight: '900' },
  stepName: { color: colors.muted, fontWeight: '800' },
  stepNameActive: { color: colors.ink },
  stepText: { color: colors.muted, fontSize: 12 },
  currentText: { color: colors.forest, fontWeight: '800' },
  card: { backgroundColor: colors.mint, borderRadius: 14, gap: 4, padding: spacing.md },
  cardTitle: { color: colors.forestDark, fontWeight: '800' },
  cardText: { color: colors.forestDark, fontSize: 13 },
  cancelled: { backgroundColor: '#FBE5E5', borderRadius: 14, padding: spacing.md },
  cancelledTitle: { color: colors.danger, fontWeight: '800' },
  cancelledText: { color: colors.danger, fontSize: 13, lineHeight: 19, marginTop: 4 },
  demo: {
    backgroundColor: colors.surface,
    borderColor: colors.forest,
    borderRadius: 14,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  demoTitle: { color: colors.forest, fontWeight: '800' },
  demoText: { color: colors.muted, fontSize: 12 },
  demoActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  demoButton: { backgroundColor: colors.forest, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  demoButtonText: { color: colors.surface, fontSize: 12, fontWeight: '800' },
  realTime: { color: colors.forest, fontSize: 12, fontWeight: '800' },
  rate: { backgroundColor: colors.surface, borderRadius: 14, gap: spacing.xs, padding: spacing.md },
  stars: { flexDirection: 'row', gap: spacing.xs },
  star: { color: colors.amber, fontSize: 28 },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18 },
});
