import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Banner from '../components/Banner';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState({});

  const submit = async () => {
    setFormError('');
    setErrors({});
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      // AuthContext updates "user" and the navigator switches to the main tabs.
    } catch (error) {
      setFormError(error.message);
      setErrors(error.errors || {});
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.logo}>✅</Text>
          <Text style={styles.title}>To-Do List</Text>
          <Text style={styles.subtitle}>Log in to see your tasks</Text>

          <Banner message={formError} />

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.email?.[0]}
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            autoCapitalize="none"
            error={errors.password?.[0]}
          />

          <Button title="Log in" onPress={submit} loading={loading} />

          <Pressable onPress={() => navigation.navigate('Register')} style={styles.link}>
            <Text style={styles.linkText}>
              No account yet? <Text style={styles.linkBold}>Register</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 48, textAlign: 'center' },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', color: colors.text, marginTop: 6 },
  subtitle: { fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: 28, marginTop: 4 },
  link: { marginTop: 20, alignItems: 'center' },
  linkText: { color: colors.muted, fontSize: 15 },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
