import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { CartItem } from '../types/product';

const guestCartKey = 'guest_cart';

function cartCollection(uid: string) {
  if (!db) throw new Error('Firebase no esta configurado.');
  return collection(db, 'users', uid, 'cart');
}

export function getGuestCart() {
  if (typeof window === 'undefined') return [] as CartItem[];

  try {
    const raw = window.localStorage.getItem(guestCartKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestCart(cart: CartItem[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(guestCartKey, JSON.stringify(cart));
}

export function clearGuestCart() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(guestCartKey);
}

export function upsertGuestCartItem(item: CartItem) {
  const current = getGuestCart();
  const existing = current.find((entry) => entry.productoId === item.productoId);

  const next = existing
    ? current.map((entry) => entry.productoId === item.productoId ? { ...entry, cantidad: entry.cantidad + item.cantidad } : entry)
    : [...current, { ...item, addedAt: item.addedAt || new Date().toISOString() }];

  saveGuestCart(next);
  return next;
}

export function updateGuestCartItem(productoId: string, cantidad: number) {
  const next = cantidad <= 0
    ? getGuestCart().filter((entry) => entry.productoId !== productoId)
    : getGuestCart().map((entry) => entry.productoId === productoId ? { ...entry, cantidad } : entry);
  saveGuestCart(next);
  return next;
}

export async function getUserCart(uid: string) {
  if (!isFirebaseConfigured || !db) return [] as CartItem[];
  const snapshot = await getDocs(cartCollection(uid));
  return snapshot.docs.map((item) => item.data() as CartItem);
}

export async function saveUserCartItem(uid: string, item: CartItem) {
  if (!isFirebaseConfigured || !db) return;
  await setDoc(doc(cartCollection(uid), item.productoId), {
    ...item,
    updatedAt: serverTimestamp(),
    addedAt: item.addedAt || new Date().toISOString(),
  }, { merge: true });
}

export async function removeUserCartItem(uid: string, productoId: string) {
  if (!isFirebaseConfigured || !db) return;
  await deleteDoc(doc(cartCollection(uid), productoId));
}

export async function clearUserCart(uid: string) {
  if (!isFirebaseConfigured || !db) return;
  const snapshot = await getDocs(cartCollection(uid));
  await Promise.all(snapshot.docs.map((item) => deleteDoc(item.ref)));
}

export async function mergeGuestCartIntoUser(uid: string) {
  const guest = getGuestCart();
  if (!guest.length) return getUserCart(uid);

  const userCart = await getUserCart(uid);
  const merged = new Map<string, CartItem>();

  for (const item of userCart) merged.set(item.productoId, item);
  for (const item of guest) {
    const existing = merged.get(item.productoId);
    merged.set(item.productoId, existing ? { ...existing, cantidad: existing.cantidad + item.cantidad } : item);
  }

  await Promise.all(Array.from(merged.values()).map((item) => saveUserCartItem(uid, item)));
  clearGuestCart();
  return Array.from(merged.values());
}
