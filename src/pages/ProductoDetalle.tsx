import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, MessageCircle, ShoppingCart } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import ProductFeatureBubbles from '../components/ProductFeatureBubbles';
import { ProductVisual } from '../components/ProductVisual';
import RatingStars from '../components/RatingStars';
import TrustBadges from '../components/TrustBadges';
import { formatPrice, getWhatsAppUrl } from '../lib/utils';
import { getProductById, getRelatedProducts } from '../lib/products';
import { productToCartItem } from '../lib/productAdapter';
import { usePageSeo } from '../lib/seo';
import { useCartStore } from '../store/useCartStore';
import type { Product } from '../types/product';

export default function ProductoDetalle() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);

  usePageSeo({
    title: product ? `${product.name} original | FAV Tech` : 'Detalle de licencia digital | FAV Tech',
    description: product
      ? `${product.name}: licencia digital original con entrega inmediata, garantia de activacion y soporte por WhatsApp en Peru.`
      : 'Compra licencias digitales originales con soporte de activacion en Peru.',
  });

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProductById(id)
      .then(async (data) => {
        setProduct(data);
        setRelated(data ? await getRelatedProducts(data, 4) : []);
      })
      .catch((err) => {
        console.error(err);
        setProduct(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4 text-slate-300">Cargando producto...</div>;
  }

  if (!product) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="mb-4 text-3xl font-bold text-white">Producto no encontrado</h1>
        <p className="mb-8 text-slate-400">La licencia que buscas no esta disponible o fue retirada del catalogo.</p>
        <Link to="/catalogo" className="inline-flex rounded-xl bg-cyan-400 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-300">
          Volver al catalogo
        </Link>
      </section>
    );
  }

  const handleAddToCart = (item: Product = product) => {
    addItem(productToCartItem(item));
    toast.success('Producto agregado al carrito');
  };

  const whatsappMsg = `Hola FAV Tech, quiero comprar ${product.name}.`;
  const inStock = product.stock > 0 && product.active;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/catalogo" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-cyan-300">
        <ArrowLeft className="h-4 w-4" />
        Volver al catalogo
      </Link>

      <article className="grid gap-8 rounded-3xl border border-white/10 bg-white/[0.04] p-5 md:grid-cols-2 md:p-8 lg:p-10">
        <section className="flex min-h-[420px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white p-8 shadow-xl shadow-black/20">
          <div className="cursor-zoom-in transition duration-300 hover:scale-110">
            <ProductVisual product={product} className="h-80 w-72 bg-white shadow-none" imageClassName="p-0" />
          </div>
        </section>

        <section className="flex flex-col justify-center">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-bold text-cyan-200">{product.category}</span>
            <span className={`rounded-full border px-3 py-1.5 text-xs font-bold ${inStock ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' : 'border-red-400/20 bg-red-400/10 text-red-300'}`}>
              {inStock ? 'Stock disponible' : 'Agotado'}
            </span>
          </div>
          
          <h1 className="text-3xl font-black leading-tight text-white md:text-5xl">{product.name}</h1>
          <div className="mt-4"><RatingStars rating={product.rating} reviewCount={product.reviewCount} /></div>
          <p className="mt-5 text-base leading-8 text-slate-300">{product.longDescription || product.shortDescription}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {product.tags.map((tag) => <span key={tag} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-300">{tag}</span>)}
          </div>
          
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#060b13] p-5">
            <p className="text-sm font-semibold text-slate-400">Precio final</p>
            <div className="mt-1 flex flex-wrap items-end gap-3">
              {Boolean(product.oldPrice) && <span className="pb-1 text-lg text-slate-500 line-through">{formatPrice(product.oldPrice || 0)}</span>}
              <span className="text-4xl font-black text-white">{formatPrice(product.price)}</span>
            </div>
            <p className="mt-2 text-sm text-slate-500">Entrega digital. Sin costo de envio fisico.</p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => handleAddToCart()} disabled={!inStock} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-4 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50">
              <ShoppingCart className="h-5 w-5" />
              {inStock ? 'Añadir al carrito' : 'Producto agotado'}
            </button>
            <a href={getWhatsAppUrl(whatsappMsg)} target="_blank" rel="noopener noreferrer" className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#25D366]/30 bg-[#25D366]/10 px-6 py-4 font-bold text-[#25D366] transition hover:bg-[#25D366]/20">
              <MessageCircle className="h-5 w-5" />
              Consultar
            </a>
          </div>
        </section>
      </article>

      <section className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <TrustBadges badges={product.trustBadges} />
        <ProductFeatureBubbles product={product} />
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-300">Tambien te podria interesar</p>
              <h2 className="text-3xl font-black text-white">Productos relacionados</h2>
            </div>
            <Link to={`/catalogo?categoria=${encodeURIComponent(product.category)}`} className="hidden text-sm font-bold text-cyan-300 hover:text-cyan-200 sm:block">Ver categoria</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item.id} product={item} onAddToCart={handleAddToCart} />)}
          </div>
        </section>
      )}
    </div>
  );
}
