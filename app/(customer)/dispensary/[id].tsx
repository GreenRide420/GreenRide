import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { dispensaryApi, Dispensary, Product } from '../../../services/api';
import { useCartStore } from '../../../store/cartStore';
import { CustomerColors } from '../../../constants/colors';

const CATEGORIES = ['all', 'flower', 'edibles', 'concentrates', 'vapes', 'tinctures', 'topicals', 'accessories'] as const;
type Category = typeof CATEGORIES[number];

export default function DispensaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const cartCount = useCartStore((s) => s.itemCount());

  const [dispensary, setDispensary] = useState<Dispensary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [added, setAdded] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setError('');
      const [disp, prods] = await Promise.all([
        dispensaryApi.get(id),
        dispensaryApi.products(id),
      ]);
      setDispensary(disp);
      setProducts(prods);
    } catch (err: any) {
      setError(err.message ?? 'Failed to load dispensary.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const filtered = activeCategory === 'all'
    ? products
    : products.filter((p) => p.category === activeCategory);

  const handleAddToCart = (product: Product) => {
    if (!dispensary) return;
    addItem(product, dispensary._id, dispensary.name);
    setAdded((prev) => ({ ...prev, [product._id]: true }));
    setTimeout(() => setAdded((prev) => ({ ...prev, [product._id]: false })), 1500);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={C.accent} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !dispensary) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error || 'Dispensary not found.'}</Text>
          <TouchableOpacity onPress={load} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text style={styles.dispensaryName} numberOfLines={1}>{dispensary.name}</Text>
          <Text style={styles.dispensaryAddress} numberOfLines={1}>
            {dispensary.address}, {dispensary.city}
          </Text>
        </View>
        {cartCount > 0 && (
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={() => router.push('/(customer)/(tabs)/cart')}
          >
            <Text style={styles.cartIcon}>🛒</Text>
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Info strip */}
      <View style={styles.infoStrip}>
        <Text style={styles.infoItem}>⭐ {dispensary.rating?.toFixed(1) ?? '—'}</Text>
        <Text style={styles.infoDot}>·</Text>
        <Text style={[styles.infoItem, dispensary.isOpen ? styles.openText : styles.closedText]}>
          {dispensary.isOpen ? '● Open' : '● Closed'}
        </Text>
        <Text style={styles.infoDot}>·</Text>
        <Text style={styles.infoItem}>{dispensary.hours?.open} – {dispensary.hours?.close}</Text>
      </View>

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContainer}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryTab, activeCategory === cat && styles.categoryTabActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.categoryText, activeCategory === cat && styles.categoryTextActive]}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Products */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={styles.productList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🌿</Text>
            <Text style={styles.emptyText}>No products in this category</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productCard}
            onPress={() => router.push(`/(customer)/product/${item._id}`)}
            activeOpacity={0.85}
          >
            <View style={styles.productImagePlaceholder}>
              <Text style={styles.productImageIcon}>
                {item.category === 'flower' ? '🌿' :
                 item.category === 'edibles' ? '🍬' :
                 item.category === 'vapes' ? '💨' :
                 item.category === 'concentrates' ? '🧪' : '🛍️'}
              </Text>
            </View>
            {item.strain && (
              <View style={[
                styles.strainBadge,
                item.strain === 'indica' ? styles.indicaBadge :
                item.strain === 'sativa' ? styles.sativaBadge : styles.hybridBadge
              ]}>
                <Text style={styles.strainText}>{item.strain}</Text>
              </View>
            )}
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
              {(item.thc != null || item.cbd != null) && (
                <View style={styles.cannabinoids}>
                  {item.thc != null && <Text style={styles.thcText}>THC {item.thc}%</Text>}
                  {item.cbd != null && <Text style={styles.cbdText}>CBD {item.cbd}%</Text>}
                </View>
              )}
              <View style={styles.productFooter}>
                <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
                <TouchableOpacity
                  style={[styles.addBtn, added[item._id] && styles.addBtnAdded]}
                  onPress={() => handleAddToCart(item)}
                  disabled={!item.inStock}
                >
                  <Text style={[styles.addBtnText, added[item._id] && styles.addBtnTextAdded]}>
                    {added[item._id] ? '✓' : '+'}
                  </Text>
                </TouchableOpacity>
              </View>
              {!item.inStock && <Text style={styles.outOfStock}>Out of stock</Text>}
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const C = CustomerColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backBtn: { padding: 4 },
  backBtnText: { fontFamily: 'DMSans_600SemiBold', fontSize: 22, color: C.text },
  headerTitle: { flex: 1 },
  dispensaryName: { fontFamily: 'DMSans_700Bold', fontSize: 17, color: C.text },
  dispensaryAddress: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: C.textSecondary },
  cartBtn: { position: 'relative', padding: 4 },
  cartIcon: { fontSize: 24 },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: C.accent,
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: { fontFamily: 'DMSans_700Bold', fontSize: 10, color: C.background },
  infoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  infoItem: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary },
  infoDot: { color: C.textMuted },
  openText: { color: C.accent },
  closedText: { color: C.danger },
  categoryScroll: { maxHeight: 44 },
  categoryContainer: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  categoryTabActive: { backgroundColor: C.accentDim, borderColor: C.accent },
  categoryText: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.textSecondary },
  categoryTextActive: { color: C.accent },
  productList: { padding: 12, paddingBottom: 24 },
  productCard: {
    flex: 1,
    margin: 6,
    backgroundColor: C.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    overflow: 'hidden',
  },
  productImagePlaceholder: {
    height: 100,
    backgroundColor: C.accentDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImageIcon: { fontSize: 36 },
  strainBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  indicaBadge: { backgroundColor: 'rgba(147, 112, 219, 0.8)' },
  sativaBadge: { backgroundColor: 'rgba(255, 165, 0, 0.8)' },
  hybridBadge: { backgroundColor: 'rgba(61, 255, 122, 0.8)' },
  strainText: { fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: '#fff', textTransform: 'capitalize' },
  productInfo: { padding: 10 },
  productName: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: C.text, marginBottom: 4 },
  cannabinoids: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  thcText: { fontFamily: 'DMSans_500Medium', fontSize: 11, color: C.accent },
  cbdText: { fontFamily: 'DMSans_500Medium', fontSize: 11, color: C.textSecondary },
  productFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productPrice: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.text },
  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnAdded: { backgroundColor: C.success },
  addBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 18, color: C.background, lineHeight: 20 },
  addBtnTextAdded: { fontSize: 14 },
  outOfStock: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: C.danger, marginTop: 4 },
  errorBox: { margin: 20, backgroundColor: C.dangerDim, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: C.danger, alignItems: 'center', gap: 12 },
  errorText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.danger, textAlign: 'center' },
  retryBtn: { backgroundColor: C.danger, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 20 },
  retryText: { fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: '#fff' },
  emptyState: { alignItems: 'center', paddingTop: 40, gap: 8 },
  emptyIcon: { fontSize: 40 },
  emptyText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary },
});
