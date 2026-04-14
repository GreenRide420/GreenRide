import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../store/authStore';
import { useDriverStore } from '../../../store/driverStore';
import { DriverColors } from '../../../constants/colors';
import { Driver } from '../../../services/api';

export default function DriverDashboard() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user) as Driver | null;
  const { isOnline, isTogglingStatus, earnings, setOnlineStatus, fetchEarnings } = useDriverStore();

  useEffect(() => {
    if (!user) {
      router.replace('/(driver)/login');
      return;
    }
    fetchEarnings();
  }, [user]);

  const handleToggle = async () => {
    try {
      await setOnlineStatus(!isOnline);
    } catch (err: any) {
      // Status update failed — UI will remain unchanged
    }
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hey, {user.name.split(' ')[0]}</Text>
            <Text style={styles.subGreeting}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(driver)/(tabs)/profile')}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Online Toggle */}
        <View style={[styles.toggleCard, isOnline && styles.toggleCardOnline]}>
          <View style={styles.toggleLeft}>
            <View style={[styles.statusDot, isOnline && styles.statusDotOnline]} />
            <View>
              <Text style={styles.toggleTitle}>
                {isOnline ? 'You are Online' : 'You are Offline'}
              </Text>
              <Text style={styles.toggleSubtitle}>
                {isOnline
                  ? 'Accepting delivery requests'
                  : 'Go online to start receiving orders'}
              </Text>
            </View>
          </View>
          {isTogglingStatus ? (
            <ActivityIndicator color={D.accent} />
          ) : (
            <Switch
              value={isOnline}
              onValueChange={handleToggle}
              trackColor={{ false: D.inputBorder, true: D.accentDim }}
              thumbColor={isOnline ? D.accent : D.textMuted}
              ios_backgroundColor={D.inputBorder}
            />
          )}
        </View>

        {/* Earnings Cards */}
        <Text style={styles.sectionTitle}>Today's Summary</Text>
        <View style={styles.earningsRow}>
          <View style={styles.earningsCard}>
            <Text style={styles.earningsValue}>
              ${earnings?.today.toFixed(2) ?? '0.00'}
            </Text>
            <Text style={styles.earningsLabel}>Today</Text>
          </View>
          <View style={styles.earningsCard}>
            <Text style={styles.earningsValue}>
              {earnings?.todayOrders ?? 0}
            </Text>
            <Text style={styles.earningsLabel}>Deliveries</Text>
          </View>
          <View style={styles.earningsCard}>
            <Text style={styles.earningsValue}>
              ${earnings?.week.toFixed(2) ?? '0.00'}
            </Text>
            <Text style={styles.earningsLabel}>This Week</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(driver)/(tabs)/available-orders')}
            activeOpacity={0.85}
          >
            <Text style={styles.actionIcon}>📦</Text>
            <Text style={styles.actionLabel}>Available{'\n'}Orders</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(driver)/(tabs)/active-delivery')}
            activeOpacity={0.85}
          >
            <Text style={styles.actionIcon}>🚗</Text>
            <Text style={styles.actionLabel}>Active{'\n'}Delivery</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(driver)/(tabs)/earnings')}
            activeOpacity={0.85}
          >
            <Text style={styles.actionIcon}>💰</Text>
            <Text style={styles.actionLabel}>My{'\n'}Earnings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(driver)/(tabs)/profile')}
            activeOpacity={0.85}
          >
            <Text style={styles.actionIcon}>⚙️</Text>
            <Text style={styles.actionLabel}>Profile{'\n'}Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Tips */}
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>💡</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Tip to Earn More</Text>
            <Text style={styles.tipText}>
              Stay online during peak hours (4–8 PM) for higher order volume and surge bonuses.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const D = DriverColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: D.background },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 30, color: D.text, letterSpacing: 1 },
  subGreeting: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.textSecondary, marginTop: 2 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: D.accentDim,
    borderWidth: 1.5,
    borderColor: D.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontFamily: 'Barlow_700Bold', fontSize: 18, color: D.accent },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: D.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1.5,
    borderColor: D.cardBorder,
  },
  toggleCardOnline: { borderColor: D.accent, backgroundColor: D.accentDim },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: D.textMuted,
  },
  statusDotOnline: { backgroundColor: D.success },
  toggleTitle: { fontFamily: 'Barlow_700Bold', fontSize: 17, color: D.text },
  toggleSubtitle: { fontFamily: 'Barlow_400Regular', fontSize: 12, color: D.textSecondary, marginTop: 2 },
  sectionTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 20, color: D.text, letterSpacing: 1, marginBottom: 12 },
  earningsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  earningsCard: {
    flex: 1,
    backgroundColor: D.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  earningsValue: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 24, color: D.accent },
  earningsLabel: { fontFamily: 'Barlow_400Regular', fontSize: 11, color: D.textSecondary, marginTop: 2 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  actionCard: {
    width: '47%',
    backgroundColor: D.card,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  actionIcon: { fontSize: 28 },
  actionLabel: { fontFamily: 'Barlow_600SemiBold', fontSize: 13, color: D.text, textAlign: 'center' },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: D.accentDim,
    borderRadius: 14,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: D.accentBorder,
  },
  tipIcon: { fontSize: 24 },
  tipContent: { flex: 1, gap: 4 },
  tipTitle: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.accent },
  tipText: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.textSecondary, lineHeight: 20 },
});
