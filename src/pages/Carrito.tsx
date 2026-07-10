import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { formatPrice } from '../lib/utils';
import { Trash2, Plus, Minus, ArrowRight, ShoppingCart, ShieldCheck, MessageCircle } from 'lucide-react';
import { usePageSeo } from '../lib/seo';
import { CartProductVisual } from '../components/ProductVisual';

export default function Carrito() {
  const { items, removeItem, updateQuantity, getTotal } = useCartStore();
  const navigate = useNavigate();

  usePageSeo({
    title: 'Carrito de compra | FAV Tech',
    description: 'Revisa tus licencias digitales antes de finalizar la compra en FAV Tech con pagos locales y soporte por WhatsApp.',
  });

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-10">
          <ShoppingCart className="mx-auto mb-6 h-20 w-20 text-slate-600" />
          <h1 className="mb-4 text-3xl font-bold text-white">Tu carrito esta vacio</h1>
          <p className="mb-8 text-slate-400">Agrega una licencia de Windows, Office o antivirus para continuar con el checkout.</p>
          <Link to="/catalogo" className="inline-flex rounded-xl bg-cyan-400 px-8 py-4 font-bold text-slate-950 transition hover:bg-cyan-300">
            Explorar catalogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-300">Resumen</p>
        <h1 className="text-3xl font-black text-white md:text-5xl">Tu carrito</h1>
        <p className="mt-3 text-slate-400">Revisa cantidades y continua al pago para recibir tus licencias digitales.</p>
      </div>
      
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="space-y-4 lg:w-2/3">
          {items.map((item) => (
            <div key={item.productoId} className="flex flex-col items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center">
              <CartProductVisual imagen={item.imagen} nombre={item.nombre} className="h-24 w-20 flex-shrink-0 border border-white/10" />
              
              <div className="flex-grow text-center sm:text-left">
                <h2 className="mb-2 text-xl font-bold text-white">{item.nombre}</h2>
                <p className="text-lg font-bold text-cyan-300">{formatPrice(item.precio)}</p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-white/10 bg-[#060b13] p-1">
                  <button 
                    onClick={() => updateQuantity(item.productoId, item.cantidad - 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-white"
                    aria-label={`Reducir cantidad de ${item.nombre}`}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-medium text-white">{item.cantidad}</span>
                  <button 
                    onClick={() => updateQuantity(item.productoId, item.cantidad + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-white"
                    aria-label={`Aumentar cantidad de ${item.nombre}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                
                <button 
                  onClick={() => removeItem(item.productoId)}
                  className="rounded-xl p-3 text-red-300 transition hover:bg-red-400/10 hover:text-red-200"
                  aria-label={`Quitar ${item.nombre} del carrito`}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="lg:w-1/3">
          <aside className="sticky top-24 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="mb-6 text-xl font-bold text-white">Resumen de compra</h2>
            
            <div className="mb-6 space-y-4">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>{formatPrice(getTotal())}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Entrega digital</span>
                <span>Gratis</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-4 text-xl font-bold text-white">
                <span>Total</span>
                <span className="text-cyan-300">{formatPrice(getTotal())}</span>
              </div>
            </div>
            
            <button 
              onClick={() => navigate('/checkout')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-4 font-bold text-slate-950 transition hover:bg-cyan-300"
            >
              Proceder al pago <ArrowRight className="w-5 h-5" />
            </button>

            <div className="mt-5 grid gap-3 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Compra con garantia de activacion
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-cyan-300" />
                Soporte por WhatsApp incluido
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
