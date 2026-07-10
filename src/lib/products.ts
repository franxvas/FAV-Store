import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { LegacyProduct, Product, ProductFormValues } from '../types/product';
import { legacyToProduct } from './productAdapter';
import { sampleProducts } from '../data/sampleProducts';
import { getLocalImageUrlByKey } from '../data/catalogConfig';

const productsCollection = 'products';

function docToProduct(snapshot: any): Product {
  const data = snapshot.data();
  const localImageUrl = getLocalImageUrlByKey(data.localImageKey);
  return {
    id: snapshot.id,
    ...data,
    imageUrl: localImageUrl || data.imageUrl,
  } as Product;
}

export async function getProducts(filters?: { category?: string; q?: string; onlyActive?: boolean; featured?: boolean; max?: number }) {
  if (isFirebaseConfigured && db) {
    const snapshot = await getDocs(collection(db, productsCollection));
    let products = snapshot.docs.map(docToProduct);

    products = products.sort((a, b) => getTimestampValue(b.createdAt) - getTimestampValue(a.createdAt));

    if (filters?.onlyActive !== false) {
      products = products.filter((product) => product.active);
    }

    if (filters?.category) {
      products = products.filter((product) => product.category === filters.category);
    }

    if (filters?.featured) {
      products = products.filter((product) => product.featured);
    }

    if (filters?.q) {
      const qText = filters.q.toLowerCase();
      products = products.filter((product) =>
        `${product.name} ${product.brand} ${product.category} ${product.tags.join(' ')}`.toLowerCase().includes(qText)
      );
    }

    return filters?.max ? products.slice(0, filters.max) : products;
  }

  const params = new URLSearchParams();
  if (filters?.category) params.set('categoria', filters.category === 'Microsoft Office' ? 'Office' : filters.category);
  if (filters?.q) params.set('q', filters.q);

  const response = await fetch(`/api/productos?${params.toString()}`);
  if (response.ok) {
    const data = await response.json();
    let products = Array.isArray(data) ? data.map((item: LegacyProduct) => legacyToProduct(item)) : [];
    if (filters?.max) products = products.slice(0, filters.max);
    return products.length ? products : filterSampleProducts(filters);
  }

  return filterSampleProducts(filters);
}

export async function getProductById(id: string) {
  if (isFirebaseConfigured && db) {
    const snapshot = await getDoc(doc(db, productsCollection, id));
    return snapshot.exists() ? docToProduct(snapshot) : null;
  }

  const response = await fetch(`/api/productos/${id}`);
  if (!response.ok) return sampleProducts.find((product) => product.id === id) || null;
  const data = await response.json();
  return data && !data.error ? legacyToProduct(data) : null;
}

export async function getRelatedProducts(product: Product, max = 4) {
  const all = await getProducts({ category: product.category, onlyActive: true });
  const relatedIds = new Set(product.relatedProductIds || []);
  const manual = all.filter((item) => relatedIds.has(item.id) && item.id !== product.id);
  const sameCategory = all.filter((item) => item.id !== product.id && !relatedIds.has(item.id));
  return [...manual, ...sameCategory].slice(0, max);
}

export async function saveProduct(values: ProductFormValues, id?: string) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase no esta configurado. Agrega las variables VITE_FIREBASE_* en .env.');
  }

  const payload = {
    ...values,
    imageUrl: values.localImageKey ? '' : values.imageUrl,
    price: Number(values.price || 0),
    oldPrice: Number(values.oldPrice || 0),
    stock: Number(values.stock || 0),
    rating: Math.min(5, Math.max(0, Number(values.rating || 0))),
    reviewCount: Math.max(0, Number(values.reviewCount || 0)),
    updatedAt: serverTimestamp(),
  };

  if (id) {
    await updateDoc(doc(db, productsCollection, id), payload);
    return id;
  }

  const created = await addDoc(collection(db, productsCollection), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return created.id;
}

export async function removeProduct(id: string) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase no esta configurado.');
  await deleteDoc(doc(db, productsCollection, id));
}

export async function upsertProduct(id: string, values: ProductFormValues) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase no esta configurado.');
  await setDoc(doc(db, productsCollection, id), {
    ...values,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

function filterSampleProducts(filters?: { category?: string; q?: string; onlyActive?: boolean; featured?: boolean; max?: number }) {
  let products = [...sampleProducts];
  if (filters?.onlyActive !== false) products = products.filter((product) => product.active);
  if (filters?.category) products = products.filter((product) => product.category === filters.category);
  if (filters?.featured) products = products.filter((product) => product.featured);
  if (filters?.q) {
    const qText = filters.q.toLowerCase();
    products = products.filter((product) =>
      `${product.name} ${product.brand} ${product.category} ${product.tags.join(' ')}`.toLowerCase().includes(qText)
    );
  }
  return filters?.max ? products.slice(0, filters.max) : products;
}

function getTimestampValue(value: unknown) {
  if (typeof value === 'object' && value && 'seconds' in value && typeof (value as any).seconds === 'number') {
    return Number((value as any).seconds);
  }

  if (typeof value === 'object' && value && 'toDate' in value && typeof (value as any).toDate === 'function') {
    return (value as any).toDate().getTime();
  }

  return 0;
}
