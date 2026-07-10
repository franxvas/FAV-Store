import { ChevronDown } from 'lucide-react';

export default function FAQ() {
  const faqs = [
    { q: 'Como recibo mi licencia digital?', a: 'La enviamos al correo y/o WhatsApp registrado cuando se confirma el pago. En productos digitales normalmente toma pocos minutos.' },
    { q: 'Me ayudan a instalar Windows, Office o antivirus?', a: 'Si. El soporte por WhatsApp te guia en la descarga, instalacion y activacion para que el producto quede funcionando.' },
    { q: 'Que pasa si mi clave no activa?', a: 'Revisamos el caso contigo y aplicamos reemplazo o solucion de activacion segun corresponda. La compra incluye garantia de activacion.' },
    { q: 'Puedo pagar con Yape o Plin?', a: 'Si. Tambien puedes registrar tu comprobante desde el checkout para acelerar la validacion del pedido.' },
    { q: 'Las licencias son para Peru?', a: 'Atendemos principalmente Peru con pagos locales y soporte en espanol. Si compras desde otro pais, puedes consultarnos antes por WhatsApp.' },
  ];

  return (
    <section className="bg-[#07111f] px-4 py-20 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-cyan-300 text-sm font-bold tracking-widest uppercase mb-2">Preguntas frecuentes</p>
          <h2 className="text-3xl font-bold text-white mb-4">Dudas reales antes de comprar</h2>
          <p className="text-slate-400">
            Resolvemos las consultas mas comunes sobre licencias originales, entrega digital, pagos y soporte tecnico.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <details key={index} className="group rounded-xl border border-white/10 bg-white/[0.04] p-0 open:border-cyan-300/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-white">
                <span>{faq.q}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-cyan-300 transition group-open:rotate-180" />
              </summary>
              <p className="px-5 pb-5 text-sm leading-6 text-slate-400">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
