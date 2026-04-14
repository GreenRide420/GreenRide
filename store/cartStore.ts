import { create } from 'zustand';
import { Product, CartItem } from '../services/api';

interface CartState {
  items: CartItem[];
  dispensaryId: string | null;
  dispensaryName: string | null;

  addItem: (product: Product, dispensaryId: string, dispensaryName: string) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  dispensaryId: null,
  dispensaryName: null,

  addItem: (product, dispensaryId, dispensaryName) => {
    const { items, dispensaryId: currentDispensaryId } = get();

    // If adding from a different dispensary, clear first
    if (currentDispensaryId && currentDispensaryId !== dispensaryId) {
      set({
        items: [{ product, quantity: 1 }],
        dispensaryId,
        dispensaryName,
      });
      return;
    }

    const existing = items.find((i) => i.product._id === product._id);
    if (existing) {
      set({
        items: items.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      });
    } else {
      set({
        items: [...items, { product, quantity: 1 }],
        dispensaryId,
        dispensaryName,
      });
    }
  },

  removeItem: (productId) => {
    const items = get().items.filter((i) => i.product._id !== productId);
    if (items.length === 0) {
      set({ items: [], dispensaryId: null, dispensaryName: null });
    } else {
      set({ items });
    }
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set({
      items: get().items.map((i) =>
        i.product._id === productId ? { ...i, quantity } : i
      ),
    });
  },

  clearCart: () => set({ items: [], dispensaryId: null, dispensaryName: null }),

  subtotal: () =>
    get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),

  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));
