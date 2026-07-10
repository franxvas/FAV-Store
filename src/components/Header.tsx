import type { FormEvent } from 'react';
import { ChevronDown, LogOut, Menu, Search, ShieldCheck, ShoppingCart, User, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../store/useCartStore';

export default function Header() {
  const items = useCartStore((state) => state.items);
  const itemCount = items.reduce((acc, item) => acc + item.cantidad, 0);
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const guestNav = [
    { to: '/', label: 'Inicio' },
    { to: '/catalogo', label: 'Productos' },
    { to: '/catalogo?categoria=Microsoft%20Office', label: 'Office' },
    { to: '/catalogo?categoria=Windows', label: 'Windows' },
    { to: '/catalogo?categoria=Antivirus', label: 'Antivirus' },
    { to: '/catalogo?categoria=PDF%20%26%20Dise%C3%B1o', label: 'PDF & Diseño' },
  ];

  const userNav = profile?.role === 'admin'
    ? [
        { to: '/', label: 'Ver tienda' },
        { to: '/admin/dashboard', label: 'Panel Admin' },
        { to: '/catalogo', label: 'Productos' },
      ]
    : [
        { to: '/', label: 'Inicio' },
        { to: '/catalogo', label: 'Productos' },
        { to: '/catalogo?categoria=Microsoft%20Office', label: 'Office' },
        { to: '/catalogo?categoria=Windows', label: 'Windows' },
        { to: '/catalogo?categoria=Antivirus', label: 'Antivirus' },
        { to: '/catalogo?categoria=PDF%20%26%20Dise%C3%B1o', label: 'PDF & Diseño' },
      ];

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalogo?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate('/');
  };

  const navItems = profile ? userNav : guestNav;
  const accountMenuItems = profile
    ? [
        { to: '/cuenta', label: 'Mi cuenta' },
        { to: '/carrito', label: 'Mi carrito' },
        { to: '/pedidos', label: 'Mis pedidos' },
        ...(profile.role === 'admin' ? [{ to: '/admin/dashboard', label: 'Dashboard' }] : []),
      ]
    : [
        { to: '/admin', label: 'Iniciar sesion' },
        { to: '/admin?mode=register', label: 'Registrarse' },
        { to: '/carrito', label: 'Mi carrito' },
        { to: '/pedidos', label: 'Mis pedidos' },
      ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#060b13]/88 text-white backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-600 text-xl font-black text-white shadow-lg shadow-cyan-500/20 transition group-hover:shadow-cyan-500/40">
            F
          </div>
          <div>
            <span className="block text-lg font-bold tracking-wide text-white">FAV Tech</span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300 sm:block">Licencias digitales</span>
          </div>
        </Link>
        
        <nav className="hidden items-center gap-1 text-sm font-medium text-slate-300 md:flex" aria-label="Navegacion principal">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-2 transition ${isActive && item.to === '/' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-cyan-300'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearch} className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar software..."
              aria-label="Buscar productos"
              className="w-64 rounded-full border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 transition focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
            />
          </form>

          <div className="group relative hidden sm:block">
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-2.5 text-slate-300 transition hover:border-cyan-300/40 hover:text-white"
              aria-label="Abrir menu de cuenta"
            >
              <User className="h-5 w-5" />
              <ChevronDown className="h-4 w-4 text-slate-500 transition group-hover:text-slate-300" />
            </button>
            <div className="pointer-events-none absolute right-0 top-full z-20 mt-3 w-56 rounded-2xl border border-white/10 bg-[#07111f] p-2 opacity-0 shadow-2xl shadow-black/40 transition duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
              {accountMenuItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-cyan-300"
                >
                  {item.label}
                </Link>
              ))}
              {profile && (
                <button
                  onClick={handleLogout}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-cyan-300"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar sesion
                </button>
              )}
            </div>
          </div>
          
          <Link to="/carrito" className="relative rounded-full border border-white/10 bg-white/5 p-2.5 text-slate-300 transition hover:border-cyan-300/40 hover:text-white" aria-label={`Ver carrito con ${itemCount} productos`}>
            <ShoppingCart className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#060b13] bg-cyan-400 text-[10px] font-bold text-slate-950 shadow-lg shadow-cyan-500/40">
                {itemCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="rounded-full p-2.5 text-slate-300 transition hover:bg-white/5 hover:text-white md:hidden"
            aria-expanded={isMenuOpen}
            aria-label="Abrir menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="border-t border-white/10 bg-[#07111f] px-4 py-5 md:hidden">
          <form onSubmit={handleSearch} className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar Office, Windows, PDF..."
              aria-label="Buscar productos"
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
            />
          </form>
          <nav className="grid gap-2" aria-label="Navegacion movil">
            {navItems.map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setIsMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-cyan-300">
                {item.label}
              </Link>
            ))}
            {accountMenuItems.map((item) => (
              <Link key={`mobile-${item.to}`} to={item.to} onClick={() => setIsMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-cyan-300">
                {item.label}
              </Link>
            ))}
            {profile && (
              <button onClick={handleLogout} className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-cyan-300">
                Cerrar sesion
              </button>
            )}
          </nav>
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-100">
            <ShieldCheck className="h-4 w-4 text-cyan-300" />
            Entrega digital y soporte por WhatsApp en Peru.
          </div>
        </div>
      )}
    </header>
  );
}
