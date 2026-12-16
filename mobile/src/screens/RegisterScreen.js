import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Banner from '../components/Banner';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState({});

  const submit = async () => {
    setFormError('');
    setErrors({});
    setLoading(true);
    try {
      await signUp(name.trim(), email.trim(), password, confirmation);
    } catch (error) {
      setFormError(error.message);
      setErrors(error.errors || {}); // 422 messages from Laravel, shown per field
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>It only takes a minute</Text>

          <Banner message={formError} />

          <Input label="Name" value={name} onChangeText={setName} placeholder="Your full name" error={errors.name?.[0]} />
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
            placeholder="At least 8 characters"
            secureTextEntry
            autoCapitalize="none"
            error={errors.password?.[0]}
          />
          <Input
            label="Confirm password"
            value={confirmation}
            onChangeText={setConfirmation}
            placeholder="Type the password again"
            secureTextEntry
            autoCapitalize="none"
          />

          <Button title="Register" onPress={submit} loading={loading} />

          <Pressable onPress={() => navigation.goBack()} style={styles.link}>
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkBold}>Log in</Text>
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
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', color: colors.text },
  subtitle: { fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: 24, marginTop: 4 },
  link: { marginTop: 20, alignItems: 'center' },
  linkText: { color: colors.muted, fontSize: 15 },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
