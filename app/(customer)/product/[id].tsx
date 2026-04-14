import { useEffect, useState } from 'react';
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
import { dispensaryApi, Product } from '../../../services/api';
import { useCartStore } from '../../../store/cartStore';
import { CustomerColors } from '../../../constants/colors';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { addItem, items, dispensaryId } = useCartStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const cartItem = items.find((i) => i.product._id === id);

  // Products aren't fetched by ID directly — look up via router state or load from dispensary
  // For standalone product pages, we'll try to find it from the dispensary's product list
  useEffect(() => {
    // In a real implementation, a GET /products/:id endpoint would exist.
    // We'll attempt a best-effort load. The product is often passed via navigation state.
    // For now, we show a placeholder until the endpoint is available.
    setLoading(false);
    setError('Product endpoint not yet available. Please add items from the dispensary screen.');
  }, [id]);

  const handleAddToCart = () => {
    if (!product || !dispensaryId) return;
    for (let i = 0; i < quantity; i++) {
      addItem(product, dispensaryId, '');
    }
    setAdded(true);
    setTimeout(() => {
      router.push('/(customer)/(tabs)/cart');
    }, 800);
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

  // If no product loaded, show a helpful message directing to dispensary
  if (!product) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.noProductContainer}>
          <Text style={styles.noProductIcon}>🌿</Text>
          <Text style={styles.noProductTitle}>Product Details</Text>
          <Text style={styles.noProductText}>
            Browse and add products directly from the dispensary screen. Tap the + button on any
            product card to add it to your cart.
          </Text>
          <TouchableOpacity style={styles.goBackBtn} onPress={() => router.back()}>
            <Text style={styles.goBackBtnText}>← Back to Dispensary</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imageIcon}>
            {product.category === 'flower' ? '🌿' :
             product.category === 'edibles' ? '🍬' :
             product.category === 'vapes' ? '💨' : '🛍️'}
          </Text>
        </View>
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.productName}>{product.name}</Text>
            {product.strain && (
              <View style={[
                styles.strainBadge,
                product.strain === 'indica' ? styles.indicaBadge :
                product.strain === 'sativa' ? styles.sativaBadge : styles.hybridBadge
              ]}>
                <Text style={styles.strainText}>{product.strain}</Text>
              </View>
            )}
          </View>
          <Text style={styles.price}>${product.price.toFixed(2)} / {product.unit}</Text>

          {(product.thc != null || product.cbd != null) && (
            <View style={styles.cannabinoidRow}>
              {product.thc != null && (
                <View style={styles.cannabinoidCard}>
                  <Text style={styles.cannabinoidValue}>{product.thc}%</Text>
                  <Text style={styles.cannabinoidLabel}>THC</Text>
                </View>
              )}
              {product.cbd != null && (
                <View style={styles.cannabinoidCard}>
                  <Text style={styles.cannabinoidValue}>{product.cbd}%</Text>
                  <Text style={styles.cannabinoidLabel}>CBD</Text>
                </View>
              )}
            </View>
          )}

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          <View style={styles.quantityRow}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.quantitySelector}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.addToCartBtn, (!product.inStock || added) && styles.addToCartBtnDisabled]}
            onPress={handleAddToCart}
            disabled={!product.inStock || added}
          >
            <Text style={styles.addToCartBtnText}>
              {added ? '✓ Added to Cart' :
               !product.inStock ? 'Out of Stock' :
               `Add to Cart · $${(product.price * quantity).toFixed(2)}`}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const C = CustomerColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  backBtn: { padding: 4, alignSelf: 'flex-start' },
  backBtnText: { fontFamily: 'DMSans_500Medium', fontSize: 16, color: C.textSecondary },
  imagePlaceholder: {
    height: 260,
    backgroundColor: C.accentDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageIcon: { fontSize: 80 },
  content: { padding: 24, gap: 16 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  productName: { fontFamily: 'DMSans_700Bold', fontSize: 24, color: C.text, flex: 1 },
  strainBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginTop: 4 },
  indicaBadge: { backgroundColor: 'rgba(147,112,219,0.3)' },
  sativaBadge: { backgroundColor: 'rgba(255,165,0,0.3)' },
  hybridBadge: { backgroundColor: C.accentDim },
  strainText: { fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: C.text, textTransform: 'capitalize' },
  price: { fontFamily: 'BebasNeue_400Regular', fontSize: 32, color: C.accent, letterSpacing: 1 },
  cannabinoidRow: { flexDirection: 'row', gap: 12 },
  cannabinoidCard: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  cannabinoidValue: { fontFamily: 'BebasNeue_400Regular', fontSize: 28, color: C.accent },
  cannabinoidLabel: { fontFamily: 'DMSans_500Medium', fontSize: 12, color: C.textSecondary, marginTop: 2 },
  sectionTitle: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.text },
  description: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary, lineHeight: 22 },
  quantityRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  quantitySelector: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 20, color: C.text, lineHeight: 22 },
  qtyValue: { fontFamily: 'DMSans_700Bold', fontSize: 18, color: C.text, minWidth: 24, textAlign: 'center' },
  addToCartBtn: {
    backgroundColor: C.accent,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  addToCartBtnDisabled: { opacity: 0.5 },
  addToCartBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.background },
  // No product state
  noProductContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, gap: 16 },
  noProductIcon: { fontSize: 56 },
  noProductTitle: { fontFamily: 'BebasNeue_400Regular', fontSize: 32, color: C.text, letterSpacing: 2 },
  noProductText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary, textAlign: 'center', lineHeight: 22 },
  goBackBtn: { backgroundColor: C.card, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 24, borderWidth: 1, borderColor: C.cardBorder },
  goBackBtnText: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: C.accent },
});
