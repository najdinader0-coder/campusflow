import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { CartButton } from '../../components/CartButton';
import { Screen } from '../../components/Screen';
import { formatMoney } from '../../services/money';
import { printingPrice, validatePrint, type PrintConfig } from '../../services/printing';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { AppStackParamList } from '../../types/navigation';
type Props = NativeStackScreenProps<AppStackParamList, 'Printing'>;
export const configForPreset = (preset?: 'black-white' | 'color' | 'binding'): PrintConfig => ({
  documentName: '',
  pages: 1,
  copies: 1,
  color: preset === 'color',
  doubleSided: false,
  binding: preset === 'binding' ? 'spiral' : 'none',
});
export function PrintingScreen({ route }: Props) {
  const { addItem } = useApp();
  const [config, setConfig] = useState<PrintConfig>(() => configForPreset(route.params?.preset));
  const [message, setMessage] = useState('');
  const price = printingPrice(config);
  const update = <K extends keyof PrintConfig>(key: K, value: PrintConfig[K]) =>
    setConfig({ ...config, [key]: value });
  const submit = async () => {
    const error = validatePrint(config);
    if (error) return setMessage(error);
    try {
      await addItem({
        productId: 'print-job',
        quantity: 1,
        selectedOptionIds: [],
        unitPriceCents: price,
        printConfig: config,
      });
      setMessage(`Added ${config.documentName} to your cart for ${formatMoney(price)}.`);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to add this print job.');
    }
  };
  return (
    <Screen scroll>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Print Lab</Text>
          <CartButton />
        </View>
        <Text style={styles.sub}>Simulated document upload - no file leaves your device.</Text>
        <TextInput
          accessibilityLabel="Document name"
          onChangeText={(value) => update('documentName', value)}
          placeholder="Document name"
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={config.documentName}
        />
        <View style={styles.row}>
          <TextInput
            accessibilityLabel="Page count"
            keyboardType="number-pad"
            onChangeText={(value) => update('pages', Number(value))}
            placeholder="Pages"
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.half]}
            value={String(config.pages)}
          />
          <TextInput
            accessibilityLabel="Copy count"
            keyboardType="number-pad"
            onChangeText={(value) => update('copies', Number(value))}
            placeholder="Copies"
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.half]}
            value={String(config.copies)}
          />
        </View>
        <Text style={styles.label}>Colour</Text>
        <View style={styles.row}>
          <Toggle label="Black & white" active={!config.color} onPress={() => update('color', false)} />
          <Toggle label="Colour" active={config.color} onPress={() => update('color', true)} />
        </View>
        <Text style={styles.label}>Sides</Text>
        <View style={styles.row}>
          <Toggle
            label="Single-sided"
            active={!config.doubleSided}
            onPress={() => update('doubleSided', false)}
          />
          <Toggle
            label="Double-sided"
            active={config.doubleSided}
            onPress={() => update('doubleSided', true)}
          />
        </View>
        <Text style={styles.label}>Binding</Text>
        <View style={styles.row}>
          <Toggle label="None" active={config.binding === 'none'} onPress={() => update('binding', 'none')} />
          <Toggle
            label="Staple"
            active={config.binding === 'staple'}
            onPress={() => update('binding', 'staple')}
          />
          <Toggle
            label="Spiral"
            active={config.binding === 'spiral'}
            onPress={() => update('binding', 'spiral')}
          />
        </View>
        <View style={styles.total}>
          <Text style={styles.totalText}>Estimated total</Text>
          <Text style={styles.totalPrice}>{formatMoney(price)}</Text>
        </View>
        <View style={styles.breakdown}>
          <Text style={styles.breakdownText}>
            {config.color ? 'Colour' : 'Black & white'} -{' '}
            {config.doubleSided ? 'Double-sided' : 'Single-sided'} -{' '}
            {config.binding === 'none' ? 'No binding' : `${config.binding} binding`}
          </Text>
          <Text style={styles.breakdownText}>{config.pages * config.copies} total printed pages</Text>
        </View>
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <PrimaryButton label="Add print job to cart" onPress={submit} />
      </View>
    </Screen>
  );
}
function Toggle({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.toggle, active && styles.toggleActive]}>
      <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{label}</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingTop: spacing.lg },
  titleRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  title: { color: colors.ink, fontSize: 30, fontWeight: '800' },
  sub: { color: colors.muted, lineHeight: 20 },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.ink,
    minHeight: 50,
    paddingHorizontal: spacing.md,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  half: { flex: 1, minWidth: 120 },
  label: { color: colors.ink, fontWeight: '800', marginTop: spacing.xs },
  toggle: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  toggleActive: { backgroundColor: colors.forest, borderColor: colors.forest },
  toggleText: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  toggleTextActive: { color: colors.surface },
  total: {
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  totalText: { color: colors.forestDark, fontWeight: '800' },
  totalPrice: { color: colors.forestDark, fontSize: 22, fontWeight: '800' },
  breakdown: { backgroundColor: colors.surface, borderRadius: 12, gap: 3, padding: spacing.sm },
  breakdownText: { color: colors.muted, fontSize: 12 },
  message: { color: colors.forestDark, lineHeight: 20 },
});
