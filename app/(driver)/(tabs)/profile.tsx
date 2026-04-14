import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../store/authStore';
import { useDriverStore } from '../../../store/driverStore';
import { DriverColors } from '../../../constants/colors';
import { Driver } from '../../../services/api';

export default function DriverProfile() {
  const router = useRouter();
  const { user, clearUser } = useAuthStore();
  const { earnings, isOnline } = useDriverStore();
  const driver = user as Driver | null;

  if (!driver) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.signedOutContainer}>
          <Text style={styles.signedOutIcon}>👤</Text>
          <TouchableOpacity
            style={styles.signInBtn}
            onPress={() => router.replace('/(driver)/login')}
          >
            <Text style={styles.signInBtnText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await clearUser();
          router.replace('/');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Driver Card */}
        <View style={styles.driverCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{driver.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={[styles.onlineDot, isOnline && styles.onlineDotActive]} />
          </View>
          <Text style={styles.driverName}>{driver.name}</Text>
          <Text style={styles.driverEmail}>{driver.email}</Text>
          {driver.phone && <Text style={styles.driverPhone}>{driver.phone}</Text>}
          <View style={[styles.statusBadge, isOnline && styles.statusBadgeOnline]}>
            <Text style={[styles.statusText, isOnline && styles.statusTextOnline]}>
              {isOnline ? '● Online' : '● Offline'}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>${earnings?.today.toFixed(2) ?? '0.00'}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{earnings?.allTimeOrders ?? 0}</Text>
            <Text style={styles.statLabel}>Total Deliveries</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>${earnings?.allTime.toFixed(2) ?? '0.00'}</Text>
            <Text style={styles.statLabel}>All Time</Text>
          </View>
        </View>

        {/* Vehicle Info */}
        {driver.vehicle && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vehicle</Text>
            <View style={styles.vehicleCard}>
              <Text style={styles.vehicleIcon}>🚗</Text>
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleName}>
                  {driver.vehicle.year} {driver.vehicle.make} {driver.vehicle.model}
                </Text>
                <Text style={styles.vehicleDetail}>{driver.vehicle.color}</Text>
                <Text style={styles.vehiclePlate}>{driver.vehicle.licensePlate}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingsCard}>
            {[
              { icon: '🔔', label: 'Notifications' },
              { icon: '📍', label: 'Location Sharing' },
              { icon: '💳', label: 'Payment Info' },
              { icon: '📄', label: 'Documents & Compliance' },
              { icon: '❓', label: 'Driver Support' },
            ].map((item, idx, arr) => (
              <View key={item.label}>
                <TouchableOpacity style={styles.settingsRow}>
                  <Text style={styles.settingsRowIcon}>{item.icon}</Text>
                  <Text style={styles.settingsRowLabel}>{item.label}</Text>
                  <Text style={styles.settingsRowArrow}>›</Text>
                </TouchableOpacity>
                {idx < arr.length - 1 && <View style={styles.settingsDivider} />}
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutBtnText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>GreenRide Driver v1.0.0 · Blackscroog LLC</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const D = DriverColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: D.background },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 48 },
  driverCard: {
    alignItems: 'center',
    backgroundColor: D.card,
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: D.cardBorder,
    gap: 6,
  },
  avatarContainer: { position: 'relative', marginBottom: 4 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: D.accentDim,
    borderWidth: 2,
    borderColor: D.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 36, color: D.accent },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: D.textMuted,
    borderWidth: 2,
    borderColor: D.card,
  },
  onlineDotActive: { backgroundColor: D.success },
  driverName: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 26, color: D.text, letterSpacing: 0.5 },
  driverEmail: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary },
  driverPhone: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary },
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: D.inputBackground,
    marginTop: 4,
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  statusBadgeOnline: { backgroundColor: D.successDim, borderColor: D.success },
  statusText: { fontFamily: 'Barlow_600SemiBold', fontSize: 13, color: D.textSecondary },
  statusTextOnline: { color: D.success },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1,
    backgroundColor: D.card,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  statValue: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 20, color: D.accent },
  statLabel: { fontFamily: 'Barlow_400Regular', fontSize: 11, color: D.textSecondary, textAlign: 'center', marginTop: 2 },
  section: { marginBottom: 16 },
  sectionTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 20, color: D.text, letterSpacing: 0.5, marginBottom: 10 },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: D.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  vehicleIcon: { fontSize: 36 },
  vehicleInfo: { flex: 1, gap: 2 },
  vehicleName: { fontFamily: 'Barlow_700Bold', fontSize: 15, color: D.text },
  vehicleDetail: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.textSecondary },
  vehiclePlate: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 16, color: D.accent, letterSpacing: 2 },
  settingsCard: { backgroundColor: D.card, borderRadius: 14, borderWidth: 1, borderColor: D.cardBorder, overflow: 'hidden' },
  settingsRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  settingsRowIcon: { fontSize: 18 },
  settingsRowLabel: { flex: 1, fontFamily: 'Barlow_500Medium', fontSize: 15, color: D.text },
  settingsRowArrow: { fontFamily: 'Barlow_400Regular', fontSize: 20, color: D.textMuted },
  settingsDivider: { height: 1, backgroundColor: D.divider, marginHorizontal: 16 },
  signOutBtn: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: D.danger,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  signOutBtnText: { fontFamily: 'Barlow_600SemiBold', fontSize: 15, color: D.danger },
  version: { fontFamily: 'Barlow_400Regular', fontSize: 11, color: D.textMuted, textAlign: 'center' },
  signedOutContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  signedOutIcon: { fontSize: 64 },
  signInBtn: { backgroundColor: D.accent, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32 },
  signInBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 15, color: D.background },
});
