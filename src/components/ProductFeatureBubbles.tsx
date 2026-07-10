import { Clock3, Globe2, KeyRound, MonitorSmartphone } from 'lucide-react';
import type { Product } from '../types/product';

export default function ProductFeatureBubbles({ product }: { product: Product }) {
  const features = [
    { label: 'Duración', value: product.duration, icon: Clock3 },
    { label: 'Dispositivos', value: product.devices, icon: MonitorSmartphone },
    { label: 'Tipo de licencia', value: product.licenseType, icon: KeyRound },
    { label: 'Región', value: product.region, icon: Globe2 },
  ].filter((feature) => feature.value);

  if (!features.length) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {features.map((feature) => {
        const Icon = feature.icon;
        return (
          <div key={feature.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-lg shadow-black/10">
            <div className="flex items-start gap-3">
              <Icon className="mt-1 h-5 w-5 text-cyan-300" />
              <div>
                <p className="text-sm text-slate-400">{feature.label}</p>
                <p className="mt-1 text-xl font-black text-white">{feature.value}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
