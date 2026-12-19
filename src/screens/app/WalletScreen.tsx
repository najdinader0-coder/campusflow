import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { formatMoney } from '../../services/money';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
export function WalletScreen() {
  const { walletCents, transactions, topUp } = useApp();
  const [amount, setAmount] = useState('5.00');
  const [error, setError] = useState('');
  const add = async () => {
    try {
      const cents = Math.round(Number(amount) * 100);
      await topUp(cents);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to top up.');
    }
  };
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Campus wallet</Text>
      <View style={styles.balance}>
        <Text style={styles.balanceLabel}>SIMULATED BALANCE</Text>
        <Text style={styles.balanceValue}>{formatMoney(walletCents)}</Text>
        <Text style={styles.balanceText}>For portfolio use only — no real money is involved.</Text>
      </View>
      <Text style={styles.section}>Simulated top-up</Text>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="Top up amount"
          keyboardType="decimal-pad"
          onChangeText={setAmount}
          style={styles.input}
          value={amount}
        />
        <Pressable onPress={() => setAmount('10.00')} style={styles.quick}>
          <Text>$10</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton label="Add simulated funds" onPress={add} />
      <Text style={styles.section}>Transactions</Text>
      {transactions.map((transaction) => (
        <View key={transaction.id} style={styles.transaction}>
          <View>
            <Text style={styles.note}>{transaction.note}</Text>
            <Text style={styles.date}>{new Date(transaction.createdAt).toLocaleDateString()}</Text>
          </View>
          <Text style={[styles.amount, transaction.amountCents < 0 && styles.debit]}>
            {transaction.amountCents > 0 ? '+' : ''}
            {formatMoney(transaction.amountCents)}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { backgroundColor: colors.canvas, gap: spacing.md, padding: spacing.lg, paddingTop: 60 },
  title: { color: colors.ink, fontSize: 30, fontWeight: '800' },
  balance: { backgroundColor: colors.forest, borderRadius: 18, padding: spacing.lg },
  balanceLabel: { color: colors.mint, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  balanceValue: { color: colors.surface, fontSize: 36, fontWeight: '800', marginTop: 4 },
  balanceText: { color: colors.mint, fontSize: 12, marginTop: 5 },
  section: { color: colors.ink, fontSize: 17, fontWeight: '800', marginTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.ink,
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  quick: {
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  error: { color: colors.danger },
  transaction: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  note: { color: colors.ink, fontWeight: '700' },
  date: { color: colors.muted, fontSize: 12, marginTop: 3 },
  amount: { color: colors.forest, fontWeight: '800' },
  debit: { color: colors.danger },
});
