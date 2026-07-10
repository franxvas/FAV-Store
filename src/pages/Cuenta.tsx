import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../store/useCartStore';

export default function Cuenta() {
  const { profile, logout } = useAuth();
  const items = useCartStore((state) => state.items);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-300">Mi cuenta</p>
        <h1 className="text-4xl font-black text-white">{profile?.displayName || 'Usuario'}</h1>
        <p className="mt-3 text-slate-400">{profile?.email}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#07111f] p-5">
            <p className="text-sm text-slate-400">Rol</p>
            <p className="mt-2 text-2xl font-black text-white">{profile?.role}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#07111f] p-5">
            <p className="text-sm text-slate-400">Carrito actual</p>
            <p className="mt-2 text-2xl font-black text-white">{items.length} productos</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#07111f] p-5">
            <p className="text-sm text-slate-400">Pedidos</p>
            <p className="mt-2 text-2xl font-black text-white">Historial</p>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/carrito" className="rounded-xl bg-cyan-400 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-300">Ir al carrito</Link>
          <Link to="/pedidos" className="rounded-xl border border-cyan-300/30 px-5 py-3 font-bold text-cyan-300 hover:bg-cyan-300/10">Mis pedidos</Link>
          {profile?.role === 'admin' && <Link to="/admin/dashboard" className="rounded-xl border border-white/10 px-5 py-3 font-bold text-white hover:bg-white/5">Dashboard</Link>}
          <button onClick={() => logout()} className="rounded-xl border border-white/10 px-5 py-3 font-bold text-white hover:bg-white/5">Cerrar sesion</button>
        </div>
      </div>
    </div>
  );
}
