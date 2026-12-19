import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { FormInput } from '../../components/FormInput';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { register, validateRegistration, type ValidationErrors } from '../../services/auth';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';
type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;
export function RegisterScreen({ navigation }: Props) {
  const { signIn } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [faculty, setFaculty] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    const nextErrors = validateRegistration({
      name,
      email,
      studentId,
      phone,
      faculty,
      password,
      confirmPassword,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    setServerError('');
    try {
      await signIn(await register({ name, email, studentId, phone, faculty, password }));
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Unable to create your account.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen scroll>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>GET STARTED</Text>
        <Text style={styles.title}>Your campus, in flow.</Text>
        <Text style={styles.body}>Create a local demonstration account to explore CampusFlow.</Text>
        <View style={styles.form}>
          <FormInput
            label="Full name"
            autoComplete="name"
            error={errors.name}
            onChangeText={setName}
            placeholder="Your name"
            value={name}
          />
          <FormInput
            label="University email"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="you@university.edu"
            value={email}
          />
          <FormInput
            label="Student ID"
            error={errors.studentId}
            keyboardType="number-pad"
            maxLength={8}
            onChangeText={setStudentId}
            placeholder="8-digit student ID"
            value={studentId}
          />
          <FormInput
            label="Lebanese mobile"
            error={errors.phone}
            keyboardType="phone-pad"
            onChangeText={setPhone}
            placeholder="03123456"
            value={phone}
          />
          <FormInput
            label="Faculty"
            error={errors.faculty}
            onChangeText={setFaculty}
            placeholder="e.g. Engineering"
            value={faculty}
          />
          <FormInput
            label="Password"
            autoComplete="new-password"
            error={errors.password}
            onChangeText={setPassword}
            placeholder="8+ characters"
            secureTextEntry
            value={password}
          />
          <FormInput
            label="Confirm password"
            error={errors.confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repeat password"
            secureTextEntry
            value={confirmPassword}
          />
          {serverError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {serverError}
            </Text>
          ) : null}
          <PrimaryButton label={loading ? 'Creating account…' : 'Create account'} onPress={submit} />
        </View>
        <Text style={styles.switch}>
          Already registered?{' '}
          <Text onPress={() => navigation.navigate('Login')} style={styles.link}>
            Log in
          </Text>
        </Text>
        <Text style={styles.note}>
          This is a portfolio demonstration. Authentication is stored locally and is not a production account.
        </Text>
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  container: { gap: spacing.md, paddingTop: spacing.lg },
  eyebrow: { color: colors.forest, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.ink, fontSize: 32, fontWeight: '800' },
  body: { color: colors.muted, fontSize: 16, lineHeight: 23 },
  form: { gap: spacing.md, marginTop: spacing.sm },
  error: { color: colors.danger, fontSize: 14 },
  switch: { color: colors.muted, marginTop: spacing.md, textAlign: 'center' },
  link: { color: colors.forest, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: spacing.lg, textAlign: 'center' },
});
