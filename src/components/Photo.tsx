import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View, type ImageStyle, type StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

type Props = {
  uri: string;
  alt: string;
  style?: StyleProp<ImageStyle>;
  fallbackIcon: keyof typeof Ionicons.glyphMap;
};
export function Photo({ uri, alt, style, fallbackIcon }: Props) {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <View accessibilityLabel={`${alt} unavailable`} style={[styles.fallback, style]}>
        <Ionicons color={colors.muted} name={fallbackIcon} size={24} />
      </View>
    );
  return (
    <View style={[styles.frame, style]}>
      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator color={colors.forest} />
        </View>
      ) : null}
      <Image
        accessibilityLabel={alt}
        onError={() => setFailed(true)}
        onLoadEnd={() => setLoading(false)}
        resizeMode="cover"
        source={{ uri }}
        style={styles.image}
      />
    </View>
  );
}
export function StoreImage({ uri, alt, style }: Omit<Props, 'fallbackIcon'>) {
  return <Photo alt={alt} fallbackIcon="storefront-outline" style={style} uri={uri} />;
}
export function ProductImage({ uri, alt, style }: Omit<Props, 'fallbackIcon'>) {
  return <Photo alt={alt} fallbackIcon="fast-food-outline" style={style} uri={uri} />;
}
const styles = StyleSheet.create({
  frame: { backgroundColor: colors.line, overflow: 'hidden' },
  image: { height: '100%', width: '100%' },
  loader: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  fallback: { alignItems: 'center', backgroundColor: colors.line, justifyContent: 'center' },
});
