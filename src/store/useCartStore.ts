import { create } from 'zustand';
import type { CartItem } from '../types/product';
import {
  clearGuestCart,
  getGuestCart,
  getUserCart,
  mergeGuestCartIntoUser,
  removeUserCartItem,
  saveGuestCart,
  saveUserCartItem,
  updateGuestCartItem,
} from '../lib/cart';

type CartMode = 'guest' | 'user';

interface CartState {
  items: CartItem[];
  mode: CartMode;
  userId: string | null;
  initialized: boolean;
  addItem: (item: CartItem) => Promise<void>;
  removeItem: (productoId: string) => Promise<void>;
  updateQuantity: (productoId: string, cantidad: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotal: () => number;
  hydrateGuestCart: () => void;
  syncForUser: (uid: string, mergeGuest?: boolean) => Promise<void>;
  resetForLogout: () => void;
}

export const useCartStore = create<CartState>()((set, get) => ({
  items: [],
  mode: 'guest',
  userId: null,
  initialized: false,
  addItem: async (item) => {
    const { mode, userId, items } = get();
    const existing = items.find((entry) => entry.productoId === item.productoId);
    const nextItem = existing
      ? { ...existing, cantidad: existing.cantidad + item.cantidad }
      : { ...item, addedAt: item.addedAt || new Date().toISOString() };

    const next = existing
      ? items.map((entry) => entry.productoId === item.productoId ? nextItem : entry)
      : [...items, nextItem];

    set({ items: next });

    if (mode === 'user' && userId) {
      await saveUserCartItem(userId, nextItem);
      return;
    }

    saveGuestCart(next);
  },
  removeItem: async (productoId) => {
    const { mode, userId, items } = get();
    const next = items.filter((entry) => entry.productoId !== productoId);
    set({ items: next });

    if (mode === 'user' && userId) {
      await removeUserCartItem(userId, productoId);
      return;
    }

    saveGuestCart(next);
  },
  updateQuantity: async (productoId, cantidad) => {
    if (cantidad <= 0) {
      await get().removeItem(productoId);
      return;
    }

    const { mode, userId, items } = get();
    const next = items.map((entry) => entry.productoId === productoId ? { ...entry, cantidad } : entry);
    const nextItem = next.find((entry) => entry.productoId === productoId);
    set({ items: next });

    if (mode === 'user' && userId && nextItem) {
      await saveUserCartItem(userId, nextItem);
      return;
    }

    updateGuestCartItem(productoId, cantidad);
  },
  clearCart: async () => {
    const { mode, userId } = get();
    set({ items: [] });

    if (mode === 'user' && userId) {
      const userCart = await getUserCart(userId);
      await Promise.all(userCart.map((item) => removeUserCartItem(userId, item.productoId)));
      return;
    }

    clearGuestCart();
  },
  getTotal: () => get().items.reduce((total, item) => total + (item.precio * item.cantidad), 0),
  hydrateGuestCart: () => {
    set({
      items: getGuestCart(),
      mode: 'guest',
      userId: null,
      initialized: true,
    });
  },
  syncForUser: async (uid, mergeGuest = true) => {
    const items = mergeGuest ? await mergeGuestCartIntoUser(uid) : await getUserCart(uid);
    set({
      items,
      mode: 'user',
      userId: uid,
      initialized: true,
    });
  },
  resetForLogout: () => {
    clearGuestCart();
    set({
      items: [],
      mode: 'guest',
      userId: null,
      initialized: true,
    });
  },
}));
