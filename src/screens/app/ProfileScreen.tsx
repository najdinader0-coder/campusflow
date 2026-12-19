import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { useApp } from '../../state/AppContext';
import { colors, spacing } from '../../theme';
export function ProfileScreen() {
  const { user, signOut, locations, addLocation, removeLocation, resetDemoInventory } = useApp();
  const [building, setBuilding] = useState('');
  const [room, setRoom] = useState('');
  const [error, setError] = useState('');
  const save = async () => {
    if (!building.trim() || !room.trim()) return setError('Enter both building and room.');
    await addLocation({ building, room, label: `${building} · Room ${room}` });
    setBuilding('');
    setRoom('');
    setError('');
  };
  return (
    <Screen scroll>
      <View style={styles.content}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name.slice(0, 1).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.details}>
          <Detail label="Faculty" value={user?.faculty ?? 'Not provided'} />
          <Detail label="Student ID" value={user?.studentId ?? 'Not provided'} />
          <Detail label="Phone" value={user?.phone ?? 'Not provided'} />
        </View>
        <Text style={styles.section}>Saved delivery locations</Text>
        {locations.map((location) => (
          <View key={location.id} style={styles.location}>
            <Text style={styles.locationText}>{location.label}</Text>
            <Pressable onPress={() => removeLocation(location.id)}>
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          </View>
        ))}
        <View style={styles.add}>
          <TextInput
            accessibilityLabel="New building"
            onChangeText={setBuilding}
            placeholder="Building"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={building}
          />
          <TextInput
            accessibilityLabel="New room"
            onChangeText={setRoom}
            placeholder="Room"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={room}
          />
          <Pressable onPress={save}>
            <Text style={styles.save}>Save location</Text>
          </Pressable>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Local demonstration profile</Text>
          <Text style={styles.noticeText}>
            Account, locations, cart, orders, and wallet are persisted only on this device.
          </Text>
        </View>
        {__DEV__ ? (
          <Pressable onPress={resetDemoInventory} style={styles.reset}>
            <Text style={styles.resetText}>Reset demo inventory</Text>
          </Pressable>
        ) : null}
        <PrimaryButton label="Log out" onPress={signOut} />
      </View>
    </Screen>
  );
}
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingTop: spacing.xl },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.lime,
    borderRadius: 40,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  avatarText: { color: colors.forestDark, fontSize: 31, fontWeight: '800' },
  name: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: spacing.sm },
  email: { color: colors.muted, fontSize: 15 },
  details: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: spacing.md,
  },
  detail: { borderBottomColor: colors.line, borderBottomWidth: 1, padding: spacing.sm },
  detailLabel: { color: colors.muted, fontSize: 12 },
  detailValue: { color: colors.ink, fontWeight: '700', marginTop: 2 },
  section: { color: colors.ink, fontSize: 17, fontWeight: '800', marginTop: spacing.md },
  location: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.sm,
  },
  locationText: { color: colors.ink, fontWeight: '700' },
  remove: { color: colors.danger, fontSize: 12, fontWeight: '800' },
  add: { gap: spacing.xs },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.ink,
    padding: spacing.sm,
  },
  save: { color: colors.forest, fontWeight: '800', textAlign: 'right' },
  error: { color: colors.danger },
  notice: {
    backgroundColor: colors.mint,
    borderRadius: 14,
    marginBottom: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.md,
  },
  noticeTitle: { color: colors.forestDark, fontWeight: '800' },
  noticeText: { color: colors.forestDark, fontSize: 13, lineHeight: 19, marginTop: 4 },
  reset: {
    alignItems: 'center',
    borderColor: colors.danger,
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.sm,
  },
  resetText: { color: colors.danger, fontWeight: '800' },
});
