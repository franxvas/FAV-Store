import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
  }).format(price);
}

export function getWhatsAppUrl(message: string) {
  const phone = "51948833385"; 
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function generateOrderWhatsAppUrl(pedidoId: string, nombre: string, montoTotal: number, comprobanteUrl?: string) {
  let message = `¡Hola! Acabo de realizar un pedido en la web. ID: ${pedidoId}. Nombre: ${nombre}.`;
  if (comprobanteUrl) {
    message += ` Ya subí mi comprobante de pago, quedo atento a la validación. Gracias!`;
  } else {
    message += ` Adjunto el comprobante en la web.`;
  }
  return getWhatsAppUrl(message);
}
