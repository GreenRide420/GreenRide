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

export default function DriverRegister() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [vehicleMake, setVehicleMake] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!name.trim()) return 'Please enter your full name.';
    if (!email.trim()) return 'Please enter your email.';
    if (!phone.trim()) return 'Phone number is required for drivers.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (!vehicleMake.trim() || !vehicleModel.trim()) return 'Please enter your vehicle information.';
    if (!licensePlate.trim()) return 'License plate is required.';
    return null;
  };

  const handleRegister = async () => {
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setError('');
    setLoading(true);
    try {
      const { user, token } = await authApi.register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: 'driver',
        phone: phone.trim(),
      });
      setUser(user, token);
      router.replace('/(driver)/(tabs)/dashboard');
    } catch (err: any) {
      setError(err.message ?? 'Registration failed. Please try again.');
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
          <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
            <Text style={styles.backLinkText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.logo}>GREENRIDE</Text>
          <Text style={styles.driverLabel}>DRIVER</Text>
          <Text style={styles.title}>Apply to Drive</Text>
          <Text style={styles.subtitle}>Join our delivery network</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <Text style={styles.sectionHeader}>Personal Info</Text>

            {[
              { label: 'Full Name', value: name, onChange: setName, placeholder: 'John Doe', keyboard: 'default' as const },
              { label: 'Email', value: email, onChange: setEmail, placeholder: 'you@example.com', keyboard: 'email-address' as const, autoCapitalize: 'none' as const },
              { label: 'Phone', value: phone, onChange: setPhone, placeholder: '(555) 555-5555', keyboard: 'phone-pad' as const },
              { label: 'Password (min. 8 chars)', value: password, onChange: setPassword, placeholder: '••••••••', secure: true },
              { label: 'Confirm Password', value: confirmPassword, onChange: setConfirmPassword, placeholder: '••••••••', secure: true },
            ].map((field) => (
              <View key={field.label} style={styles.field}>
                <Text style={styles.label}>{field.label}</Text>
                <TextInput
                  style={styles.input}
                  value={field.value}
                  onChangeText={field.onChange}
                  placeholder={field.placeholder}
                  placeholderTextColor={D.textMuted}
                  keyboardType={field.keyboard ?? 'default'}
                  autoCapitalize={field.autoCapitalize ?? 'words'}
                  secureTextEntry={field.secure ?? false}
                  returnKeyType="next"
                />
              </View>
            ))}

            <Text style={styles.sectionHeader}>Vehicle Info</Text>

            {[
              { label: 'Make', value: vehicleMake, onChange: setVehicleMake, placeholder: 'Toyota' },
              { label: 'Model', value: vehicleModel, onChange: setVehicleModel, placeholder: 'Camry' },
              { label: 'Year', value: vehicleYear, onChange: setVehicleYear, placeholder: '2020', keyboard: 'numeric' as const },
              { label: 'Color', value: vehicleColor, onChange: setVehicleColor, placeholder: 'Silver' },
              { label: 'License Plate', value: licensePlate, onChange: setLicensePlate, placeholder: 'ABC-1234', autoCapitalize: 'characters' as const },
            ].map((field) => (
              <View key={field.label} style={styles.field}>
                <Text style={styles.label}>{field.label}</Text>
                <TextInput
                  style={styles.input}
                  value={field.value}
                  onChangeText={field.onChange}
                  placeholder={field.placeholder}
                  placeholderTextColor={D.textMuted}
                  keyboardType={field.keyboard ?? 'default'}
                  autoCapitalize={field.autoCapitalize ?? 'words'}
                  returnKeyType="next"
                />
              </View>
            ))}

            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={D.background} />
              ) : (
                <Text style={styles.submitBtnText}>Submit Application</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already a driver? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.footerLink}>Sign in</Text>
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
  logo: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 42, color: D.accent, letterSpacing: 4 },
  driverLabel: { fontFamily: 'BarlowCondensed_600SemiBold', fontSize: 14, color: D.textSecondary, letterSpacing: 4, marginBottom: 16 },
  title: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 36, color: D.text, letterSpacing: 1 },
  subtitle: { fontFamily: 'Barlow_400Regular', fontSize: 15, color: D.textSecondary, marginTop: 4, marginBottom: 32 },
  errorBox: { backgroundColor: D.dangerDim, borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: D.danger },
  errorText: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.danger },
  form: { gap: 16 },
  sectionHeader: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 18, color: D.accent, letterSpacing: 1, marginTop: 8, marginBottom: -4 },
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
