import type { LegacyProduct, Product } from '../types/product';
import { getProductFallback, getProductImage } from './productAssets';
import { slugify } from './slug';

export function normalizeCategory(category?: string) {
  if (!category) return 'Otros';
  if (category === 'Office') return 'Microsoft Office';
  if (category.toLowerCase().includes('pdf') || category.toLowerCase().includes('dise')) return 'PDF & Diseño';
  return category;
}

export function legacyToProduct(product: LegacyProduct): Product {
  const category = normalizeCategory(product.categoria);
  const imageUrl = getProductImage({ nombre: product.nombre, categoria: category, imagenUrl: product.imagenUrl }) || product.imagenUrl;

  return {
    id: product.id,
    name: product.nombre,
    slug: slugify(product.nombre),
    category,
    brand: category === 'Microsoft Office' || category === 'Windows' ? 'Microsoft' : category,
    price: Number(product.precio || 0),
    oldPrice: undefined,
    stock: product.hayStock === false ? 0 : 99,
    shortDescription: product.descripcion,
    longDescription: product.descripcion,
    imageUrl,
    localImageKey: getProductFallback({ nombre: product.nombre, imagenUrl: product.imagenUrl }),
    tags: category === 'Antivirus' ? ['1 año', 'Clave digital'] : ['Permanente', '1PC', 'Clave digital'],
    duration: category === 'Antivirus' ? '1 año' : 'Permanente',
    devices: category === 'Antivirus' ? '1 dispositivo' : '1PC',
    licenseType: 'Clave digital',
    region: 'Global',
    trustBadges: ['100% Original', 'Entrega inmediata', 'Soporte 24/7'],
    rating: 4.7,
    reviewCount: 40,
    relatedProductIds: [],
    featured: true,
    active: product.hayStock !== false,
    immediateDelivery: true,
  };
}

export function productToCartItem(product: Product) {
  return {
    productoId: product.id,
    nombre: product.name,
    precio: product.price,
    cantidad: 1,
    imagen: product.imageUrl,
  };
}
