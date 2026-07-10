import { getProductFallback, getProductImage, isImageValue } from '../lib/productAssets';

interface ProductVisualProps {
  product: {
    name?: string;
    nombre?: string;
    categoria?: string;
    category?: string;
    imagenUrl?: string;
    imageUrl?: string;
  };
  className?: string;
  imageClassName?: string;
}

export function ProductVisual({ product, className = '', imageClassName = '' }: ProductVisualProps) {
  const image = getProductImage(product);
  const name = product.name || product.nombre || 'FAV Tech';

  return (
    <div className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-700 to-slate-950 shadow-2xl ${className}`}>
      {image ? (
        <img
          src={image}
          alt={`Licencia digital ${name}`}
          loading="lazy"
          className={`h-full w-full object-contain p-2 ${imageClassName}`}
        />
      ) : (
        <span className="text-5xl font-black text-white">{getProductFallback(product)}</span>
      )}
    </div>
  );
}

interface CartProductVisualProps {
  imagen?: string;
  nombre: string;
  className?: string;
}

export function CartProductVisual({ imagen, nombre, className = '' }: CartProductVisualProps) {
  return (
    <div className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-700 to-slate-950 text-white shadow-xl ${className}`}>
      {isImageValue(imagen) ? (
        <img src={imagen} alt={`Licencia digital ${nombre}`} loading="lazy" className="h-full w-full object-contain p-2" />
      ) : (
        <span className="text-3xl font-black">{imagen || nombre.charAt(0)}</span>
      )}
    </div>
  );
}
