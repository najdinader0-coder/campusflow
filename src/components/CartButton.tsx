import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { blurWebFocus } from '../services/accessibility';
import { colors } from '../theme';
import type { AppStackParamList } from '../types/navigation';
export function CartButton() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { cart } = useApp();
  const count = cart.items.reduce((total, item) => total + item.quantity, 0);
  return (
    <Pressable
      accessibilityLabel={`Open cart${count ? `, ${count} items` : ''}`}
      accessibilityRole="button"
      hitSlop={10}
      onPress={() => {
        blurWebFocus();
        navigation.navigate('Cart');
      }}
      style={styles.button}
    >
      <Ionicons color={colors.ink} name="bag-outline" size={24} />
      {count ? (
        <View style={styles.badge}>
          <Text style={styles.count}>{count > 99 ? '99+' : count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.forest,
    borderColor: colors.surface,
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    justifyContent: 'center',
    position: 'absolute',
    right: -6,
    top: -6,
    minWidth: 20,
  },
  count: { color: colors.surface, fontSize: 10, fontWeight: '800' },
});
