import { Star } from 'lucide-react';

export default function Testimonials() {
  const reviews = [
    {
      name: 'Carlos Mendoza',
      product: 'Windows 11 Pro',
      text: 'La licencia llego rapido, active mi laptop sin problemas y me ayudaron por WhatsApp cuando tuve una duda.',
    },
    {
      name: 'Ana Torres',
      product: 'Office Pro Plus',
      text: 'Compre Office para mi negocio. El pago por Yape fue simple y el soporte me envio los pasos claros.',
    },
    {
      name: 'Miguel Rojas',
      product: 'Antivirus ESET',
      text: 'Buena atencion y precio competitivo. Me confirmaron el pedido y dejaron todo funcionando el mismo dia.',
    },
  ];

  return (
    <section className="overflow-hidden bg-[#060b13] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-300">Confianza</p>
            <h2 className="text-3xl font-bold text-white md:text-4xl">Clientes que compran y activan sin vueltas</h2>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 text-sm text-slate-300">
            <div className="mb-1 flex text-yellow-300">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-4 w-4 fill-current" />
              ))}
            </div>
            4.9/5 en atencion, entrega y soporte
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((review) => (
            <article key={review.name} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:-translate-y-1 hover:border-cyan-300/30">
              <div className="mb-4 flex gap-1 text-yellow-300">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="min-h-24 text-sm leading-6 text-slate-300">"{review.text}"</p>
              <div className="mt-5 border-t border-white/10 pt-4">
                <h3 className="font-bold text-white">{review.name}</h3>
                <p className="text-sm text-cyan-300">{review.product}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 grid gap-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-5 text-sm text-cyan-50 md:grid-cols-3">
          {['Validacion de pago manual', 'Soporte post-compra', 'Garantia de activacion'].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-current text-cyan-300" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
