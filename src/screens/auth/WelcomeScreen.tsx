import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const { completeWelcome } = useApp();
  const getStarted = async () => {
    await completeWelcome();
    navigation.navigate('Register');
  };
  return (
    <Screen>
      <View style={styles.hero}>
        <View style={styles.mark}>
          <Text style={styles.markText}>CF</Text>
        </View>
        <Text style={styles.eyebrow}>CAMPUS, ON YOUR SCHEDULE</Text>
        <Text style={styles.title}>Everything you need between classes.</Text>
        <Text style={styles.body}>
          Order food, campus essentials, and printing from one calm, reliable place.
        </Text>
      </View>
      <View style={styles.actions}>
        <PrimaryButton label="Create an account" onPress={getStarted} />
        <Text accessibilityRole="button" onPress={() => navigation.navigate('Login')} style={styles.login}>
          Already have an account? <Text style={styles.loginStrong}>Log in</Text>
        </Text>
        <Text style={styles.note}>
          CampusFlow is a portfolio demonstration. Payments and delivery are simulated.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, justifyContent: 'center' },
  mark: {
    alignItems: 'center',
    backgroundColor: colors.lime,
    borderRadius: 24,
    height: 76,
    justifyContent: 'center',
    marginBottom: spacing.xl,
    width: 76,
  },
  markText: { color: colors.forestDark, fontSize: 25, fontWeight: '900' },
  eyebrow: {
    color: colors.forest,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: spacing.sm,
  },
  title: { color: colors.ink, fontSize: 40, fontWeight: '800', letterSpacing: -1.1, lineHeight: 46 },
  body: { color: colors.muted, fontSize: 17, lineHeight: 25, marginTop: spacing.md, maxWidth: 330 },
  actions: { gap: spacing.md },
  login: { color: colors.muted, fontSize: 15, textAlign: 'center' },
  loginStrong: { color: colors.forest, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: spacing.md, textAlign: 'center' },
});
