import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../theme';

type Props = PropsWithChildren<{ scroll?: boolean }>;

export function Screen({ children, scroll = false }: Props) {
  const insets = useSafeAreaInsets();
  const style = [styles.content, { paddingTop: insets.top + spacing.md }];
  if (scroll) return <ScrollView contentContainerStyle={style}>{children}</ScrollView>;
  return <View style={style}>{children}</View>;
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    backgroundColor: colors.canvas,
  },
});
