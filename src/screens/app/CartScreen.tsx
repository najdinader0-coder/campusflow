import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ProductImage } from '../../components/Photo';
import { Screen } from '../../components/Screen';
import { productsById } from '../../data/products';
import { cartSubtotal, cartTotal, itemUnitPrice } from '../../services/cart';
import { deliveryFeeFor, formatMoney } from '../../services/money';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { AppStackParamList } from '../../types/navigation';
type Props = NativeStackScreenProps<AppStackParamList, 'Cart'>;
export function CartScreen({ navigation }: Props) {
  const { cart, changeQuantity, clearCart } = useApp();
  const subtotal = cartSubtotal(cart);
  const fee = deliveryFeeFor(subtotal);
  return (
    <Screen scroll>
      <View style={styles.content}>
        <Text style={styles.title}>Your cart</Text>
        {cart.items.length ? (
          <>
            <View style={styles.list}>
              {cart.items.map((item) => {
                const product = productsById[item.productId];
                return (
                  <View key={item.productId} style={styles.item}>
                    <ProductImage alt={product.imageAlt} style={styles.image} uri={product.imageUrl} />
                    <View style={styles.body}>
                      <Text style={styles.name}>
                        {item.printConfig ? item.printConfig.documentName : product.name}
                      </Text>
                      <Text style={styles.price}>{formatMoney(itemUnitPrice(item))}</Text>
                    </View>
                    <View style={styles.controls}>
                      <Pressable
                        onPress={() => changeQuantity(item.productId, item.quantity - 1)}
                        style={styles.step}
                      >
                        <Text>-</Text>
                      </Pressable>
                      <Text>{item.quantity}</Text>
                      <Pressable
                        onPress={() => changeQuantity(item.productId, item.quantity + 1)}
                        style={styles.step}
                      >
                        <Text>+</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
            <Pressable onPress={clearCart}>
              <Text style={styles.clear}>Clear cart</Text>
            </Pressable>
            <View style={styles.summary}>
              <Line label="Subtotal" value={formatMoney(subtotal)} />
              <Line label="Delivery" value={fee ? formatMoney(fee) : 'Free'} />
              <Line label="Total" value={formatMoney(cartTotal(cart))} bold />
            </View>
            <PrimaryButton label="Continue to checkout" onPress={() => navigation.navigate('Checkout')} />
          </>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyText}>Browse a campus store to add something.</Text>
          </View>
        )}
      </View>
    </Screen>
  );
}
function Line({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.line}>
      <Text style={[styles.lineText, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.lineText, bold && styles.bold]}>{value}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingTop: spacing.xl },
  title: { color: colors.ink, fontSize: 30, fontWeight: '800' },
  list: { gap: spacing.sm },
  item: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.sm,
  },
  image: { borderRadius: 10, height: 52, width: 52 },
  body: { flex: 1 },
  name: { color: colors.ink, fontWeight: '800' },
  price: { color: colors.forest, marginTop: 3 },
  controls: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  step: {
    alignItems: 'center',
    backgroundColor: colors.canvas,
    borderRadius: 16,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  clear: { color: colors.danger, fontWeight: '800', textAlign: 'right' },
  summary: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
  lineText: { color: colors.muted },
  bold: { color: colors.ink, fontWeight: '800' },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 16, padding: spacing.xl },
  emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  emptyText: { color: colors.muted, marginTop: 4 },
});
