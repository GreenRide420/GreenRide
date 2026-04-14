import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { orderApi, Order } from '../../../services/api';
import { useAuthStore } from '../../../store/authStore';
import { CustomerColors } from '../../../constants/colors';

const STATUS_LABELS: Record<Order['status'], string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  picked_up: 'On the Way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function CustomerProfile() {
  const router = useRouter();
  const { user, clearUser } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    orderApi
      .history()
      .then(setOrders)
      .catch(() => {}) // silently fail — history is non-critical
      .finally(() => setLoadingOrders(false));
  }, []);

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.signedOutContainer}>
          <Text style={styles.signedOutIcon}>👤</Text>
          <Text style={styles.signedOutTitle}>Not signed in</Text>
          <TouchableOpacity
            style={styles.signInBtn}
            onPress={() => router.push('/(customer)/login')}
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
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          {user.phone && <Text style={styles.userPhone}>{user.phone}</Text>}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{orders.length}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {orders.filter((o) => o.status === 'delivered').length}
            </Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              ${orders
                .filter((o) => o.status === 'delivered')
                .reduce((s, o) => s + o.total, 0)
                .toFixed(0)}
            </Text>
            <Text style={styles.statLabel}>Spent</Text>
          </View>
        </View>

        {/* Order History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order History</Text>
          {loadingOrders ? (
            <ActivityIndicator color={C.accent} style={{ marginTop: 16 }} />
          ) : orders.length === 0 ? (
            <View style={styles.emptyOrders}>
              <Text style={styles.emptyOrdersIcon}>📦</Text>
              <Text style={styles.emptyOrdersText}>No orders yet</Text>
            </View>
          ) : (
            orders.map((order) => (
              <TouchableOpacity
                key={order._id}
                style={styles.orderCard}
                onPress={() => router.push(`/(customer)/tracking/${order._id}`)}
                activeOpacity={0.85}
              >
                <View style={styles.orderCardLeft}>
                  <Text style={styles.orderDispensary} numberOfLines={1}>
                    {order.dispensary?.name ?? 'Dispensary'}
                  </Text>
                  <Text style={styles.orderDate}>
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Text>
                  <Text style={styles.orderItems}>
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                  </Text>
                </View>
                <View style={styles.orderCardRight}>
                  <Text style={styles.orderTotal}>${order.total.toFixed(2)}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      order.status === 'delivered' ? styles.deliveredBadge :
                      order.status === 'cancelled' ? styles.cancelledBadge :
                      styles.activeBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        order.status === 'delivered' ? styles.deliveredText :
                        order.status === 'cancelled' ? styles.cancelledText :
                        styles.activeText,
                      ]}
                    >
                      {STATUS_LABELS[order.status]}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity style={styles.settingsRow}>
              <Text style={styles.settingsRowIcon}>🔔</Text>
              <Text style={styles.settingsRowLabel}>Notifications</Text>
              <Text style={styles.settingsRowArrow}>›</Text>
            </TouchableOpacity>
            <View style={styles.settingsDivider} />
            <TouchableOpacity style={styles.settingsRow}>
              <Text style={styles.settingsRowIcon}>🔒</Text>
              <Text style={styles.settingsRowLabel}>Privacy</Text>
              <Text style={styles.settingsRowArrow}>›</Text>
            </TouchableOpacity>
            <View style={styles.settingsDivider} />
            <TouchableOpacity style={styles.settingsRow}>
              <Text style={styles.settingsRowIcon}>❓</Text>
              <Text style={styles.settingsRowLabel}>Help & Support</Text>
              <Text style={styles.settingsRowArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutBtnText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>GreenRide v1.0.0 · Blackscroog LLC</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const C = CustomerColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 48 },
  profileHeader: { alignItems: 'center', marginBottom: 24, paddingTop: 12 },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.accentDim,
    borderWidth: 2,
    borderColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarLargeText: { fontFamily: 'BebasNeue_400Regular', fontSize: 36, color: C.accent },
  userName: { fontFamily: 'DMSans_700Bold', fontSize: 22, color: C.text, marginBottom: 4 },
  userEmail: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary },
  userPhone: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  statValue: { fontFamily: 'BebasNeue_400Regular', fontSize: 28, color: C.accent },
  statLabel: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: C.textSecondary, marginTop: 2 },
  section: { marginBottom: 24 },
  sectionTitle: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.text, marginBottom: 12 },
  orderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  orderCardLeft: { flex: 1, gap: 2 },
  orderDispensary: { fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: C.text },
  orderDate: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: C.textSecondary },
  orderItems: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: C.textMuted },
  orderCardRight: { alignItems: 'flex-end', gap: 6 },
  orderTotal: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.text },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  deliveredBadge: { backgroundColor: C.accentDim },
  cancelledBadge: { backgroundColor: C.dangerDim },
  activeBadge: { backgroundColor: 'rgba(245,166,35,0.15)' },
  statusText: { fontFamily: 'DMSans_600SemiBold', fontSize: 11 },
  deliveredText: { color: C.accent },
  cancelledText: { color: C.danger },
  activeText: { color: '#f5a623' },
  emptyOrders: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyOrdersIcon: { fontSize: 40 },
  emptyOrdersText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary },
  settingsCard: {
    backgroundColor: C.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  settingsRowIcon: { fontSize: 18 },
  settingsRowLabel: { flex: 1, fontFamily: 'DMSans_500Medium', fontSize: 15, color: C.text },
  settingsRowArrow: { fontFamily: 'DMSans_400Regular', fontSize: 20, color: C.textMuted },
  settingsDivider: { height: 1, backgroundColor: C.divider, marginHorizontal: 16 },
  signOutBtn: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.danger,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  signOutBtnText: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: C.danger },
  version: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: C.textMuted, textAlign: 'center' },
  // Signed out state
  signedOutContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  signedOutIcon: { fontSize: 64 },
  signedOutTitle: { fontFamily: 'DMSans_600SemiBold', fontSize: 20, color: C.textSecondary },
  signInBtn: { backgroundColor: C.accent, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32 },
  signInBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.background },
});
