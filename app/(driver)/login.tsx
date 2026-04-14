import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { authApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { DriverColors } from '../../constants/colors';

export default function DriverLogin() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { user, token } = await authApi.login(email.trim().toLowerCase(), password);
      if (user.role !== 'driver') {
        setError('This account is registered as a customer. Use the customer app.');
        return;
      }
      setUser(user, token);
      router.replace('/(driver)/(tabs)/dashboard');
    } catch (err: any) {
      setError(err.message ?? 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.backLink} onPress={() => router.replace('/')}>
            <Text style={styles.backLinkText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.logo}>GREENRIDE</Text>
          <Text style={styles.driverLabel}>DRIVER</Text>
          <Text style={styles.title}>Driver Sign In</Text>
          <Text style={styles.subtitle}>Start earning today</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={D.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={D.textMuted}
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={D.background} />
              ) : (
                <Text style={styles.submitBtnText}>Sign In</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New driver? </Text>
            <TouchableOpacity onPress={() => router.push('/(driver)/register')}>
              <Text style={styles.footerLink}>Apply to drive</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const D = DriverColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: D.background },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40 },
  backLink: { marginBottom: 32 },
  backLinkText: { fontFamily: 'Barlow_500Medium', fontSize: 15, color: D.textSecondary },
  logo: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 42, color: D.accent, letterSpacing: 4, marginBottom: 0 },
  driverLabel: {
    fontFamily: 'BarlowCondensed_600SemiBold',
    fontSize: 14,
    color: D.textSecondary,
    letterSpacing: 4,
    marginBottom: 16,
  },
  title: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 36, color: D.text, letterSpacing: 1 },
  subtitle: { fontFamily: 'Barlow_400Regular', fontSize: 15, color: D.textSecondary, marginTop: 4, marginBottom: 32 },
  errorBox: { backgroundColor: D.dangerDim, borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: D.danger },
  errorText: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.danger },
  form: { gap: 16 },
  field: { gap: 6 },
  label: { fontFamily: 'Barlow_600SemiBold', fontSize: 13, color: D.textSecondary, letterSpacing: 0.5 },
  input: { backgroundColor: D.inputBackground, borderRadius: 12, borderWidth: 1, borderColor: D.inputBorder, paddingHorizontal: 16, paddingVertical: 14, fontFamily: 'Barlow_400Regular', fontSize: 15, color: D.text },
  submitBtn: { backgroundColor: D.accent, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 16, color: D.background },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary },
  footerLink: { fontFamily: 'Barlow_600SemiBold', fontSize: 14, color: D.accent },
});
