import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Filter, Search, SlidersHorizontal } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productCategories } from '../data/catalogConfig';
import { getProducts } from '../lib/products';
import { productToCartItem } from '../lib/productAdapter';
import { usePageSeo } from '../lib/seo';
import { useCartStore } from '../store/useCartStore';
import type { Product } from '../types/product';

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [localSearch, setLocalSearch] = useState(searchParams.get('q') || '');
  const [error, setError] = useState('');
  
  const category = searchParams.get('categoria') || '';
  const q = searchParams.get('q') || '';
  const addItem = useCartStore((state) => state.addItem);

  usePageSeo({
    title: category
      ? `${category} original en Peru | FAV Tech`
      : q
        ? `Resultados para ${q} | FAV Tech`
        : 'Catalogo de licencias digitales | FAV Tech',
    description: 'Explora licencias digitales originales de Office, Windows, antivirus, PDF, diseño y utilidades con entrega inmediata y soporte por WhatsApp.',
  });

  useEffect(() => {
    setLocalSearch(q);
  }, [q]);

  useEffect(() => {
    setLoading(true);
    setError('');
    getProducts({ category: category || undefined, q: q || undefined, onlyActive: true })
      .then(setProducts)
      .catch((err) => {
        console.error(err);
        setProducts([]);
        setError('No pudimos cargar el catalogo. Configura Firebase o revisa la conexion de datos.');
      })
      .finally(() => setLoading(false));
  }, [category, q]);

  const updateCategory = (nextCategory: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'Todos') {
      nextParams.delete('categoria');
    } else {
      nextParams.set('categoria', nextCategory);
    }
    setSearchParams(nextParams);
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (localSearch.trim()) {
      nextParams.set('q', localSearch.trim());
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams);
  };

  const handleAddToCart = (product: Product) => {
    addItem(productToCartItem(product));
    toast.success('Producto agregado al carrito');
  };

  const categories = ['Todos', ...productCategories.map((item) => item.id), 'Otros'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="mb-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-300">Catalogo FAV Tech</p>
            <h1 className="text-3xl font-black text-white md:text-5xl">
              {q ? `Resultados para "${q}"` : category ? `Licencias de ${category}` : 'Licencias digitales originales'}
            </h1>
            <p className="mt-3 max-w-2xl text-slate-400">
              Compra software original con entrega inmediata, garantia de activacion y soporte por WhatsApp en Peru.
            </p>
          </div>
          <form onSubmit={handleSearch} className="relative w-full lg:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={localSearch}
              onChange={(event) => setLocalSearch(event.target.value)}
              placeholder="Buscar Office, Windows, PDF..."
              aria-label="Buscar productos en catalogo"
              className="w-full rounded-xl border border-white/10 bg-[#060b13] py-3 pl-10 pr-4 text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
            />
          </form>
        </div>
      </section>

      <div className="flex flex-col gap-8 md:flex-row">
        <aside className="w-full flex-shrink-0 md:w-72">
          <div className="sticky top-24 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <div className="mb-5 flex items-center gap-2 text-lg font-bold text-white">
              <Filter className="h-5 w-5 text-cyan-300" />
              Categorias
            </div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => updateCategory(item)}
                  className={`rounded-xl px-4 py-3 text-left text-sm transition ${
                    (category === item || (item === 'Todos' && !category))
                      ? 'border border-cyan-300/30 bg-cyan-300/10 font-bold text-cyan-200'
                      : 'border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="flex-grow">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-slate-400">
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              <span>{loading ? 'Cargando productos...' : `${products.length} productos disponibles`}</span>
            </div>
            {(category || q) && (
              <button type="button" onClick={() => setSearchParams(new URLSearchParams())} className="text-left text-sm font-semibold text-cyan-300 transition hover:text-cyan-200">
                Limpiar filtros
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-[470px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]"></div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-yellow-300/20 bg-yellow-300/10 p-12 text-center">
              <Search className="mx-auto mb-4 h-12 w-12 text-yellow-200" />
              <h2 className="mb-2 text-2xl font-bold text-white">Catalogo temporalmente no disponible</h2>
              <p className="mx-auto max-w-md text-yellow-50/80">{error}</p>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-12 text-center">
              <Search className="mx-auto mb-4 h-12 w-12 text-slate-600" />
              <h2 className="mb-2 text-2xl font-bold text-white">No encontramos productos</h2>
              <p className="mx-auto mb-6 max-w-md text-slate-400">Prueba con otra categoria o escribe un termino mas general como Office, Windows, PDF o antivirus.</p>
              <button onClick={() => setSearchParams(new URLSearchParams())} className="rounded-xl bg-cyan-400 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-300">
                Ver catalogo completo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
