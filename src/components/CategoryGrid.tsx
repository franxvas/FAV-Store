import { Link } from 'react-router-dom';
import { productCategories } from '../data/catalogConfig';
import type { Product } from '../types/product';

export default function CategoryGrid({ products }: { products: Product[] }) {
  const countByCategory = new Map<string, number>();
  products.forEach((product) => {
    countByCategory.set(product.category, (countByCategory.get(product.category) || 0) + 1);
  });

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {productCategories.map((category) => {
        const Icon = category.icon;
        const count = countByCategory.get(category.id) || 0;
        return (
          <Link
            key={category.id}
            to={`/catalogo?categoria=${encodeURIComponent(category.id)}`}
            className="group rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center transition hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-white/[0.06]"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-cyan-300/10 text-cyan-300 transition group-hover:scale-105">
              <Icon className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-black text-white">{category.label}</h3>
            <p className="mt-2 text-slate-400">{count} productos</p>
          </Link>
        );
      })}
    </div>
  );
}
