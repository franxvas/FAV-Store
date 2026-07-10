import type { FC } from 'react';
import { CheckCircle2, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../lib/utils';
import type { Product } from '../types/product';
import { ProductVisual } from './ProductVisual';
import RatingStars from './RatingStars';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

const ProductCard: FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const inStock = product.stock > 0 && product.active;

  return (
    <article className="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-1 hover:border-cyan-300/40">
      <div className="mb-4 flex items-center justify-between">
        {product.immediateDelivery && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-300 px-3 py-1 text-xs font-black text-slate-950">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Inmediato
          </span>
        )}
        <span className="ml-auto text-xs font-bold text-cyan-300">{product.category}</span>
      </div>

      <Link to={`/producto/${product.id}`} className="mb-5 flex min-h-52 items-center justify-center rounded-2xl border border-white/10 bg-white p-6 transition group-hover:border-cyan-300/30">
        <ProductVisual product={product} className="h-44 w-full bg-white shadow-none" imageClassName="p-0" />
      </Link>

      <Link to={`/producto/${product.id}`} className="min-h-14 text-lg font-black leading-7 text-white transition hover:text-cyan-300">
        {product.name}
      </Link>
      <div className="mt-3 flex flex-wrap gap-2">
        {product.tags.slice(0, 4).map((tag) => (
          <span key={tag} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-300">{tag}</span>
        ))}
      </div>
      <div className="mt-4">
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} compact />
      </div>
      <div className="mt-5 flex items-end gap-2">
        {Boolean(product.oldPrice) && <span className="text-sm text-slate-500 line-through">{formatPrice(product.oldPrice || 0)}</span>}
        <span className="text-3xl font-black text-white">{formatPrice(product.price)}</span>
      </div>
      <button
        onClick={() => onAddToCart(product)}
        disabled={!inStock}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 font-black text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ShoppingCart className="h-4 w-4" />
        {inStock ? 'Añadir al carrito' : 'Agotado'}
      </button>
    </article>
  );
};

export default ProductCard;
