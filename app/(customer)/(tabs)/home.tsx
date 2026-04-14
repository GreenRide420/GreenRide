import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { dispensaryApi, Dispensary } from '../../../services/api';
import { useAuthStore } from '../../../store/authStore';
import { CustomerColors } from '../../../constants/colors';

export default function CustomerHome() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [dispensaries, setDispensaries] = useState<Dispensary[]>([]);
  const [filtered, setFiltered] = useState<Dispensary[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const data = await dispensaryApi.list();
      setDispensaries(data);
      setFiltered(data);
    } catch (err: any) {
      setError(err.message ?? 'Failed to load dispensaries.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(dispensaries);
    } else {
      const q = search.toLowerCase();
      setFiltered(
        dispensaries.filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.city.toLowerCase().includes(q) ||
            d.address.toLowerCase().includes(q)
        )
      );
    }
  }, [search, dispensaries]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const renderDispensary = ({ item }: { item: Dispensary }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/(customer)/dispensary/${item._id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.cardImagePlaceholder}>
        <Text style={styles.cardImageIcon}>🏪</Text>
      </View>
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <View style={[styles.statusBadge, item.isOpen ? styles.openBadge : styles.closedBadge]}>
            <Text style={[styles.statusText, item.isOpen ? styles.openText : styles.closedText]}>
              {item.isOpen ? 'Open' : 'Closed'}
            </Text>
          </View>
        </View>
        <Text style={styles.cardAddress} numberOfLines={1}>
          {item.address}, {item.city}
        </Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardRating}>⭐ {item.rating?.toFixed(1) ?? '—'}</Text>
          <Text style={styles.cardDot}>·</Text>
          <Text style={styles.cardHours}>
            {item.hours?.open ?? '—'} – {item.hours?.close ?? '—'}
          </Text>
          {item.distance != null && (
            <>
              <Text style={styles.cardDot}>·</Text>
              <Text style={styles.cardDistance}>{item.distance.toFixed(1)} mi</Text>
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hey, {user?.name?.split(' ')[0] ?? 'there'} 👋
          </Text>
          <Text style={styles.subGreeting}>What are you looking for today?</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(customer)/(tabs)/profile')}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase() ?? 'G'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search dispensaries..."
          placeholderTextColor={C.textMuted}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.clearSearch}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={load} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={C.accent} />
          <Text style={styles.loadingText}>Finding dispensaries near you...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          renderItem={renderDispensary}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={C.accent}
            />
          }
          ListHeaderComponent={
            <Text style={styles.sectionHeader}>
              {filtered.length} dispensar{filtered.length === 1 ? 'y' : 'ies'} available
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🌿</Text>
              <Text style={styles.emptyTitle}>No dispensaries found</Text>
              <Text style={styles.emptyText}>Try a different search term</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const C = CustomerColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  greeting: { fontFamily: 'BebasNeue_400Regular', fontSize: 28, color: C.text, letterSpacing: 1 },
  subGreeting: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary, marginTop: 2 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.accentDim,
    borderWidth: 1.5,
    borderColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.accent },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.inputBackground,
    borderRadius: 14,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: C.inputBorder,
    height: 48,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: {
    flex: 1,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: C.text,
  },
  clearSearch: { fontSize: 14, color: C.textMuted, padding: 4 },
  sectionHeader: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: C.textSecondary,
    marginBottom: 12,
    marginHorizontal: 20,
  },
  list: { paddingBottom: 20 },
  card: {
    backgroundColor: C.card,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    overflow: 'hidden',
  },
  cardImagePlaceholder: {
    height: 130,
    backgroundColor: C.accentDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardImageIcon: { fontSize: 48 },
  cardContent: { padding: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardName: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.text, flex: 1, marginRight: 8 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  openBadge: { backgroundColor: C.accentDim },
  closedBadge: { backgroundColor: C.dangerDim },
  statusText: { fontFamily: 'DMSans_600SemiBold', fontSize: 11 },
  openText: { color: C.accent },
  closedText: { color: C.danger },
  cardAddress: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary, marginBottom: 6 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardRating: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.text },
  cardDot: { color: C.textMuted, fontSize: 13 },
  cardHours: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary },
  cardDistance: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary },
  errorBox: { margin: 20, backgroundColor: C.dangerDim, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: C.danger, alignItems: 'center', gap: 12 },
  errorText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.danger, textAlign: 'center' },
  retryBtn: { backgroundColor: C.danger, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 20 },
  retryText: { fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: '#fff' },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontFamily: 'DMSans_600SemiBold', fontSize: 18, color: C.text },
  emptyText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary },
});
