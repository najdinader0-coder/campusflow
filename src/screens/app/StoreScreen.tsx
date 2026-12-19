import { useMemo, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { campusStores } from '../../data/stores';
import { products } from '../../data/products';
import { ProductImage, StoreImage } from '../../components/Photo';
import { CartButton } from '../../components/CartButton';
import { getStoreAvailability } from '../../services/storeAvailability';
import { formatMoney } from '../../services/money';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { AppStackParamList } from '../../types/navigation';
type Props = NativeStackScreenProps<AppStackParamList, 'Store'>;
const printServices = [
  {
    id: 'black-white',
    title: 'Black & White Printing',
    description:
      'Crisp coursework, notes, and handouts. Final price is based on pages, copies, sides, and finish.',
    imageUrl: 'https://images.unsplash.com/photo-1562564055-71e051d33c19?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Black and white printed documents',
  },
  {
    id: 'color',
    title: 'Color Printing',
    description:
      'Vibrant reports, posters, and presentation materials. Final price is calculated from your configuration.',
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Color printed documents',
  },
  {
    id: 'binding',
    title: 'Document Binding',
    description:
      'Spiral or staple finishing for polished submissions. Final price depends on selected pages and binding.',
    imageUrl: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Bound documents on a desk',
  },
] as const;
export function StoreScreen({ navigation, route }: Props) {
  const { clockNow, stockFor } = useApp();
  const store = campusStores.find((item) => item.id === route.params.storeId);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const items = useMemo(
    () =>
      products.filter(
        (product) =>
          product.storeId === store?.id &&
          (category === 'All' || product.category === category) &&
          product.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [category, query, store?.id],
  );
  if (!store) return null;
  const availability = getStoreAvailability(store, clockNow);
  const categories = [
    'All',
    ...new Set(products.filter((product) => product.storeId === store.id).map((product) => product.category)),
  ];
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <StoreImage alt={store.imageAlt} style={styles.heroImage} uri={store.imageUrl} />
        <View style={styles.heroOverlay} />
        <Text style={styles.heroTitle}>{store.name}</Text>
        <Text style={styles.heroText}>
          {store.location} · {availability.label}
        </Text>
      </View>
      {store.category === 'Printing' ? (
        <Pressable onPress={() => navigation.navigate('Printing')} style={styles.printBanner}>
          <Text style={styles.printTitle}>Configure a print order</Text>
          <Text style={styles.printText}>Simulated upload · pricing calculated instantly</Text>
        </Pressable>
      ) : null}
      {store.category === 'Printing' ? (
        <>
          <View style={styles.serviceInfo}>
            <Text style={styles.serviceTitle}>Campus document services</Text>
            <Text style={styles.serviceText}>
              Choose a service to begin. Pricing is always calculated from your final print configuration.
            </Text>
          </View>
          <View style={styles.serviceList}>
            {printServices.map((service) => (
              <Pressable
                accessibilityLabel={`Configure ${service.title}`}
                accessibilityRole="button"
                key={service.id}
                onPress={() => navigation.navigate('Printing', { preset: service.id })}
                style={({ pressed }) => [styles.serviceCard, pressed && styles.servicePressed]}
              >
                <ProductImage alt={service.imageAlt} style={styles.serviceImage} uri={service.imageUrl} />
                <View style={styles.serviceCardBody}>
                  <Text style={styles.serviceCardTitle}>{service.title}</Text>
                  <Text style={styles.serviceCardText}>{service.description}</Text>
                  <Text style={styles.serviceAction}>Configure service</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <>
          <TextInput
            accessibilityLabel="Search products"
            onChangeText={setQuery}
            placeholder="Search this menu"
            placeholderTextColor={colors.muted}
            style={styles.search}
            value={query}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filters}
          >
            {categories.map((item) => (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[styles.chip, category === item && styles.chipActive]}
              >
                <Text style={[styles.chipText, category === item && styles.chipTextActive]}>{item}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.list}>
            {items.length ? (
              items.map((product) => {
                const stock = stockFor(product.id);
                return (
                  <Pressable
                    key={product.id}
                    onPress={() => navigation.navigate('Product', { productId: product.id })}
                    style={styles.product}
                  >
                    <ProductImage alt={product.imageAlt} style={styles.productImage} uri={product.imageUrl} />
                    <View style={styles.productBody}>
                      <Text style={styles.name}>{product.name}</Text>
                      <Text numberOfLines={2} style={styles.description}>
                        {product.description}
                      </Text>
                      <Text style={styles.price}>{formatMoney(product.priceCents)}</Text>
                    </View>
                    <Text style={[styles.stock, stock === 0 && styles.sold]}>
                      {stock ? `${stock} left` : 'Sold out'}
                    </Text>
                  </Pressable>
                );
              })
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>No matching products</Text>
                <Text style={styles.emptyText}>Try another search or category.</Text>
              </View>
            )}
          </View>
          <View style={styles.cart}>
            <CartButton />
            <Text style={styles.cartText}>Your cart</Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { backgroundColor: colors.canvas, gap: spacing.md, padding: spacing.lg, paddingTop: 60 },
  hero: { borderRadius: 20, minHeight: 150, overflow: 'hidden', padding: spacing.lg },
  heroImage: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  heroOverlay: {
    backgroundColor: 'rgba(17, 37, 29, 0.48)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  heroTitle: { color: colors.surface, fontSize: 27, fontWeight: '800', zIndex: 1 },
  heroText: { color: colors.surface, marginTop: 5, zIndex: 1 },
  printBanner: { backgroundColor: colors.mint, borderRadius: 15, padding: spacing.md },
  printTitle: { color: colors.forestDark, fontWeight: '800', fontSize: 16 },
  printText: { color: colors.forestDark, fontSize: 13, marginTop: 3 },
  serviceInfo: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 15,
    borderWidth: 1,
    padding: spacing.md,
  },
  serviceTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  serviceText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 4 },
  serviceList: { gap: spacing.sm },
  serviceCard: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    overflow: 'hidden',
    padding: spacing.sm,
  },
  serviceImage: { borderRadius: 12, height: 104, width: 104 },
  serviceCardBody: { flex: 1, gap: 4, justifyContent: 'center' },
  serviceCardTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  serviceCardText: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  serviceAction: { color: colors.forest, fontSize: 12, fontWeight: '800', marginTop: 3 },
  servicePressed: { opacity: 0.78 },
  search: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.ink,
    height: 48,
    paddingHorizontal: spacing.md,
  },
  filters: { gap: spacing.xs },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: colors.forest },
  chipText: { color: colors.muted, fontWeight: '700' },
  chipTextActive: { color: colors.surface },
  list: { gap: spacing.sm },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 14, padding: spacing.lg },
  emptyTitle: { color: colors.ink, fontWeight: '800' },
  emptyText: { color: colors.muted, fontSize: 12, marginTop: 4 },
  product: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.sm,
  },
  productImage: { borderRadius: 12, height: 76, width: 76 },
  productBody: { flex: 1, gap: 3 },
  name: { color: colors.ink, fontWeight: '800', fontSize: 16 },
  description: { color: colors.muted, fontSize: 12 },
  price: { color: colors.forest, fontWeight: '800', marginTop: 3 },
  stock: { color: colors.forest, fontSize: 11, fontWeight: '800' },
  sold: { color: colors.danger },
  cart: {
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    padding: spacing.sm,
  },
  cartText: { color: colors.forestDark, fontWeight: '800' },
});
