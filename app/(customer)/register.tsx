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
import { CustomerColors } from '../../constants/colors';

export default function CustomerRegister() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!name.trim()) return 'Please enter your full name.';
    if (!email.trim()) return 'Please enter your email.';
    if (!dateOfBirth.trim()) return 'Please enter your date of birth (MM/DD/YYYY).';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';

    // Check age
    const [month, day, year] = dateOfBirth.split('/').map(Number);
    if (!month || !day || !year || year < 1900) return 'Please enter a valid date of birth.';
    const dob = new Date(year, month - 1, day);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    const actualAge =
      monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate()) ? age - 1 : age;
    if (actualAge < 21) return 'You must be 21 or older to create an account.';

    return null;
  };

  const handleRegister = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const [month, day, year] = dateOfBirth.split('/').map(Number);
      const isoDate = new Date(year, month - 1, day).toISOString();

      const { user, token } = await authApi.register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: 'customer',
        dateOfBirth: isoDate,
        phone: phone.trim() || undefined,
      });
      setUser(user, token);
      router.replace('/(customer)/(tabs)/home');
    } catch (err: any) {
      setError(err.message ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDOB = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    let formatted = cleaned;
    if (cleaned.length >= 2) formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2);
    if (cleaned.length >= 4) formatted = formatted.slice(0, 5) + '/' + cleaned.slice(4, 8);
    setDateOfBirth(formatted);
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
          <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
            <Text style={styles.backLinkText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.logo}>GREENRIDE</Text>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join to start ordering</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Jane Smith"
                placeholderTextColor={C.textMuted}
                autoComplete="name"
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={C.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Phone (optional)</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="(555) 555-5555"
                placeholderTextColor={C.textMuted}
                keyboardType="phone-pad"
                autoComplete="tel"
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Date of Birth (must be 21+)</Text>
              <TextInput
                style={styles.input}
                value={dateOfBirth}
                onChangeText={formatDOB}
                placeholder="MM/DD/YYYY"
                placeholderTextColor={C.textMuted}
                keyboardType="numeric"
                maxLength={10}
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Min. 8 characters"
                placeholderTextColor={C.textMuted}
                secureTextEntry
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="••••••••"
                placeholderTextColor={C.textMuted}
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={handleRegister}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={C.background} />
              ) : (
                <Text style={styles.submitBtnText}>Create Account</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.footerLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const C = CustomerColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40 },
  backLink: { marginBottom: 32 },
  backLinkText: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: C.textSecondary },
  logo: { fontFamily: 'BebasNeue_400Regular', fontSize: 40, color: C.accent, letterSpacing: 4, marginBottom: 8 },
  title: { fontFamily: 'BebasNeue_400Regular', fontSize: 36, color: C.text, letterSpacing: 1 },
  subtitle: { fontFamily: 'DMSans_400Regular', fontSize: 15, color: C.textSecondary, marginTop: 4, marginBottom: 32 },
  errorBox: { backgroundColor: C.dangerDim, borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: C.danger },
  errorText: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.danger },
  form: { gap: 16 },
  field: { gap: 6 },
  label: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: C.textSecondary, letterSpacing: 0.5 },
  input: { backgroundColor: C.inputBackground, borderRadius: 12, borderWidth: 1, borderColor: C.inputBorder, paddingHorizontal: 16, paddingVertical: 14, fontFamily: 'DMSans_400Regular', fontSize: 15, color: C.text },
  submitBtn: { backgroundColor: C.accent, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.background },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary },
  footerLink: { fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: C.accent },
});
