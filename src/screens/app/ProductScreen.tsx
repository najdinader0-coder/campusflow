import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { CartButton } from '../../components/CartButton';
import { ProductImage } from '../../components/Photo';
import { Screen } from '../../components/Screen';
import { productsById } from '../../data/products';
import { formatMoney } from '../../services/money';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { AppStackParamList } from '../../types/navigation';
type Props = NativeStackScreenProps<AppStackParamList, 'Product'>;
export function ProductScreen({ navigation, route }: Props) {
  const product = productsById[route.params.productId];
  const { addItem, stockFor } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [optionIds, setOptionIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  if (!product) return null;
  const stock = stockFor(product.id);
  const price =
    product.priceCents +
    (product.options
      ?.filter((item) => optionIds.includes(item.id))
      .reduce((total, item) => total + item.priceCents, 0) ?? 0);
  const add = async () => {
    try {
      await addItem({ productId: product.id, quantity, selectedOptionIds: optionIds });
      Alert.alert('Added to cart', `${product.name} is ready for checkout.`);
      navigation.navigate('Cart');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to add this item.');
    }
  };
  return (
    <Screen scroll>
      <View style={styles.content}>
        <View style={styles.art}>
          <ProductImage alt={product.imageAlt} style={styles.image} uri={product.imageUrl} />
        </View>
        <View style={styles.cartRow}>
          <Text style={styles.cartLabel}>Ready when you are</Text>
          <CartButton />
        </View>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.description}>{product.description}</Text>
        <Text style={styles.price}>{formatMoney(price)}</Text>
        <Text style={styles.stock}>{stock ? `${stock} available` : 'Currently sold out'}</Text>
        {product.options?.map((option) => (
          <Pressable
            key={option.id}
            onPress={() =>
              setOptionIds(
                optionIds.includes(option.id)
                  ? optionIds.filter((id) => id !== option.id)
                  : [...optionIds, option.id],
              )
            }
            style={[styles.option, optionIds.includes(option.id) && styles.selected]}
          >
            <Text style={styles.optionName}>{option.name}</Text>
            <Text style={styles.optionPrice}>+{formatMoney(option.priceCents)}</Text>
          </Pressable>
        ))}
        <View style={styles.quantity}>
          <Pressable onPress={() => setQuantity(Math.max(1, quantity - 1))} style={styles.step}>
            <Text>-</Text>
          </Pressable>
          <Text style={styles.amount}>{quantity}</Text>
          <Pressable onPress={() => setQuantity(Math.min(stock, quantity + 1))} style={styles.step}>
            <Text>+</Text>
          </Pressable>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton
          label={stock ? `Add ${quantity} to cart` : 'Out of stock'}
          onPress={stock ? add : () => setError('This item is currently out of stock.')}
        />
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingTop: spacing.xl },
  art: {
    backgroundColor: colors.mint,
    borderRadius: 24,
    height: 240,
    overflow: 'hidden',
  },
  image: { height: '100%', width: '100%' },
  cartRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  cartLabel: { color: colors.muted, fontSize: 13 },
  name: { color: colors.ink, fontSize: 30, fontWeight: '800' },
  description: { color: colors.muted, fontSize: 16, lineHeight: 23 },
  price: { color: colors.forest, fontSize: 22, fontWeight: '800' },
  stock: { color: colors.muted, fontSize: 13 },
  option: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  selected: { borderColor: colors.forest, borderWidth: 2 },
  optionName: { color: colors.ink, fontWeight: '700' },
  optionPrice: { color: colors.forest },
  quantity: { alignItems: 'center', flexDirection: 'row', gap: spacing.lg, justifyContent: 'center' },
  step: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  amount: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  error: { color: colors.danger },
});
