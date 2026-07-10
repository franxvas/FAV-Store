import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }: { children: ReactNode }) {
  const { loading, profile, firebaseReady } = useAuth();

  if (!firebaseReady) {
    return (
      <div className="min-h-screen bg-[#060b13] px-4 py-20 text-center text-white">
        <h1 className="text-3xl font-bold">Firebase no esta configurado</h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-400">
          Agrega tus variables VITE_FIREBASE_* en .env para habilitar login, roles y dashboard.
        </p>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen bg-[#060b13] flex items-center justify-center text-white">Validando sesion...</div>;
  }

  if (!profile) return <Navigate to="/admin" replace />;
  if (profile.role !== 'admin') return <Navigate to="/" replace />;

  return <>{children}</>;
}
