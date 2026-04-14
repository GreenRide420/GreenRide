import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { orderApi, CartItem } from '../../../services/api';
import { useCartStore } from '../../../store/cartStore';
import { useAuthStore } from '../../../store/authStore';
import { CustomerColors } from '../../../constants/colors';

const DELIVERY_FEE = 5.99;
const TAX_RATE = 0.0875;

export default function CartScreen() {
  const router = useRouter();
  const { items, dispensaryId, dispensaryName, removeItem, updateQuantity, clearCart, subtotal } =
    useCartStore();
  const token = useAuthStore((s) => s.token);

  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!token) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🔒</Text>
          <Text style={styles.emptyTitle}>Sign in required</Text>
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

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>Add items from a dispensary to get started</Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={() => router.push('/(customer)/(tabs)/home')}
          >
            <Text style={styles.shopBtnText}>Browse Dispensaries</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const sub = subtotal();
  const tax = sub * TAX_RATE;
  const total = sub + DELIVERY_FEE + tax;

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      setError('Please enter a delivery address.');
      return;
    }
    if (!dispensaryId) {
      setError('Cart error: no dispensary selected. Please clear your cart and try again.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const order = await orderApi.create({
        dispensaryId,
        items: items.map((i) => ({ productId: i.product._id, quantity: i.quantity })),
        deliveryAddress: address.trim(),
        deliveryInstructions: instructions.trim() || undefined,
      });
      clearCart();
      router.replace(`/(customer)/tracking/${order._id}`);
    } catch (err: any) {
      setError(err.message ?? 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItem}>
      <View style={styles.cartItemIcon}>
        <Text style={styles.cartItemEmoji}>
          {item.product.category === 'flower' ? '🌿' :
           item.product.category === 'edibles' ? '🍬' :
           item.product.category === 'vapes' ? '💨' : '🛍️'}
        </Text>
      </View>
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemName} numberOfLines={2}>{item.product.name}</Text>
        <Text style={styles.cartItemPrice}>${item.product.price.toFixed(2)}</Text>
      </View>
      <View style={styles.cartItemControls}>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => updateQuantity(item.product._id, item.quantity - 1)}
        >
          <Text style={styles.qtyBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.qtyValue}>{item.quantity}</Text>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => updateQuantity(item.product._id, item.quantity + 1)}
        >
          <Text style={styles.qtyBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Your Cart</Text>
            <TouchableOpacity
              onPress={() =>
                Alert.alert('Clear Cart', 'Remove all items?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Clear', style: 'destructive', onPress: clearCart },
                ])
              }
            >
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>
          </View>

          {dispensaryName && (
            <View style={styles.dispensaryBanner}>
              <Text style={styles.dispensaryLabel}>🏪 {dispensaryName}</Text>
            </View>
          )}

          <FlatList
            data={items}
            keyExtractor={(i) => i.product._id}
            renderItem={renderItem}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <TextInput
              style={[styles.input, error && !address ? styles.inputError : null]}
              value={address}
              onChangeText={setAddress}
              placeholder="123 Main St, City, State 12345"
              placeholderTextColor={C.textMuted}
              multiline
              numberOfLines={2}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Instructions (optional)</Text>
            <TextInput
              style={styles.input}
              value={instructions}
              onChangeText={setInstructions}
              placeholder="Gate code, buzzer, leave at door..."
              placeholderTextColor={C.textMuted}
              multiline
              numberOfLines={2}
            />
          </View>

          <View style={styles.orderSummary}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${sub.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>${DELIVERY_FEE.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (8.75%)</Text>
              <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.placeOrderBtn, loading && styles.placeOrderBtnDisabled]}
            onPress={handlePlaceOrder}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={C.background} />
            ) : (
              <Text style={styles.placeOrderBtnText}>Place Order · ${total.toFixed(2)}</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const C = CustomerColors;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontFamily: 'BebasNeue_400Regular', fontSize: 32, color: C.text, letterSpacing: 1 },
  clearText: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: C.danger },
  dispensaryBanner: {
    backgroundColor: C.accentDim,
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.accentBorder,
  },
  dispensaryLabel: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: C.accent },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  cartItemIcon: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: C.accentDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartItemEmoji: { fontSize: 24 },
  cartItemInfo: { flex: 1 },
  cartItemName: { fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: C.text, marginBottom: 2 },
  cartItemPrice: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.accent },
  cartItemControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.text, lineHeight: 18 },
  qtyValue: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.text, minWidth: 20, textAlign: 'center' },
  separator: { height: 1, backgroundColor: C.divider },
  section: { marginTop: 20, gap: 8 },
  sectionTitle: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.text },
  input: {
    backgroundColor: C.inputBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: C.text,
    minHeight: 52,
    textAlignVertical: 'top',
  },
  inputError: { borderColor: C.danger },
  orderSummary: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 16,
    marginTop: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  summaryTitle: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.text, marginBottom: 4 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary },
  summaryValue: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: C.text },
  totalRow: { borderTopWidth: 1, borderTopColor: C.divider, paddingTop: 10, marginTop: 2 },
  totalLabel: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.text },
  totalValue: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.accent },
  errorBox: { marginTop: 12, backgroundColor: C.dangerDim, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: C.danger },
  errorText: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.danger },
  placeOrderBtn: {
    backgroundColor: C.accent,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 20,
  },
  placeOrderBtnDisabled: { opacity: 0.6 },
  placeOrderBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 16, color: C.background },
  // Empty states
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 64 },
  emptyTitle: { fontFamily: 'BebasNeue_400Regular', fontSize: 32, color: C.text, letterSpacing: 1 },
  emptySubtitle: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary, textAlign: 'center' },
  shopBtn: { backgroundColor: C.accent, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28, marginTop: 8 },
  shopBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.background },
  signInBtn: { backgroundColor: C.accent, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28 },
  signInBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 15, color: C.background },
});
