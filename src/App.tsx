import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Catalogo from './pages/Catalogo';
import ProductoDetalle from './pages/ProductoDetalle';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import Cuenta from './pages/Cuenta';
import Pedidos from './pages/Pedidos';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import { Toaster } from 'react-hot-toast';
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton';
import { AuthProvider } from './context/AuthContext';
import AdminRoute from './components/AdminRoute';
import ProtectedRoute from './components/ProtectedRoute';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null;
}

function NotFound() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
      <p className="text-cyan-300 font-semibold mb-3">404</p>
      <h1 className="text-4xl font-bold text-white mb-4">Pagina no encontrada</h1>
      <p className="text-slate-400 mb-8">
        La ruta que buscas no existe o fue movida. Puedes volver al catalogo y seguir comprando licencias digitales.
      </p>
      <Link to="/catalogo" className="inline-flex items-center justify-center rounded-xl bg-cyan-400 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-300">
        Ir al catalogo
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <div className="min-h-screen bg-[#060b13] text-white font-sans flex flex-col">
          <Routes>
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            
            <Route path="*" element={
              <>
                <Header />
                <main className="flex-grow">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/catalogo" element={<Catalogo />} />
                    <Route path="/producto/:id" element={<ProductoDetalle />} />
                    <Route path="/carrito" element={<Carrito />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/cuenta" element={<ProtectedRoute><Cuenta /></ProtectedRoute>} />
                    <Route path="/pedidos" element={<ProtectedRoute><Pedidos /></ProtectedRoute>} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </main>
                <Footer />
                <WhatsAppFloatingButton />
              </>
            } />
          </Routes>
          <Toaster position="bottom-right" toastOptions={{
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #334155'
            }
          }} />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
