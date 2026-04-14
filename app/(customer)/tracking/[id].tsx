import { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { orderApi, Order } from '../../../services/api';
import { CustomerColors } from '../../../constants/colors';

const POLL_INTERVAL = 8000;

const ORDER_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: '📋', desc: 'Your order has been received' },
  { key: 'confirmed', label: 'Confirmed', icon: '✅', desc: 'Dispensary confirmed your order' },
  { key: 'preparing', label: 'Preparing', icon: '🌿', desc: 'Your order is being prepared' },
  { key: 'ready', label: 'Ready', icon: '📦', desc: 'Packed and ready for pickup' },
  { key: 'picked_up', label: 'On the Way', icon: '🚗', desc: 'Driver picked up your order' },
  { key: 'delivered', label: 'Delivered', icon: '🎉', desc: 'Enjoy your delivery!' },
] as const;

const STATUS_ORDER = ORDER_STEPS.map((s) => s.key);

function getStepIndex(status: Order['status']): number {
  const idx = STATUS_ORDER.indexOf(status as typeof STATUS_ORDER[number]);
  return idx >= 0 ? idx : 0;
}

export default function OrderTracking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    try {
      const data = await orderApi.get(id);
      setOrder(data);
      setError('');
      if (data.status === 'delivered' || data.status === 'cancelled') {
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    } catch (err: any) {
      setError(err.message ?? 'Failed to fetch order status.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
    intervalRef.current = setInterval(fetchOrder, POLL_INTERVAL);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchOrder]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={C.accent} />
          <Text style={styles.loadingText}>Loading your order...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push('/(customer)/(tabs)/home')}>
            <Text style={styles.backText}>← Home</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Unable to Load Order</Text>
          <Text style={styles.errorText}>{error || 'Order not found.'}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchOrder}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(customer)/(tabs)/home')}>
          <Text style={styles.backText}>← Home</Text>
        </TouchableOpacity>
        <View style={styles.orderIdBadge}>
          <Text style={styles.orderIdText}>#{order._id.slice(-6).toUpperCase()}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Status Banner */}
        <View style={[styles.statusBanner, isCancelled && styles.cancelledBanner]}>
          <Text style={styles.statusEmoji}>
            {isCancelled ? '❌' : ORDER_STEPS[currentStep].icon}
          </Text>
          <View>
            <Text style={styles.statusLabel}>
              {isCancelled ? 'Order Cancelled' : ORDER_STEPS[currentStep].label}
            </Text>
            <Text style={styles.statusDesc}>
              {isCancelled
                ? 'This order has been cancelled.'
                : ORDER_STEPS[currentStep].desc}
            </Text>
          </View>
        </View>

        {/* Progress Steps */}
        {!isCancelled && (
          <View style={styles.stepsContainer}>
            {ORDER_STEPS.map((step, index) => {
              const isCompleted = index < currentStep;
              const isActive = index === currentStep;
              return (
                <View key={step.key} style={styles.stepRow}>
                  <View style={styles.stepLeft}>
                    <View
                      style={[
                        styles.stepCircle,
                        isCompleted && styles.stepCircleCompleted,
                        isActive && styles.stepCircleActive,
                      ]}
                    >
                      {isCompleted ? (
                        <Text style={styles.stepCheckmark}>✓</Text>
                      ) : (
                        <Text style={styles.stepIcon}>{step.icon}</Text>
                      )}
                    </View>
                    {index < ORDER_STEPS.length - 1 && (
                      <View
                        style={[styles.stepLine, isCompleted && styles.stepLineCompleted]}
                      />
                    )}
                  </View>
                  <View style={styles.stepContent}>
                    <Text
                      style={[
                        styles.stepLabel,
                        isCompleted && styles.stepLabelCompleted,
                        isActive && styles.stepLabelActive,
                      ]}
                    >
                      {step.label}
                    </Text>
                    {isActive && (
                      <Text style={styles.stepDesc}>{step.desc}</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Map Placeholder */}
        {(order.status === 'picked_up' || order.status === 'delivered') && (
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapIcon}>🗺️</Text>
            <Text style={styles.mapText}>Live Map</Text>
            <Text style={styles.mapSubtext}>Driver location tracking active</Text>
          </View>
        )}

        {/* Driver Info */}
        {order.driver && order.status !== 'pending' && order.status !== 'confirmed' && (
          <View style={styles.driverCard}>
            <Text style={styles.driverCardTitle}>Your Driver</Text>
            <View style={styles.driverInfo}>
              <View style={styles.driverAvatar}>
                <Text style={styles.driverAvatarText}>
                  {order.driver.name?.charAt(0).toUpperCase() ?? 'D'}
                </Text>
              </View>
              <View>
                <Text style={styles.driverName}>{order.driver.name ?? 'Your Driver'}</Text>
                {order.driver.vehicle && (
                  <Text style={styles.driverVehicle}>
                    {order.driver.vehicle.color} {order.driver.vehicle.make}{' '}
                    {order.driver.vehicle.model}
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Order Summary */}
        <View style={styles.orderSummary}>
          <Text style={styles.summaryTitle}>Order Details</Text>
          {order.items.map((item, idx) => (
            <View key={idx} style={styles.summaryItem}>
              <Text style={styles.summaryItemName}>
                {item.quantity}x {item.name}
              </Text>
              <Text style={styles.summaryItemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotal}>Total</Text>
            <Text style={styles.summaryTotalValue}>${order.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.addressCard}>
          <Text style={styles.addressLabel}>📍 Delivering to</Text>
          <Text style={styles.addressText}>{order.deliveryAddress}</Text>
        </View>

        {/* Polling indicator */}
        {order.status !== 'delivered' && order.status !== 'cancelled' && (
          <Text style={styles.pollingText}>Auto-refreshing every 8 seconds...</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const C = CustomerColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backText: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: C.textSecondary },
  orderIdBadge: {
    backgroundColor: C.accentDim,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: C.accentBorder,
  },
  orderIdText: { fontFamily: 'DMSans_700Bold', fontSize: 12, color: C.accent },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.accentDim,
    borderRadius: 14,
    padding: 16,
    gap: 14,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: C.accentBorder,
  },
  cancelledBanner: { backgroundColor: C.dangerDim, borderColor: C.danger },
  statusEmoji: { fontSize: 36 },
  statusLabel: { fontFamily: 'DMSans_700Bold', fontSize: 18, color: C.text },
  statusDesc: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary, marginTop: 2 },
  stepsContainer: { marginBottom: 24 },
  stepRow: { flexDirection: 'row', gap: 14 },
  stepLeft: { alignItems: 'center', width: 40 },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: C.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleCompleted: { backgroundColor: C.accentDim, borderColor: C.accent },
  stepCircleActive: { backgroundColor: C.accent, borderColor: C.accent },
  stepCheckmark: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.accent },
  stepIcon: { fontSize: 18 },
  stepLine: { width: 2, flex: 1, backgroundColor: C.cardBorder, marginVertical: 4, minHeight: 24 },
  stepLineCompleted: { backgroundColor: C.accent },
  stepContent: { flex: 1, paddingTop: 8, paddingBottom: 16 },
  stepLabel: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: C.textMuted },
  stepLabelCompleted: { color: C.accent },
  stepLabelActive: { color: C.text, fontFamily: 'DMSans_700Bold', fontSize: 15 },
  stepDesc: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: C.textSecondary, marginTop: 3 },
  mapPlaceholder: {
    height: 160,
    backgroundColor: C.card,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.cardBorder,
    marginBottom: 16,
    gap: 4,
  },
  mapIcon: { fontSize: 40 },
  mapText: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.text },
  mapSubtext: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: C.textSecondary },
  driverCard: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    marginBottom: 16,
  },
  driverCardTitle: { fontFamily: 'DMSans_700Bold', fontSize: 14, color: C.textSecondary, marginBottom: 10 },
  driverInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  driverAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.accentDim,
    borderWidth: 1.5,
    borderColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverAvatarText: { fontFamily: 'DMSans_700Bold', fontSize: 18, color: C.accent },
  driverName: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: C.text },
  driverVehicle: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: C.textSecondary, marginTop: 2 },
  orderSummary: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    marginBottom: 12,
    gap: 8,
  },
  summaryTitle: { fontFamily: 'DMSans_700Bold', fontSize: 14, color: C.textSecondary, marginBottom: 4 },
  summaryItem: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryItemName: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.text },
  summaryItemPrice: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.text },
  summaryDivider: { height: 1, backgroundColor: C.divider },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryTotal: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.text },
  summaryTotalValue: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.accent },
  addressCard: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    marginBottom: 16,
  },
  addressLabel: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: C.textSecondary, marginBottom: 4 },
  addressText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.text },
  pollingText: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: C.textMuted, textAlign: 'center' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingHorizontal: 32 },
  errorIcon: { fontSize: 48 },
  errorTitle: { fontFamily: 'BebasNeue_400Regular', fontSize: 28, color: C.text },
  errorText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary, textAlign: 'center' },
  retryBtn: { backgroundColor: C.accent, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  retryBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 14, color: C.background },
});
