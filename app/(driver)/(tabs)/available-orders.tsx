import { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { driverApi, AvailableOrder } from '../../../services/api';
import { useDriverStore } from '../../../store/driverStore';
import { DriverColors } from '../../../constants/colors';

const POLL_INTERVAL = 10000;

export default function AvailableOrders() {
  const router = useRouter();
  const { isOnline, setActiveOrder } = useDriverStore();
  const [orders, setOrders] = useState<AvailableOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [error, setError] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await driverApi.availableOrders();
      setOrders(data);
      setError('');
    } catch (err: any) {
      setError(err.message ?? 'Failed to fetch orders.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    intervalRef.current = setInterval(fetchOrders, POLL_INTERVAL);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchOrders]);

  const handleAccept = async (orderId: string) => {
    setAccepting(orderId);
    try {
      const order = await driverApi.acceptOrder(orderId);
      setActiveOrder(order);
      router.push('/(driver)/(tabs)/active-delivery');
    } catch (err: any) {
      Alert.alert('Unable to Accept', err.message ?? 'This order may have already been taken.');
      fetchOrders();
    } finally {
      setAccepting(null);
    }
  };

  const renderOrder = ({ item }: { item: AvailableOrder }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>#{item._id.slice(-6).toUpperCase()}</Text>
        <Text style={styles.orderTime}>
          {new Date(item.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>

      <View style={styles.routeInfo}>
        <View style={styles.routeRow}>
          <Text style={styles.routeIcon}>🏪</Text>
          <View>
            <Text style={styles.routeLabel}>Pickup</Text>
            <Text style={styles.routeAddress} numberOfLines={1}>{item.dispensaryName}</Text>
            <Text style={styles.routeSubAddress} numberOfLines={1}>{item.dispensaryAddress}</Text>
          </View>
        </View>
        <View style={styles.routeConnector} />
        <View style={styles.routeRow}>
          <Text style={styles.routeIcon}>📍</Text>
          <View>
            <Text style={styles.routeLabel}>Delivery</Text>
            <Text style={styles.routeAddress} numberOfLines={2}>{item.deliveryAddress}</Text>
          </View>
        </View>
      </View>

      <View style={styles.orderMeta}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Items</Text>
          <Text style={styles.metaValue}>{item.itemCount}</Text>
        </View>
        {item.estimatedDistance != null && (
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Distance</Text>
            <Text style={styles.metaValue}>{item.estimatedDistance.toFixed(1)} mi</Text>
          </View>
        )}
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Order Total</Text>
          <Text style={styles.metaValueAccent}>${item.total.toFixed(2)}</Text>
        </View>
        {item.estimatedEarnings != null && (
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>You Earn</Text>
            <Text style={styles.metaValueEarn}>${item.estimatedEarnings.toFixed(2)}</Text>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={[styles.acceptBtn, accepting === item._id && styles.acceptBtnDisabled]}
        onPress={() => handleAccept(item._id)}
        disabled={accepting !== null}
        activeOpacity={0.85}
      >
        {accepting === item._id ? (
          <ActivityIndicator color={D.background} />
        ) : (
          <Text style={styles.acceptBtnText}>Accept Order</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Available Orders</Text>
        <View style={[styles.statusPill, isOnline ? styles.onlinePill : styles.offlinePill]}>
          <Text style={[styles.statusPillText, isOnline ? styles.onlineText : styles.offlineText]}>
            {isOnline ? '● Online' : '● Offline'}
          </Text>
        </View>
      </View>

      {!isOnline ? (
        <View style={styles.offlineMessage}>
          <Text style={styles.offlineIcon}>😴</Text>
          <Text style={styles.offlineTitle}>You're offline</Text>
          <Text style={styles.offlineText}>
            Go online from the Dashboard to start receiving orders.
          </Text>
          <TouchableOpacity
            style={styles.goOnlineBtn}
            onPress={() => router.push('/(driver)/(tabs)/dashboard')}
          >
            <Text style={styles.goOnlineBtnText}>Go to Dashboard</Text>
          </TouchableOpacity>
        </View>
      ) : loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={D.accent} />
          <Text style={styles.loadingText}>Looking for orders...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchOrders}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchOrders(); }}
              tintColor={D.accent}
            />
          }
          ListHeaderComponent={
            <Text style={styles.listHeader}>
              {orders.length} order{orders.length !== 1 ? 's' : ''} available · Refreshing every 10s
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>😴</Text>
              <Text style={styles.emptyTitle}>No orders available</Text>
              <Text style={styles.emptyText}>Hang tight — orders will appear here in real time</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const D = DriverColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: D.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  title: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 28, color: D.text, letterSpacing: 1 },
  statusPill: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  onlinePill: { backgroundColor: D.successDim, borderColor: D.success },
  offlinePill: { backgroundColor: D.card, borderColor: D.cardBorder },
  statusPillText: { fontFamily: 'Barlow_600SemiBold', fontSize: 12 },
  onlineText: { color: D.success },
  offlineText: { color: D.textSecondary },
  list: { padding: 16, paddingBottom: 32 },
  listHeader: { fontFamily: 'Barlow_400Regular', fontSize: 12, color: D.textSecondary, marginBottom: 12, paddingHorizontal: 4 },
  orderCard: {
    backgroundColor: D.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: D.cardBorder,
    gap: 14,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 18, color: D.accent, letterSpacing: 1 },
  orderTime: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.textSecondary },
  routeInfo: { gap: 4 },
  routeRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  routeIcon: { fontSize: 16, marginTop: 2 },
  routeLabel: { fontFamily: 'Barlow_400Regular', fontSize: 11, color: D.textMuted, marginBottom: 1 },
  routeAddress: { fontFamily: 'Barlow_600SemiBold', fontSize: 14, color: D.text },
  routeSubAddress: { fontFamily: 'Barlow_400Regular', fontSize: 12, color: D.textSecondary },
  routeConnector: { width: 2, height: 16, backgroundColor: D.cardBorder, marginLeft: 8, marginVertical: 2 },
  orderMeta: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: D.backgroundSecondary,
    borderRadius: 10,
    padding: 12,
  },
  metaItem: { flex: 1, alignItems: 'center' },
  metaLabel: { fontFamily: 'Barlow_400Regular', fontSize: 11, color: D.textMuted, marginBottom: 2 },
  metaValue: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.text },
  metaValueAccent: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.accent },
  metaValueEarn: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.success },
  acceptBtn: {
    backgroundColor: D.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  acceptBtnDisabled: { opacity: 0.6 },
  acceptBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 15, color: D.background },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary },
  offlineMessage: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingHorizontal: 32 },
  offlineIcon: { fontSize: 56 },
  offlineTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 28, color: D.text },
  offlineText: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary, textAlign: 'center' },
  goOnlineBtn: { backgroundColor: D.accent, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24, marginTop: 8 },
  goOnlineBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.background },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  errorIcon: { fontSize: 40 },
  errorText: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary },
  retryBtn: { backgroundColor: D.accent, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 20 },
  retryBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.background },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 24, color: D.text },
  emptyText: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary, textAlign: 'center' },
});
