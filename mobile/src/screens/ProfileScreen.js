import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const confirmLogout = () => {
    Alert.alert('Log out', 'Do you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || '?'}</Text>
      </View>
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Connected to</Text>
        <Text style={styles.cardValue}>{API_URL}</Text>
      </View>

      <Button title="Log out" variant="danger" onPress={confirmLogout} style={styles.logout} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', padding: 24 },
  avatar: {
    width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginTop: 32,
  },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700', color: colors.text, marginTop: 14 },
  email: { fontSize: 15, color: colors.muted, marginTop: 2 },
  card: {
    alignSelf: 'stretch', backgroundColor: colors.card, borderRadius: 12,
    padding: 14, marginTop: 28, borderWidth: 1, borderColor: colors.border,
  },
  cardLabel: { fontSize: 12, color: colors.muted, marginBottom: 4 },
  cardValue: { fontSize: 14, color: colors.text },
  logout: { alignSelf: 'stretch', marginTop: 28 },
});
