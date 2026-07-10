export type UserRole = 'admin' | 'user';

export interface CartItem {
  productoId: string;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen: string;
  addedAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt?: unknown;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  oldPrice?: number;
  stock: number;
  shortDescription: string;
  longDescription: string;
  imageUrl: string;
  localImageKey?: string;
  tags: string[];
  duration?: string;
  devices?: string;
  licenseType?: string;
  region?: string;
  trustBadges: string[];
  rating: number;
  reviewCount: number;
  relatedProductIds: string[];
  featured: boolean;
  active: boolean;
  immediateDelivery: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductFormValues extends Omit<Product, 'id' | 'createdAt' | 'updatedAt'> {}

export interface LegacyProduct {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagenUrl: string;
  hayStock?: boolean;
}
