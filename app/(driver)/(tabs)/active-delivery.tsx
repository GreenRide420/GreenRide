import { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { driverApi, Order } from '../../../services/api';
import { useDriverStore } from '../../../store/driverStore';
import { DriverColors } from '../../../constants/colors';

const DELIVERY_STEPS = [
  { key: 'heading_to_dispensary', label: 'Heading to Dispensary', icon: '🏪', action: 'Arrived at Dispensary' },
  { key: 'at_dispensary', label: 'At Dispensary', icon: '📋', action: 'Order Picked Up' },
  { key: 'order_picked_up', label: 'Order Picked Up', icon: '📦', action: 'Heading to Customer' },
  { key: 'heading_to_customer', label: 'Heading to Customer', icon: '🚗', action: 'Arrived at Customer' },
  { key: 'at_customer', label: 'At Customer Location', icon: '🏠', action: 'Order Delivered' },
  { key: 'delivered', label: 'Order Delivered', icon: '🎉', action: '' },
] as const;

export default function ActiveDelivery() {
  const router = useRouter();
  const { activeOrder, setActiveOrder, fetchEarnings } = useDriverStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const locationRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!activeOrder) return;

    // Start GPS tracking for driver location updates
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      locationRef.current = setInterval(async () => {
        const loc = await Location.getCurrentPositionAsync({});
        try {
          await driverApi.updateLocation(loc.coords.latitude, loc.coords.longitude);
        } catch {
          // Non-fatal — location update failure shouldn't disrupt delivery
        }
      }, 15000); // every 15 seconds
    })();

    return () => {
      if (locationRef.current) clearInterval(locationRef.current);
    };
  }, [activeOrder]);

  const handleNextStep = async () => {
    if (!activeOrder || currentStep >= DELIVERY_STEPS.length - 1) return;

    const nextStep = currentStep + 1;
    const isLastStep = nextStep === DELIVERY_STEPS.length - 1;

    setUpdatingStatus(true);
    try {
      if (isLastStep) {
        await driverApi.updateOrderStatus(activeOrder._id, 'delivered');
        await fetchEarnings();
        Alert.alert(
          'Delivery Complete! 🎉',
          `You've completed this delivery. Great job!`,
          [{ text: 'Back to Dashboard', onPress: () => { setActiveOrder(null); router.push('/(driver)/(tabs)/dashboard'); } }]
        );
      }
      setCurrentStep(nextStep);
    } catch (err: any) {
      Alert.alert('Update Failed', err.message ?? 'Could not update delivery status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCallCustomer = () => {
    // In production this would call the customer's masked number
    Alert.alert('Calling Customer', 'This would initiate a call to the customer via the platform.');
  };

  const handleNavigate = (address: string) => {
    const encoded = encodeURIComponent(address);
    const url = `https://maps.apple.com/?daddr=${encoded}`;
    Linking.openURL(url).catch(() =>
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${encoded}`)
    );
  };

  if (!activeOrder) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noOrderContainer}>
          <Text style={styles.noOrderIcon}>🚗</Text>
          <Text style={styles.noOrderTitle}>No Active Delivery</Text>
          <Text style={styles.noOrderText}>Accept an order to start a delivery</Text>
          <TouchableOpacity
            style={styles.findOrderBtn}
            onPress={() => router.push('/(driver)/(tabs)/available-orders')}
          >
            <Text style={styles.findOrderBtnText}>Find Orders</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isComplete = currentStep === DELIVERY_STEPS.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Active Delivery</Text>
        <View style={styles.orderIdBadge}>
          <Text style={styles.orderIdText}>#{activeOrder._id.slice(-6).toUpperCase()}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Map Placeholder */}
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapIcon}>🗺️</Text>
          <Text style={styles.mapTitle}>Live Navigation</Text>
          <Text style={styles.mapSubtext}>GPS tracking active</Text>
          <TouchableOpacity
            style={styles.navigateBtn}
            onPress={() => handleNavigate(
              currentStep < 3
                ? activeOrder.dispensary?.address ?? ''
                : activeOrder.deliveryAddress
            )}
          >
            <Text style={styles.navigateBtnText}>Open in Maps</Text>
          </TouchableOpacity>
        </View>

        {/* Progress Steps */}
        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>Delivery Progress</Text>
          {DELIVERY_STEPS.map((step, index) => {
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
                      <Text style={styles.stepCheck}>✓</Text>
                    ) : (
                      <Text style={styles.stepIcon}>{step.icon}</Text>
                    )}
                  </View>
                  {index < DELIVERY_STEPS.length - 1 && (
                    <View style={[styles.stepLine, isCompleted && styles.stepLineCompleted]} />
                  )}
                </View>
                <View style={styles.stepContent}>
                  <Text
                    style={[
                      styles.stepLabel,
                      isCompleted && styles.stepLabelDone,
                      isActive && styles.stepLabelActive,
                    ]}
                  >
                    {step.label}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Customer Info */}
        <View style={styles.customerCard}>
          <Text style={styles.customerCardTitle}>Customer Info</Text>
          <View style={styles.customerRow}>
            <View style={styles.customerAvatar}>
              <Text style={styles.customerAvatarText}>C</Text>
            </View>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>Customer</Text>
              <Text style={styles.customerAddress} numberOfLines={2}>
                📍 {activeOrder.deliveryAddress}
              </Text>
              {activeOrder.deliveryInstructions && (
                <Text style={styles.customerInstructions}>
                  💬 {activeOrder.deliveryInstructions}
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.callBtn} onPress={handleCallCustomer}>
              <Text style={styles.callIcon}>📞</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.itemsCard}>
          <Text style={styles.itemsTitle}>Order Items</Text>
          {activeOrder.items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <Text style={styles.itemName}>{item.quantity}x {item.name}</Text>
              <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
          <View style={styles.itemsDivider} />
          <View style={styles.itemRow}>
            <Text style={styles.itemTotal}>Order Total</Text>
            <Text style={styles.itemTotalValue}>${activeOrder.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Action Button */}
        {!isComplete && (
          <TouchableOpacity
            style={[styles.nextStepBtn, updatingStatus && styles.nextStepBtnDisabled]}
            onPress={handleNextStep}
            disabled={updatingStatus}
            activeOpacity={0.85}
          >
            {updatingStatus ? (
              <ActivityIndicator color={D.background} />
            ) : (
              <Text style={styles.nextStepBtnText}>
                ✓ {DELIVERY_STEPS[currentStep].action}
              </Text>
            )}
          </TouchableOpacity>
        )}

        {isComplete && (
          <View style={styles.completeCard}>
            <Text style={styles.completeIcon}>🎉</Text>
            <Text style={styles.completeText}>Delivery Complete!</Text>
          </View>
        )}
      </ScrollView>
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
    paddingVertical: 12,
  },
  title: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 28, color: D.text, letterSpacing: 1 },
  orderIdBadge: { backgroundColor: D.accentDim, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: D.accentBorder },
  orderIdText: { fontFamily: 'Barlow_700Bold', fontSize: 13, color: D.accent },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, gap: 14 },
  mapPlaceholder: {
    height: 180,
    backgroundColor: D.card,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: D.cardBorder,
    gap: 4,
  },
  mapIcon: { fontSize: 40 },
  mapTitle: { fontFamily: 'Barlow_700Bold', fontSize: 16, color: D.text },
  mapSubtext: { fontFamily: 'Barlow_400Regular', fontSize: 12, color: D.textSecondary },
  navigateBtn: {
    marginTop: 8,
    backgroundColor: D.accent,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  navigateBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 13, color: D.background },
  stepsCard: { backgroundColor: D.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: D.cardBorder },
  stepsTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 18, color: D.text, marginBottom: 14, letterSpacing: 0.5 },
  stepRow: { flexDirection: 'row', gap: 12 },
  stepLeft: { alignItems: 'center', width: 36 },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: D.backgroundSecondary,
    borderWidth: 1.5,
    borderColor: D.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleCompleted: { backgroundColor: D.accentDim, borderColor: D.accent },
  stepCircleActive: { backgroundColor: D.accent, borderColor: D.accent },
  stepCheck: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.accent },
  stepIcon: { fontSize: 16 },
  stepLine: { width: 2, flex: 1, backgroundColor: D.cardBorder, marginVertical: 3, minHeight: 20 },
  stepLineCompleted: { backgroundColor: D.accent },
  stepContent: { flex: 1, paddingTop: 7, paddingBottom: 14 },
  stepLabel: { fontFamily: 'Barlow_500Medium', fontSize: 14, color: D.textMuted },
  stepLabelDone: { color: D.accent },
  stepLabelActive: { color: D.text, fontFamily: 'Barlow_700Bold' },
  customerCard: { backgroundColor: D.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: D.cardBorder },
  customerCardTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 16, color: D.textSecondary, marginBottom: 12 },
  customerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  customerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: D.accentDim,
    borderWidth: 1.5,
    borderColor: D.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerAvatarText: { fontFamily: 'Barlow_700Bold', fontSize: 18, color: D.accent },
  customerInfo: { flex: 1, gap: 3 },
  customerName: { fontFamily: 'Barlow_600SemiBold', fontSize: 15, color: D.text },
  customerAddress: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.textSecondary, lineHeight: 19 },
  customerInstructions: { fontFamily: 'Barlow_400Regular', fontSize: 12, color: D.accent, marginTop: 2 },
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: D.successDim,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: D.success,
  },
  callIcon: { fontSize: 20 },
  itemsCard: { backgroundColor: D.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: D.cardBorder, gap: 8 },
  itemsTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 16, color: D.textSecondary },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between' },
  itemName: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.text, flex: 1 },
  itemPrice: { fontFamily: 'Barlow_500Medium', fontSize: 13, color: D.textSecondary },
  itemsDivider: { height: 1, backgroundColor: D.divider },
  itemTotal: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.text },
  itemTotalValue: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.accent },
  nextStepBtn: {
    backgroundColor: D.accent,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextStepBtnDisabled: { opacity: 0.6 },
  nextStepBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 16, color: D.background },
  completeCard: {
    backgroundColor: D.successDim,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: D.success,
  },
  completeIcon: { fontSize: 48 },
  completeText: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 24, color: D.success },
  noOrderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingHorizontal: 32 },
  noOrderIcon: { fontSize: 56 },
  noOrderTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 28, color: D.text },
  noOrderText: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary },
  findOrderBtn: { backgroundColor: D.accent, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24, marginTop: 8 },
  findOrderBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.background },
});
