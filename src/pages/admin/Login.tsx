import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, register, firebaseReady, profile } = useAuth();

  useEffect(() => {
    const nextMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
    setMode(nextMode);
  }, [searchParams]);

  useEffect(() => {
    if (!profile) return;
    navigate(profile.role === 'admin' ? '/admin/dashboard' : '/cuenta', { replace: true });
  }, [navigate, profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!firebaseReady) {
      toast.error('Configura Firebase en .env para usar el login.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const newProfile = await register(email, password, displayName || email.split('@')[0]);
        toast.success('Cuenta creada correctamente.');
        navigate(newProfile?.role === 'admin' ? '/admin/dashboard' : '/cuenta');
      } else {
        const loggedProfile = await login(email, password);
        toast.success('Bienvenido');
        navigate(loggedProfile?.role === 'admin' ? '/admin/dashboard' : '/cuenta');
      }
    } catch (error: any) {
      toast.error(error.message || 'No se pudo iniciar sesion');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextMode: 'login' | 'register') => {
    setSearchParams(nextMode === 'register' ? { mode: 'register' } : {});
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060b13] px-4 py-12">
      <div className="max-w-md w-full rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-black/40">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-cyan-300 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cyan-500/20">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">{mode === 'login' ? 'Iniciar sesion' : 'Crear cuenta'}</h1>
          <p className="text-slate-400 text-sm mt-2">{mode === 'login' ? 'Accede para ver tu cuenta, carrito y pedidos.' : 'Registra tu cuenta para comprar y revisar tus pedidos.'}</p>
        </div>

        {!firebaseReady && (
          <div className="mb-6 rounded-xl border border-yellow-300/20 bg-yellow-300/10 p-4 text-sm text-yellow-50">
            Firebase no esta configurado. Completa las variables VITE_FIREBASE_* en tu archivo .env.
          </div>
        )}

        <div className="mb-6 grid grid-cols-2 rounded-2xl border border-white/10 bg-[#07111f] p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`rounded-xl px-4 py-3 text-sm font-bold transition ${mode === 'login' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}
          >
            Iniciar sesion
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`rounded-xl px-4 py-3 text-sm font-bold transition ${mode === 'register' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}
          >
            Registrarse
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Nombre</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-[#0b1422] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                placeholder="Tu nombre"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Correo electronico</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0b1422] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder="admin@favtech.pe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Contrasena</label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0b1422] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder="Minimo 6 caracteres"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !firebaseReady}
            className="w-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold py-3.5 rounded-xl transition-all disabled:opacity-50"
          >
            {loading ? 'Procesando...' : mode === 'login' ? 'Iniciar sesion' : 'Registrarme'}
          </button>
        </form>

        <Link to="/" className="mt-4 block text-center text-xs text-slate-500 hover:text-slate-300">
          Volver a la tienda
        </Link>
      </div>
    </div>
  );
}
