import { useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { StoreCard } from '../../components/StoreCard';
import { CartButton } from '../../components/CartButton';
import { campusStores, storeCategories } from '../../data/stores';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import { formatMoney } from '../../services/money';
import type { StoreCategory } from '../../types/models';
import type { AppStackParamList } from '../../types/navigation';
export function HomeScreen() {
  const { user, walletCents, clockMode, clockNow, setDemoClock, useRealClock } = useApp();
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<StoreCategory | 'All'>('All');
  const stores = useMemo(
    () =>
      campusStores.filter(
        (store) =>
          (category === 'All' || store.category === category) &&
          `${store.name} ${store.category} ${store.description}`
            .toLowerCase()
            .includes(query.toLowerCase().trim()),
      ),
    [category, query],
  );
  return (
    <ScrollView contentContainerStyle={styles.content} stickyHeaderIndices={[1]}>
      <View style={styles.header}>
        <View style={styles.topLine}>
          <View>
            <Text style={styles.greeting}>Good to see you, {user?.name.split(' ')[0] ?? 'student'}.</Text>
            <Text style={styles.subheading}>What can we help you with today?</Text>
          </View>
          <CartButton />
        </View>
        <View style={styles.wallet}>
          <Text style={styles.walletLabel}>SIMULATED WALLET</Text>
          <Text style={styles.balance}>{formatMoney(walletCents)}</Text>
          <Text style={styles.slot}>Next delivery · Today, 12:30–12:50</Text>
        </View>
      </View>
      <View style={styles.searchArea}>
        <TextInput
          accessibilityLabel="Search campus stores"
          autoCorrect={false}
          onChangeText={setQuery}
          placeholder="Search stores, food, or services"
          placeholderTextColor={colors.muted}
          style={styles.search}
          value={query}
        />
        <ScrollView contentContainerStyle={styles.filters} horizontal showsHorizontalScrollIndicator={false}>
          {storeCategories.map((item) => (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: category === item }}
              key={item}
              onPress={() => setCategory(item)}
              style={[styles.filter, category === item && styles.activeFilter]}
            >
              <Text style={[styles.filterText, category === item && styles.activeFilterText]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <View style={styles.results}>
        <View style={styles.resultsHeading}>
          <Text style={styles.sectionTitle}>{category === 'All' ? 'Around campus' : category}</Text>
          <Text style={styles.count}>
            {stores.length} {stores.length === 1 ? 'store' : 'stores'}
          </Text>
        </View>
        {stores.length ? (
          stores.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              now={clockNow}
              onPress={() => navigation.navigate('Store', { storeId: store.id })}
            />
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No campus stores found</Text>
            <Text style={styles.emptyText}>Try a different search or clear your filters.</Text>
          </View>
        )}
      </View>
      <View style={styles.clock}>
        <Text style={styles.clockText}>{clockMode === 'demo' ? 'Demo time active' : 'Real time active'}</Text>
        {clockMode === 'demo' ? (
          <TouchableOpacity onPress={useRealClock}>
            <Text style={styles.clockAction}>Use real time</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => setDemoClock('2026-12-21T10:00')}>
            <Text style={styles.clockAction}>Try demo time</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { backgroundColor: colors.canvas, flexGrow: 1, paddingBottom: spacing.xxl },
  header: { paddingHorizontal: spacing.lg, paddingTop: 68 },
  topLine: { alignItems: 'flex-start', flexDirection: 'row', justifyContent: 'space-between' },
  greeting: { color: colors.ink, fontSize: 25, fontWeight: '800', maxWidth: 260 },
  subheading: { color: colors.muted, fontSize: 15, marginTop: 4 },
  wallet: { backgroundColor: colors.forest, borderRadius: 18, marginTop: spacing.lg, padding: spacing.md },
  walletLabel: { color: colors.mint, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  balance: { color: colors.surface, fontSize: 29, fontWeight: '800', marginTop: 3 },
  slot: { color: colors.mint, fontSize: 13, marginTop: 4 },
  searchArea: {
    backgroundColor: colors.canvas,
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  search: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 16,
    height: 50,
    paddingHorizontal: spacing.md,
  },
  filters: { gap: spacing.xs, paddingVertical: 2 },
  filter: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  activeFilter: { backgroundColor: colors.forest, borderColor: colors.forest },
  filterText: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  activeFilterText: { color: colors.surface },
  results: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  resultsHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  sectionTitle: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  count: { color: colors.muted, fontSize: 13 },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    padding: spacing.xl,
  },
  emptyTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  emptyText: { color: colors.muted, marginTop: 5, textAlign: 'center' },
  clock: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  clockText: { color: colors.muted, fontSize: 12 },
  clockAction: { color: colors.forest, fontSize: 12, fontWeight: '800' },
});
