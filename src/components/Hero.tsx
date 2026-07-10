import { getWhatsAppUrl } from '../lib/utils';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Clock3, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';

export default function Hero() {
  const whatsappMsg = 'Hola FAV Tech, quiero comprar una licencia digital original.';
  
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#060b13] px-4 pb-24 pt-14 sm:px-6 sm:pt-20 lg:px-8">
      <div className="tech-grid absolute inset-0 opacity-70"></div>
      <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-cyan-500/12 to-transparent"></div>

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
        <div className="fade-up text-center lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-semibold text-cyan-100">
            <BadgeCheck className="h-4 w-4 text-cyan-300" />
            Software original con entrega digital en Peru
          </div>
          <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-normal text-white sm:text-5xl lg:text-6xl">
            Licencias digitales originales para activar tu PC sin perder tiempo
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg lg:mx-0">
            Compra Windows, Office y antivirus con pago local, garantia de activacion y soporte real por WhatsApp para instalarlo correctamente desde el primer intento.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <Link to="/catalogo" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-7 py-4 font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-300 sm:w-auto">
              Ver catalogo
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a 
              href={getWhatsAppUrl(whatsappMsg)} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-7 py-4 font-bold text-white transition hover:-translate-y-0.5 hover:border-[#25D366]/50 hover:bg-[#25D366]/10 hover:text-[#25D366] sm:w-auto"
            >
              <MessageCircle className="h-5 w-5" />
              Comprar por WhatsApp
            </a>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-3 text-left">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <dt className="text-2xl font-black text-white">5 min</dt>
              <dd className="mt-1 text-xs text-slate-400">entrega estimada</dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <dt className="text-2xl font-black text-white">+40</dt>
              <dd className="mt-1 text-xs text-slate-400">compras verificadas</dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <dt className="text-2xl font-black text-white">24/7</dt>
              <dd className="mt-1 text-xs text-slate-400">asesoria digital</dd>
            </div>
          </dl>
        </div>
        
        <div className="fade-up delay-100">
          <div className="surface-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-cyan-300">Pedido digital</p>
                <p className="text-xs text-slate-500">FAV Tech checkout seguro</p>
              </div>
              <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
                En stock
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#080f1c] p-5">
              <div className="grid grid-cols-3 gap-3">
                {[
                  ['W', 'Windows 11 Pro', 'S/ 129.99'],
                  ['O', 'Office Pro Plus', 'S/ 189.99'],
                  ['E', 'ESET NOD32', 'S/ 45.00'],
                ].map(([icon, name, price]) => (
                  <div key={name} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center transition hover:-translate-y-1 hover:border-cyan-300/40">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-slate-700 to-slate-950 text-2xl font-black text-white shadow-xl">
                      {icon}
                    </div>
                    <p className="min-h-10 text-xs font-semibold text-slate-200">{name}</p>
                    <p className="mt-2 text-sm font-black text-cyan-300">{price}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-4">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-cyan-300" />
                  <div>
                    <p className="font-bold text-white">Activacion guiada incluida</p>
                    <p className="text-sm text-slate-400">Te acompanan por WhatsApp hasta dejar tu software funcionando.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
                <Clock3 className="h-5 w-5 text-cyan-300" />
                Entrega digital rapida
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
                <ShieldCheck className="h-5 w-5 text-emerald-300" />
                Garantia de reemplazo
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
