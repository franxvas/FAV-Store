import { Facebook, Instagram, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getWhatsAppUrl } from '../lib/utils';

export default function Footer() {
  const whatsappUrl = getWhatsAppUrl('Hola FAV Tech, necesito ayuda con una licencia digital.');

  return (
    <footer className="border-t border-white/10 bg-[#050913] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.9fr]">
        <div>
          <Link to="/" className="mb-4 inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-600 text-xl font-black text-white">
              F
            </div>
            <div>
              <span className="block font-bold text-white">FAV Tech</span>
              <span className="text-xs uppercase tracking-[0.2em] text-cyan-300">Licencias digitales</span>
            </div>
          </Link>
          <p className="max-w-sm text-sm leading-6 text-slate-400">
            Tienda online de software original en Peru: Microsoft Office, Windows, antivirus, PDF y diseño con entrega digital, garantia de activacion y soporte por WhatsApp.
          </p>
          <div className="mt-5 flex gap-3 text-slate-400">
            <a href="#" aria-label="Facebook FAV Tech" className="rounded-full border border-white/10 p-2 transition hover:border-cyan-300/40 hover:text-white">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="#" aria-label="Instagram FAV Tech" className="rounded-full border border-white/10 p-2 transition hover:border-cyan-300/40 hover:text-white">
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-white">Comprar</h2>
          <nav className="grid gap-3 text-sm text-slate-400">
            <Link to="/catalogo" className="transition hover:text-cyan-300">Catalogo completo</Link>
            <Link to="/catalogo?categoria=Microsoft%20Office" className="transition hover:text-cyan-300">Microsoft Office</Link>
            <Link to="/catalogo?categoria=Windows" className="transition hover:text-cyan-300">Windows</Link>
            <Link to="/catalogo?categoria=Antivirus" className="transition hover:text-cyan-300">Antivirus</Link>
            <Link to="/catalogo?categoria=PDF%20%26%20Dise%C3%B1o" className="transition hover:text-cyan-300">PDF & Diseño</Link>
          </nav>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-white">Confianza</h2>
          <ul className="grid gap-3 text-sm text-slate-400">
            <li>Garantia de activacion</li>
            <li>Pagos por Yape y Plin</li>
            <li>Soporte post-compra</li>
            <li>Entrega digital rapida</li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-white">Contacto</h2>
          <div className="grid gap-3 text-sm text-slate-400">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 transition hover:text-[#25D366]">
              <MessageCircle className="h-4 w-4" />
              WhatsApp: +51 948 833 385
            </a>
            <a href="mailto:ventas@favtech.pe" className="flex items-center gap-2 transition hover:text-cyan-300">
              <Mail className="h-4 w-4" />
              ventas@favtech.pe
            </a>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Atencion online en Peru
            </span>
            <span className="flex items-center gap-2 text-cyan-200">
              <ShieldCheck className="h-4 w-4" />
              Compra segura y validada
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} FAV Tech. Todos los derechos reservados.</p>
        <p>Licencias digitales, pagos locales y soporte tecnico para Peru.</p>
      </div>
    </footer>
  );
}
