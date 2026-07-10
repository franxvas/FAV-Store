export interface StoredOrderDetail {
  cantidad: number;
  precio: number;
  producto: {
    nombre: string;
  };
}

export interface StoredOrder {
  id: string;
  nombre: string;
  email: string;
  telefono?: string;
  metodoPago: string;
  montoTotal: number;
  estado: string;
  comprobanteUrl?: string;
  detalles: StoredOrderDetail[];
  createdAt: string;
}

const ordersStorageKey = 'favtech_orders';

export function getStoredOrders() {
  if (typeof window === 'undefined') return [] as StoredOrder[];

  try {
    const raw = window.localStorage.getItem(ordersStorageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredOrder(order: StoredOrder) {
  if (typeof window === 'undefined') return;
  const current = getStoredOrders();
  const filtered = current.filter((item) => item.id !== order.id);
  window.localStorage.setItem(ordersStorageKey, JSON.stringify([order, ...filtered]));
}

export function normalizeOrderPayload(payload: any): StoredOrder | null {
  const pedido = payload?.pedido;
  if (!pedido?.id) return null;

  return {
    id: pedido.id,
    nombre: pedido.nombre || '',
    email: pedido.email || '',
    telefono: pedido.telefono || '',
    metodoPago: pedido.metodoPago || 'yape',
    montoTotal: Number(pedido.montoTotal || 0),
    estado: pedido.estado || 'PENDIENTE',
    comprobanteUrl: pedido.comprobanteUrl || '',
    detalles: Array.isArray(pedido.detalles) ? pedido.detalles : [],
    createdAt: payload?.createdAt || new Date().toISOString(),
  };
}
