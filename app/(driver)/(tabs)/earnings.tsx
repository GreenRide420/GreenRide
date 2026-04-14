import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { driverApi, DriverEarnings } from '../../../services/api';
import { DriverColors } from '../../../constants/colors';

type Tab = 'today' | 'week' | 'alltime';

export default function DriverEarningsScreen() {
  const [earnings, setEarnings] = useState<DriverEarnings | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('today');
  const [error, setError] = useState('');

  const fetchEarnings = async () => {
    try {
      setError('');
      const data = await driverApi.earnings();
      setEarnings(data);
    } catch (err: any) {
      setError(err.message ?? 'Failed to load earnings.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchEarnings(); }, []);

  const getTabData = () => {
    if (!earnings) return { amount: 0, orders: 0 };
    if (activeTab === 'today') return { amount: earnings.today, orders: earnings.todayOrders };
    if (activeTab === 'week') return { amount: earnings.week, orders: earnings.weekOrders };
    return { amount: earnings.allTime, orders: earnings.allTimeOrders };
  };

  const { amount, orders } = getTabData();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Earnings</Text>
      </View>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={D.accent} />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => { setLoading(true); fetchEarnings(); }}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchEarnings(); }}
              tintColor={D.accent}
            />
          }
        >
          {/* Tab Selector */}
          <View style={styles.tabRow}>
            {([
              { key: 'today', label: 'Today' },
              { key: 'week', label: 'This Week' },
              { key: 'alltime', label: 'All Time' },
            ] as const).map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Main Earnings Card */}
          <View style={styles.mainCard}>
            <Text style={styles.mainLabel}>
              {activeTab === 'today' ? "Today's Earnings" :
               activeTab === 'week' ? "This Week" : "All-Time Earnings"}
            </Text>
            <Text style={styles.mainAmount}>${amount.toFixed(2)}</Text>
            <View style={styles.mainMeta}>
              <Text style={styles.mainMetaText}>
                {orders} deliver{orders === 1 ? 'y' : 'ies'} completed
              </Text>
              {orders > 0 && (
                <Text style={styles.mainMetaText}>
                  ~${(amount / orders).toFixed(2)} per delivery
                </Text>
              )}
            </View>
          </View>

          {/* Breakdown Cards */}
          <Text style={styles.sectionTitle}>Full Breakdown</Text>
          <View style={styles.breakdownGrid}>
            <View style={styles.breakdownCard}>
              <Text style={styles.breakdownIcon}>📅</Text>
              <Text style={styles.breakdownValue}>${earnings?.today.toFixed(2) ?? '0.00'}</Text>
              <Text style={styles.breakdownLabel}>Today</Text>
              <Text style={styles.breakdownOrders}>{earnings?.todayOrders ?? 0} orders</Text>
            </View>
            <View style={styles.breakdownCard}>
              <Text style={styles.breakdownIcon}>📆</Text>
              <Text style={styles.breakdownValue}>${earnings?.week.toFixed(2) ?? '0.00'}</Text>
              <Text style={styles.breakdownLabel}>This Week</Text>
              <Text style={styles.breakdownOrders}>{earnings?.weekOrders ?? 0} orders</Text>
            </View>
            <View style={[styles.breakdownCard, styles.breakdownCardFull]}>
              <Text style={styles.breakdownIcon}>🏆</Text>
              <Text style={[styles.breakdownValue, styles.breakdownValueAccent]}>
                ${earnings?.allTime.toFixed(2) ?? '0.00'}
              </Text>
              <Text style={styles.breakdownLabel}>All Time</Text>
              <Text style={styles.breakdownOrders}>{earnings?.allTimeOrders ?? 0} orders</Text>
            </View>
          </View>

          {/* Tips Card */}
          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>💡 Boost Your Earnings</Text>
            <View style={styles.tipsList}>
              {[
                { icon: '🕐', tip: 'Peak hours: 4–8 PM weekdays, 12–9 PM weekends' },
                { icon: '📱', tip: 'Stay online consistently to receive more order requests' },
                { icon: '⭐', tip: 'High ratings unlock premium delivery bonuses' },
                { icon: '🗺️', tip: 'Position near dispensary clusters for faster pickups' },
              ].map((item, idx) => (
                <View key={idx} style={styles.tipRow}>
                  <Text style={styles.tipRowIcon}>{item.icon}</Text>
                  <Text style={styles.tipRowText}>{item.tip}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const D = DriverColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: D.background },
  header: { paddingHorizontal: 20, paddingVertical: 14 },
  title: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 30, color: D.text, letterSpacing: 1 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: D.card,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: { backgroundColor: D.accent },
  tabText: { fontFamily: 'Barlow_600SemiBold', fontSize: 13, color: D.textSecondary },
  tabTextActive: { color: D.background },
  mainCard: {
    backgroundColor: D.card,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: D.cardBorder,
    gap: 8,
  },
  mainLabel: { fontFamily: 'Barlow_600SemiBold', fontSize: 14, color: D.textSecondary, letterSpacing: 0.5 },
  mainAmount: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 56, color: D.accent, letterSpacing: 2 },
  mainMeta: { alignItems: 'center', gap: 4 },
  mainMetaText: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.textSecondary },
  sectionTitle: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 20, color: D.text, letterSpacing: 1 },
  breakdownGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  breakdownCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: D.card,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: D.cardBorder,
    gap: 4,
  },
  breakdownCardFull: { width: '100%', flex: undefined, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  breakdownIcon: { fontSize: 24 },
  breakdownValue: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 24, color: D.text },
  breakdownValueAccent: { color: D.accent },
  breakdownLabel: { fontFamily: 'Barlow_600SemiBold', fontSize: 13, color: D.textSecondary },
  breakdownOrders: { fontFamily: 'Barlow_400Regular', fontSize: 11, color: D.textMuted },
  tipsCard: {
    backgroundColor: D.accentDim,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: D.accentBorder,
    gap: 12,
  },
  tipsTitle: { fontFamily: 'Barlow_700Bold', fontSize: 15, color: D.accent },
  tipsList: { gap: 10 },
  tipRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  tipRowIcon: { fontSize: 16 },
  tipRowText: { fontFamily: 'Barlow_400Regular', fontSize: 13, color: D.textSecondary, flex: 1, lineHeight: 20 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  errorIcon: { fontSize: 40 },
  errorText: { fontFamily: 'Barlow_400Regular', fontSize: 14, color: D.textSecondary },
  retryBtn: { backgroundColor: D.accent, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 20 },
  retryBtnText: { fontFamily: 'Barlow_700Bold', fontSize: 14, color: D.background },
});
