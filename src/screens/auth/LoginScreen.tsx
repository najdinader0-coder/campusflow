import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { FormInput } from '../../components/FormInput';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { DEMO_ACCOUNT, login, validateEmail } from '../../services/auth';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';
type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;
export function LoginScreen({ navigation }: Props) {
  const { signIn } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    const emailError = validateEmail(email);
    if (emailError) return setError(emailError);
    if (!password) return setError('Enter your password.');
    setLoading(true);
    setError('');
    try {
      await signIn(await login(email, password));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to log in.');
    } finally {
      setLoading(false);
    }
  };
  const useDemo = () => {
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setError('');
  };
  return (
    <Screen scroll>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>WELCOME BACK</Text>
        <Text style={styles.title}>Log in to CampusFlow</Text>
        <Text style={styles.body}>Your campus ordering hub, saved locally on this device.</Text>
        <View style={styles.form}>
          <FormInput
            label="University email"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="you@university.edu"
            value={email}
          />
          <FormInput
            label="Password"
            autoComplete="password"
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            value={password}
          />
          {error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          ) : null}
          <PrimaryButton label={loading ? 'Logging in…' : 'Log in'} onPress={submit} />
          <Text accessibilityRole="button" onPress={useDemo} style={styles.demo}>
            Use demonstration account
          </Text>
        </View>
        <Text style={styles.switch}>
          New to CampusFlow?{' '}
          <Text onPress={() => navigation.navigate('Register')} style={styles.link}>
            Create an account
          </Text>
        </Text>
        <Text style={styles.note}>Demo login: student@campusflow.edu · Campus123!</Text>
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  container: { gap: spacing.md, paddingTop: spacing.xl },
  eyebrow: { color: colors.forest, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.ink, fontSize: 32, fontWeight: '800' },
  body: { color: colors.muted, fontSize: 16, lineHeight: 23 },
  form: { gap: spacing.md, marginTop: spacing.lg },
  error: { color: colors.danger, fontSize: 14 },
  demo: { color: colors.forest, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  switch: { color: colors.muted, marginTop: spacing.md, textAlign: 'center' },
  link: { color: colors.forest, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: spacing.xl, textAlign: 'center' },
});
