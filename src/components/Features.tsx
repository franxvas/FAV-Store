import { Clock, CreditCard, Headphones, ShieldCheck, Truck } from 'lucide-react';

export default function Features() {
  const features = [
    { icon: <Clock className="h-5 w-5" />, title: 'Entrega en minutos', text: 'Recibe tu licencia digital tras validar el pago.' },
    { icon: <ShieldCheck className="h-5 w-5" />, title: 'Garantia de activacion', text: 'Reemplazo si la clave presenta algun problema.' },
    { icon: <Headphones className="h-5 w-5" />, title: 'Soporte por WhatsApp', text: 'Instalacion y activacion guiada por un asesor.' },
    { icon: <CreditCard className="h-5 w-5" />, title: 'Pagos locales', text: 'Yape, Plin, tarjetas y comprobante en linea.' },
    { icon: <Truck className="h-5 w-5" />, title: 'Envio digital', text: 'Sin esperas ni costos de envio fisico.' },
  ];

  return (
    <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 shadow-2xl shadow-black/20 backdrop-blur md:grid-cols-5">
      {features.map((feature, index) => (
        <div key={index} className="rounded-xl border border-white/10 bg-[#0b1422]/80 p-4 transition hover:-translate-y-1 hover:border-cyan-300/30">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300/10 text-cyan-300">
            {feature.icon}
          </div>
          <h3 className="text-sm font-bold text-white">{feature.title}</h3>
          <p className="mt-2 text-xs leading-5 text-slate-400">{feature.text}</p>
        </div>
      ))}
    </div>
  );
}
