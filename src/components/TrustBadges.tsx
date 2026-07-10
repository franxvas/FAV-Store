import { BadgeCheck, Headphones, Zap } from 'lucide-react';

const icons = {
  '100% Original': BadgeCheck,
  'Entrega inmediata': Zap,
  'Soporte 24/7': Headphones,
};

export default function TrustBadges({ badges }: { badges: string[] }) {
  const values = badges?.length ? badges : ['100% Original', 'Entrega inmediata', 'Soporte 24/7'];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {values.map((badge) => {
        const Icon = icons[badge as keyof typeof icons] || BadgeCheck;
        return (
          <div key={badge} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center shadow-lg shadow-black/10">
            <Icon className="mx-auto mb-3 h-7 w-7 text-cyan-300" />
            <p className="font-black text-white">{badge}</p>
            <p className="mt-1 text-xs text-slate-400">{badge === 'Soporte 24/7' ? 'Por WhatsApp' : badge === 'Entrega inmediata' ? 'En minutos' : 'Garantizado'}</p>
          </div>
        );
      })}
    </div>
  );
}
