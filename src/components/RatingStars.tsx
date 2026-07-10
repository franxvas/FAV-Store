import { Star } from 'lucide-react';

export default function RatingStars({ rating, reviewCount, compact = false }: { rating: number; reviewCount?: number; compact?: boolean }) {
  const safeRating = Math.min(5, Math.max(0, Number(rating || 0)));

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <div className="flex text-yellow-300">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className={`h-4 w-4 ${star <= Math.round(safeRating) ? 'fill-current' : 'text-slate-600'}`} />
        ))}
      </div>
      <span className="font-bold text-white">{safeRating.toFixed(1)}</span>
      {!compact && <span className="text-slate-400">{reviewCount || 0} reseñas verificadas</span>}
    </div>
  );
}
