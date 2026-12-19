import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { cartTotal } from '../../services/cart';
import { deliveryDates, deliverySlots, isSlotAvailable } from '../../services/delivery';
import { formatMoney } from '../../services/money';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { DeliveryLocation, PaymentMethod } from '../../types/models';
import type { AppStackParamList } from '../../types/navigation';
type Props = NativeStackScreenProps<AppStackParamList, 'Checkout'>;
export function CheckoutScreen({ navigation }: Props) {
  const {
    cart,
    locations,
    walletCents,
    addLocation,
    placeOrder,
    clockNow,
    clockMode,
    setDemoClock,
    useRealClock,
  } = useApp();
  const dates = deliveryDates(clockNow);
  const [building, setBuilding] = useState('');
  const [room, setRoom] = useState('');
  const [selected, setSelected] = useState<DeliveryLocation | null>(locations[0] ?? null);
  const [date, setDate] = useState(dates[0]);
  const [slot, setSlot] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('wallet');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [demoInput, setDemoInput] = useState('2026-12-21T10:00');
  const selectedSlot =
    slot && isSlotAvailable(cart.storeId ?? '', slot, date, clockNow).available ? slot : '';
  const createLocation = async () => {
    if (!building.trim() || !room.trim()) return setError('Enter a building and room number.');
    const location = {
      building: building.trim(),
      room: room.trim(),
      label: `${building.trim()} - Room ${room.trim()}`,
    };
    await addLocation(location);
    setSelected({ ...location, id: `loc-${Date.now()}` });
    setError('');
  };
  const submit = async () => {
    if (!selected) return setError('Choose or save a delivery location.');
    const availability = isSlotAvailable(cart.storeId ?? '', selectedSlot, date, clockNow);
    if (!selectedSlot) return setError('Select an available delivery slot.');
    if (!availability.available) return setError(availability.reason ?? 'Select a valid delivery slot.');
    setPlacing(true);
    setError('');
    try {
      const order = await placeOrder(selected, selectedSlot, payment, date);
      Alert.alert('Order confirmed', `${order.id} is now received.`);
      navigation.replace('Tracking', { orderId: order.id });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not place order.');
    } finally {
      setPlacing(false);
    }
  };
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Checkout</Text>
      <View style={styles.clock}>
        <Text style={styles.clockText}>
          {clockMode === 'demo' ? 'Demo time is active' : 'Using real campus time'}
        </Text>
        {clockMode === 'demo' ? (
          <Pressable onPress={useRealClock}>
            <Text style={styles.action}>Use real time</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.demoRow}>
        <TextInput
          accessibilityLabel="Demo date and time"
          onChangeText={setDemoInput}
          placeholder="YYYY-MM-DDTHH:mm"
          style={styles.demoInput}
          value={demoInput}
        />
        <Pressable onPress={() => setDemoClock(demoInput)}>
          <Text style={styles.action}>Set demo time</Text>
        </Pressable>
      </View>
      <Text style={styles.section}>Delivery location</Text>
      {locations.map((location) => (
        <Pressable
          key={location.id}
          onPress={() => setSelected(location)}
          style={[styles.choice, selected?.id === location.id && styles.selected]}
        >
          <Text style={styles.choiceTitle}>{location.label}</Text>
        </Pressable>
      ))}
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="Building"
          onChangeText={setBuilding}
          placeholder="Building"
          placeholderTextColor={colors.muted}
          style={[styles.input, styles.half]}
          value={building}
        />
        <TextInput
          accessibilityLabel="Room number"
          onChangeText={setRoom}
          placeholder="Room"
          placeholderTextColor={colors.muted}
          style={[styles.input, styles.half]}
          value={room}
        />
      </View>
      <Pressable onPress={createLocation}>
        <Text style={styles.action}>Save this location</Text>
      </Pressable>
      <Text style={styles.section}>Delivery date</Text>
      <View style={styles.dateRow}>
        {dates.map((item, index) => (
          <Pressable
            key={item}
            onPress={() => {
              setDate(item);
              setSlot('');
            }}
            style={[styles.date, date === item && styles.selected]}
          >
            <Text style={styles.choiceTitle}>
              {index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : 'In 2 days'}
            </Text>
            <Text style={styles.reason}>{item}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.section}>Delivery slot</Text>
      {deliverySlots.map((item) => {
        const state = isSlotAvailable(cart.storeId ?? '', item, date, clockNow);
        return (
          <Pressable
            disabled={!state.available}
            key={item}
            onPress={() => setSlot(item)}
            style={[
              styles.choice,
              selectedSlot === item && styles.selected,
              !state.available && styles.disabled,
            ]}
          >
            <Text style={styles.choiceTitle}>{item}</Text>
            {!state.available ? <Text style={styles.reason}>{state.reason}</Text> : null}
          </Pressable>
        );
      })}
      <Text style={styles.section}>Payment</Text>
      <Pressable
        onPress={() => setPayment('wallet')}
        style={[styles.choice, payment === 'wallet' && styles.selected]}
      >
        <Text style={styles.choiceTitle}>Simulated wallet - {formatMoney(walletCents)}</Text>
      </Pressable>
      <Pressable
        onPress={() => setPayment('cash')}
        style={[styles.choice, payment === 'cash' && styles.selected]}
      >
        <Text style={styles.choiceTitle}>Cash on delivery</Text>
      </Pressable>
      <View style={styles.total}>
        <Text style={styles.totalLabel}>Final total</Text>
        <Text style={styles.totalPrice}>{formatMoney(cartTotal(cart))}</Text>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton label={placing ? 'Placing order...' : 'Confirm simulated order'} onPress={submit} />
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { backgroundColor: colors.canvas, gap: spacing.sm, padding: spacing.lg, paddingTop: 60 },
  title: { color: colors.ink, fontSize: 30, fontWeight: '800', marginBottom: spacing.sm },
  clock: {
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.sm,
  },
  clockText: { color: colors.forestDark, fontSize: 12, fontWeight: '700' },
  demoRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  demoInput: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.ink,
    flex: 1,
    padding: spacing.sm,
  },
  section: { color: colors.ink, fontWeight: '800', marginTop: spacing.md },
  choice: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.md,
  },
  selected: { borderColor: colors.forest, borderWidth: 2 },
  disabled: { opacity: 0.5 },
  choiceTitle: { color: colors.ink, fontWeight: '700' },
  reason: { color: colors.muted, fontSize: 12, marginTop: 3 },
  row: { flexDirection: 'row', gap: spacing.sm },
  dateRow: { flexDirection: 'row', gap: spacing.xs },
  date: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 10,
    borderWidth: 1,
    flex: 1,
    padding: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.ink,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  half: { flex: 1 },
  action: { color: colors.forest, fontSize: 12, fontWeight: '800', textAlign: 'right' },
  total: {
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    padding: spacing.md,
  },
  totalLabel: { color: colors.forestDark, fontWeight: '800' },
  totalPrice: { color: colors.forestDark, fontSize: 22, fontWeight: '800' },
  error: { color: colors.danger },
});
