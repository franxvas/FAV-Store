import { Link } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { getStoredOrders } from '../lib/orders';
import { formatPrice } from '../lib/utils';

export default function Pedidos() {
  const { profile } = useAuth();

  const orders = useMemo(() => {
    const email = profile?.email?.toLowerCase();
    return getStoredOrders().filter((order) => !email || order.email.toLowerCase() === email);
  }, [profile?.email]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-300">Mi historial</p>
        <h1 className="text-4xl font-black text-white">Mis pedidos</h1>
        <p className="mt-3 max-w-2xl text-slate-400">Aqui puedes revisar tus ultimas compras, estado de validacion y productos incluidos.</p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
          <PackageSearch className="mx-auto mb-4 h-12 w-12 text-slate-500" />
          <h2 className="text-2xl font-black text-white">Todavia no tienes pedidos guardados</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-400">Cuando completes una compra, aqui veras el resumen y el estado de cada pedido.</p>
          <Link to="/catalogo" className="mt-6 inline-flex rounded-xl bg-cyan-400 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-300">
            Ir al catalogo
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article key={order.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-cyan-300">{order.id}</p>
                  <h2 className="mt-2 text-2xl font-black text-white">{order.nombre || profile?.displayName || 'Pedido FAV Tech'}</h2>
                  <p className="mt-2 text-sm text-slate-400">{new Date(order.createdAt).toLocaleString('es-PE')}</p>
                </div>
                <div className="flex flex-col gap-2 md:items-end">
                  <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-200">{order.metodoPago}</span>
                  <span className="text-2xl font-black text-white">{formatPrice(order.montoTotal)}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${order.estado === 'VALIDANDO' || order.estado === 'PENDIENTE' ? 'bg-yellow-300/10 text-yellow-200' : 'bg-emerald-400/10 text-emerald-300'}`}>
                    {order.estado}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-3">
                {order.detalles.map((detail, index) => (
                  <div key={`${order.id}-${index}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#07111f] px-4 py-3">
                    <div>
                      <p className="font-semibold text-white">{detail.producto?.nombre || 'Producto'}</p>
                      <p className="text-sm text-slate-400">Cantidad: {detail.cantidad}</p>
                    </div>
                    <span className="font-black text-cyan-300">{formatPrice(detail.precio * detail.cantidad)}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
