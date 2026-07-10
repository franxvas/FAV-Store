import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, CheckCircle2, MonitorCog, Shield, ShoppingCart, Sparkles } from 'lucide-react';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import CategoryGrid from '../components/CategoryGrid';
import ProductCard from '../components/ProductCard';
import { usePageSeo } from '../lib/seo';
import { getProducts } from '../lib/products';
import { productToCartItem } from '../lib/productAdapter';
import { useCartStore } from '../store/useCartStore';
import type { Product } from '../types/product';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const addItem = useCartStore((state) => state.addItem);

  usePageSeo({
    title: 'FAV Tech | Licencias digitales originales de Windows, Office y antivirus',
    description: 'Compra licencias digitales originales en Peru con entrega rapida, pagos por Yape o Plin, garantia de activacion y soporte tecnico por WhatsApp.',
  });

  useEffect(() => {
    setLoading(true);
    getProducts({ onlyActive: true })
      .then((data) => {
        setProducts(data);
        const featured = data.filter((product) => product.featured).slice(0, 4);
        setFeaturedProducts(featured.length ? featured : data.slice(0, 4));
      })
      .catch((err) => {
        console.error(err);
        setError('No pudimos cargar los productos en este momento. Configura Firebase o revisa la conexion de datos.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAddToCart = (product: Product) => {
    addItem(productToCartItem(product));
    toast.success('Producto agregado al carrito');
  };

  return (
    <div>
      <Hero />

      <div className="relative z-10 -mt-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Features />
      </div>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-300">Categorias principales</p>
              <h2 className="text-3xl font-bold text-white md:text-4xl">Encuentra la licencia que necesitas</h2>
            </div>
            <Link to="/catalogo" className="inline-flex items-center gap-2 font-semibold text-cyan-300 transition hover:text-cyan-200">
              Ver todo el catalogo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <CategoryGrid products={products} />
        </div>
      </section>
      
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 inline-flex rounded-full bg-yellow-300/10 px-4 py-2 text-sm font-bold text-yellow-200">Lo mas vendido</p>
              <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">Productos destacados</h2>
              <p className="mt-3 max-w-2xl text-slate-400">Los favoritos de nuestros clientes: licencias digitales, activacion rapida y soporte por WhatsApp.</p>
            </div>
            <Link to="/catalogo" className="hidden items-center gap-2 rounded-full border border-white/10 px-5 py-3 font-semibold text-white transition hover:border-cyan-300/40 sm:inline-flex">
              Ver catalogo completo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-[470px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]"></div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-yellow-300/20 bg-yellow-300/10 p-8 text-center text-yellow-50">
              <h3 className="text-xl font-bold">Catalogo temporalmente no disponible</h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-yellow-50/80">{error}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#07111f] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          {[
            { icon: <ShoppingCart className="h-5 w-5" />, title: 'Compra en linea', text: 'Elige producto, agrega al carrito y completa tus datos de contacto.' },
            { icon: <Sparkles className="h-5 w-5" />, title: 'Valida tu pago', text: 'Paga con Yape, Plin o tarjeta y sube tu comprobante si corresponde.' },
            { icon: <CheckCircle2 className="h-5 w-5" />, title: 'Activa con soporte', text: 'Recibe tu licencia digital y soporte para dejarla funcionando.' },
          ].map((step, index) => (
            <div key={step.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-300">{step.icon}</span>
                <span className="text-sm font-black text-slate-500">Paso {index + 1}</span>
              </div>
              <h3 className="text-xl font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
            <MonitorCog className="mb-5 h-8 w-8 text-cyan-300" />
            <h2 className="text-2xl font-bold text-white">Para hogares, estudiantes y pequenos negocios</h2>
            <p className="mt-3 leading-7 text-slate-400">
              FAV Tech ayuda a activar software esencial sin procesos confusos: licencias digitales, instrucciones claras y contacto directo si necesitas acompanamiento.
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-6 md:p-8">
            <Shield className="mb-5 h-8 w-8 text-cyan-300" />
            <h2 className="text-2xl font-bold text-white">Garantia y soporte post-compra</h2>
            <p className="mt-3 leading-7 text-cyan-50/80">
              Si la activacion requiere revision, te guiamos por WhatsApp. La prioridad es que termines con tu software funcionando y tu compra validada.
            </p>
          </div>
        </div>
      </section>

      <Testimonials />
      <FAQ />
    </div>
  );
}
