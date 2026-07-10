import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { formatPrice, generateOrderWhatsAppUrl } from '../lib/utils';
import toast from 'react-hot-toast';
import { CheckCircle2, CreditCard, ShieldCheck, Clock, Lock, Star, MessageCircle } from 'lucide-react';
import YapeModal from '../components/YapeModal';
import { usePageSeo } from '../lib/seo';
import { CartProductVisual } from '../components/ProductVisual';
import { normalizeOrderPayload, saveStoredOrder } from '../lib/orders';

export default function Checkout() {
  const { items, getTotal, clearCart } = useCartStore();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: '',
    crearCuenta: false,
    nombre: '',
    apellidos: '',
    telefono: '',
    direccion: '',
    pais: 'Perú',
    departamento: '',
    metodoPago: 'yape',
    aceptaTerminos: false
  });

  const [mostrarCupon, setMostrarCupon] = useState(false);
  const [cupon, setCupon] = useState('');
  const [descuento, setDescuento] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pedidoCompletado, setPedidoCompletado] = useState<any>(null);
  const [isYapeModalOpen, setIsYapeModalOpen] = useState(false);
  const [createdPedidoData, setCreatedPedidoData] = useState<any>(null);

  usePageSeo({
    title: 'Finalizar compra | FAV Tech',
    description: 'Completa tu compra de licencias digitales con pagos por Yape, Plin, tarjeta o PayPal y soporte de activacion por WhatsApp.',
  });

  useEffect(() => {
    if (items.length === 0 && !pedidoCompletado) {
      navigate('/carrito', { replace: true });
    }
  }, [items.length, navigate, pedidoCompletado]);

  if (items.length === 0 && !pedidoCompletado) {
    return null;
  }

  const handleValidarCupon = async () => {
    if (!cupon) return;
    try {
      const res = await fetch('/api/cupones/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: cupon })
      });
      const data = await res.json();
      if (res.ok) {
        setDescuento(data.descuento);
        toast.success(`Cupón aplicado: ${data.descuento}% de descuento`);
      } else {
        toast.error(data.error);
        setDescuento(0);
      }
    } catch (error) {
      toast.error('Error al validar cupón');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.aceptaTerminos) {
      toast.error('Debes aceptar los términos y condiciones');
      return;
    }

    setLoading(true);

    const createLocalOrder = (errorMessage?: string) => {
      const localPedido = {
        id: `LOCAL-${Date.now()}`,
        nombre: formData.nombre,
        email: formData.email,
        telefono: formData.telefono,
        metodoPago: formData.metodoPago,
        montoTotal: totalFinal,
        estado: 'PENDIENTE',
        detalles: items.map((item) => ({
          cantidad: item.cantidad,
          precio: item.precio,
          producto: { nombre: item.nombre },
        })),
      };

      const localPayload = { pedido: localPedido, createdAt: new Date().toISOString() };
      setPedidoCompletado(localPayload);
      const normalized = normalizeOrderPayload(localPayload);
      if (normalized) saveStoredOrder(normalized);
      clearCart();
      toast.success(errorMessage || 'Pedido generado para validacion por WhatsApp');
      window.open(generateOrderWhatsAppUrl(localPedido.id, localPedido.nombre, localPedido.montoTotal), '_blank');
    };

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formData.nombre,
          apellidos: formData.apellidos,
          email: formData.email,
          telefono: formData.telefono,
          direccion: formData.direccion,
          pais: formData.pais,
          departamento: formData.departamento,
          metodoPago: formData.metodoPago,
          cuponCodigo: cupon || undefined,
          items: items.map(i => ({ productoId: i.productoId, cantidad: i.cantidad }))
        })
      });

      const data = await res.json();

      if (res.ok) {
        if (formData.metodoPago === 'yape' || formData.metodoPago === 'plin') {
          setCreatedPedidoData(data);
          setIsYapeModalOpen(true);
        } else {
          setPedidoCompletado(data);
          const normalized = normalizeOrderPayload(data);
          if (normalized) saveStoredOrder(normalized);
          clearCart();
          toast.success('¡Pedido procesado con éxito!');
        }
      } else {
        createLocalOrder(data.error || 'No se pudo registrar en la API, pero generamos el pedido por WhatsApp');
      }
    } catch (error) {
      createLocalOrder('Sin conexion con la API. Generamos el pedido por WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  const handleYapeSuccess = (comprobanteUrl: string) => {
    setIsYapeModalOpen(false);
    const updatedData = {
      ...createdPedidoData,
      pedido: { ...createdPedidoData.pedido, estado: 'VALIDANDO', comprobanteUrl }
    };
    setPedidoCompletado(updatedData);
    const normalized = normalizeOrderPayload(updatedData);
    if (normalized) saveStoredOrder(normalized);
    clearCart();
    toast.success('Comprobante subido con éxito');
    
    const whatsappUrl = generateOrderWhatsAppUrl(
      createdPedidoData.pedido.id.substring(0,8), 
      createdPedidoData.pedido.nombre, 
      createdPedidoData.pedido.montoTotal, 
      comprobanteUrl
    );
    window.open(whatsappUrl, '_blank');
  };

  const totalFinal = getTotal() * (1 - descuento / 100);

  if (pedidoCompletado) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="bg-[#1a1b23] rounded-3xl p-12 border border-green-500/30">
          <CheckCircle2 className="w-24 h-24 text-green-500 mx-auto mb-6" />
          <h1 className="text-4xl font-bold text-white mb-4">¡Gracias por tu compra!</h1>
          <p className="text-gray-400 mb-8 text-lg">Tu pedido ha sido procesado correctamente. Hemos enviado los detalles a <strong>{formData.email}</strong>.</p>
          
          <div className="bg-[#0f1115] rounded-2xl p-6 text-left mb-8 border border-white/5">
            <h3 className="text-xl font-bold text-white mb-4 border-b border-white/10 pb-4">Detalles del Pedido</h3>
            {(pedidoCompletado.pedido.estado === 'PENDIENTE' || pedidoCompletado.pedido.estado === 'VALIDANDO') && (
               <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 p-4 rounded-xl mb-4 text-sm">
                 Tu pago está siendo validado manualmente. Una vez confirmado, te enviaremos las licencias por WhatsApp.
               </div>
            )}
            <div className="space-y-3">
              {pedidoCompletado.pedido.detalles?.map((detalle: any, idx: number) => (
                <div key={idx} className="bg-gray-800/50 p-4 rounded-xl flex justify-between items-center border border-white/5">
                  <span className="text-white">{detalle.producto.nombre} x{detalle.cantidad}</span>
                  <span className="text-cyan-400 font-mono text-lg">{formatPrice(detalle.precio * detalle.cantidad)}</span>
                </div>
              ))}
            </div>
          </div>
          
          {(pedidoCompletado.pedido.estado === 'VALIDANDO' || pedidoCompletado.pedido.estado === 'PENDIENTE') && (
            <a 
              href={generateOrderWhatsAppUrl(pedidoCompletado.pedido.id.substring(0,8), pedidoCompletado.pedido.nombre, pedidoCompletado.pedido.montoTotal, pedidoCompletado.pedido.comprobanteUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-4 px-8 rounded-xl transition-colors mb-4 w-full max-w-md mx-auto"
            >
              <MessageCircle className="w-6 h-6" />
              Notificar por WhatsApp
            </a>
          )}

          <button onClick={() => navigate('/')} className="bg-cyan-500 hover:bg-cyan-400 text-[#0f1115] font-bold py-3 px-8 rounded-xl transition-colors">
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <YapeModal 
        isOpen={isYapeModalOpen}
        onClose={() => {
          setIsYapeModalOpen(false);
          setPedidoCompletado(createdPedidoData);
          const normalized = normalizeOrderPayload(createdPedidoData);
          if (normalized) saveStoredOrder(normalized);
          clearCart();
        }}
        total={totalFinal}
        pedidoId={createdPedidoData?.pedido?.id || ''}
        clienteNombre={formData.nombre}
        metodoPago={formData.metodoPago}
        onSuccess={handleYapeSuccess}
      />
      <div className="mb-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-300">Checkout seguro</p>
        <h1 className="text-3xl font-black text-white md:text-5xl">Finalizar compra</h1>
        <p className="mt-3 text-gray-400">Completa tus datos para recibir la licencia digital y soporte de activacion.</p>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-8">
        {/* COLUMNA IZQUIERDA (FORMULARIO) */}
        <div className="lg:w-2/3">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* 1. Información del cliente */}
            <div className="bg-[#1a1b23] rounded-2xl p-6 md:p-8 border border-white/5">
              <h2 className="text-xl font-bold text-white mb-6">1. Información del cliente</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Correo electrónico *</label>
                  <input 
                    type="email" 
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-[#0f1115] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.crearCuenta}
                    onChange={e => setFormData({...formData, crearCuenta: e.target.checked})}
                    className="w-4 h-4 rounded border-white/10 bg-[#0f1115] text-cyan-500 focus:ring-cyan-500 focus:ring-offset-[#1a1b23]"
                  />
                  <span className="text-sm text-gray-300">¿Crear una cuenta?</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Nombre *</label>
                    <input 
                      type="text" 
                      required
                      autoComplete="given-name"
                      value={formData.nombre}
                      onChange={e => setFormData({...formData, nombre: e.target.value})}
                      className="w-full bg-[#0f1115] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Apellidos *</label>
                    <input 
                      type="text" 
                      required
                      autoComplete="family-name"
                      value={formData.apellidos}
                      onChange={e => setFormData({...formData, apellidos: e.target.value})}
                      className="w-full bg-[#0f1115] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Teléfono *</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-white/10 bg-[#0f1115] text-gray-400 sm:text-sm">
                      +51
                    </span>
                    <input 
                      type="tel" 
                      required
                      autoComplete="tel"
                      value={formData.telefono}
                      onChange={e => setFormData({...formData, telefono: e.target.value})}
                      className="flex-1 min-w-0 block w-full px-4 py-3 rounded-none rounded-r-xl bg-[#0f1115] border border-white/10 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                      placeholder="999 999 999"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Dirección de facturación */}
            <div className="bg-[#1a1b23] rounded-2xl p-6 md:p-8 border border-white/5">
              <h2 className="text-xl font-bold text-white mb-6">2. Dirección de facturación</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Dirección de la calle</label>
                  <input 
                    type="text" 
                    autoComplete="street-address"
                    value={formData.direccion}
                    onChange={e => setFormData({...formData, direccion: e.target.value})}
                    placeholder="Número de la casa y nombre de la calle"
                    className="w-full bg-[#0f1115] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">País / Región *</label>
                    <input 
                      type="text" 
                      disabled
                      value={formData.pais}
                      className="w-full bg-[#0f1115] border border-white/10 rounded-xl px-4 py-3 text-gray-500 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Departamento *</label>
                    <select 
                      required
                      value={formData.departamento}
                      onChange={e => setFormData({...formData, departamento: e.target.value})}
                      className="w-full bg-[#0f1115] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors appearance-none"
                    >
                      <option value="">Selecciona una opción...</option>
                      <option value="Lima">Lima</option>
                      <option value="Arequipa">Arequipa</option>
                      <option value="Cusco">Cusco</option>
                      <option value="Piura">Piura</option>
                      <option value="La Libertad">La Libertad</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Resumen del pedido */}
            <div className="bg-[#1a1b23] rounded-2xl p-6 md:p-8 border border-white/5">
              <h2 className="text-xl font-bold text-white mb-6">3. Tu pedido</h2>
              
              <div className="border border-white/10 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-[#0f1115] text-gray-400 text-sm">
                    <tr>
                      <th className="px-4 py-3 font-medium">Producto</th>
                      <th className="px-4 py-3 font-medium text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {items.map(item => (
                      <tr key={item.productoId}>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <CartProductVisual imagen={item.imagen} nombre={item.nombre} className="h-10 w-10 shrink-0" />
                            <div>
                              <p className="text-sm text-white font-medium">{item.nombre}</p>
                              <p className="text-xs text-gray-400">× {item.cantidad}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right text-white font-medium">
                          {formatPrice(item.precio * item.cantidad)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-[#0f1115] text-sm">
                    <tr>
                      <td className="px-4 py-3 text-gray-400 font-medium">Subtotal</td>
                      <td className="px-4 py-3 text-right text-white font-medium">{formatPrice(getTotal())}</td>
                    </tr>
                    {descuento > 0 && (
                      <tr>
                        <td className="px-4 py-3 text-green-400 font-medium">Descuento ({descuento}%)</td>
                        <td className="px-4 py-3 text-right text-green-400 font-medium">-{formatPrice(getTotal() * (descuento / 100))}</td>
                      </tr>
                    )}
                    <tr className="border-t border-white/10">
                      <td className="px-4 py-4 text-white font-bold text-lg">Total</td>
                      <td className="px-4 py-4 text-right text-cyan-400 font-bold text-xl">{formatPrice(totalFinal)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* 4. Cupón */}
            <div className="bg-[#1a1b23] rounded-2xl p-6 md:p-8 border border-white/5">
              <button 
                type="button"
                onClick={() => setMostrarCupon(!mostrarCupon)}
                className="text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-2 transition-colors"
              >
                ¿Tienes un cupón? Haz clic aquí para introducir tu código
              </button>
              
              {mostrarCupon && (
                <div className="mt-4 flex gap-2">
                  <input 
                    type="text" 
                    value={cupon}
                    onChange={e => setCupon(e.target.value.toUpperCase())}
                    placeholder="Código de cupón" 
                    className="flex-grow bg-[#0f1115] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                  <button 
                    onClick={handleValidarCupon} 
                    type="button" 
                    className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                  >
                    Aplicar
                  </button>
                </div>
              )}
            </div>

            {/* 5. Métodos de pago */}
            <div className="bg-[#1a1b23] rounded-2xl p-6 md:p-8 border border-white/5">
              <h2 className="text-xl font-bold text-white mb-6">5. Pago</h2>
              
              <div className="space-y-3 mb-8">
                <label className={`block cursor-pointer rounded-xl p-4 border-2 transition-all ${formData.metodoPago === 'yape' ? 'border-cyan-500 bg-cyan-500/5' : 'border-white/10 bg-[#0f1115] hover:border-white/20'}`}>
                  <div className="flex items-center gap-4">
                    <input type="radio" name="pago" value="yape" checked={formData.metodoPago === 'yape'} onChange={e => setFormData({...formData, metodoPago: e.target.value})} className="hidden" />
                    <div className="w-10 h-10 bg-[#742284] rounded-lg flex items-center justify-center text-white font-bold shrink-0">Y</div>
                    <div className="flex-grow">
                      <div className="font-bold text-white">Yape</div>
                    </div>
                  </div>
                  {formData.metodoPago === 'yape' && (
                    <div className="mt-4 pl-14 text-sm text-gray-400">
                      <p className="mb-3">Realiza el pago al número: <strong>948 833 385</strong> a nombre de FAV Tech.</p>
                    </div>
                  )}
                </label>
                
                <label className={`block cursor-pointer rounded-xl p-4 border-2 transition-all ${formData.metodoPago === 'plin' ? 'border-cyan-500 bg-cyan-500/5' : 'border-white/10 bg-[#0f1115] hover:border-white/20'}`}>
                  <div className="flex items-center gap-4">
                    <input type="radio" name="pago" value="plin" checked={formData.metodoPago === 'plin'} onChange={e => setFormData({...formData, metodoPago: e.target.value})} className="hidden" />
                    <div className="w-10 h-10 bg-[#00D8FF] rounded-lg flex items-center justify-center text-[#0f1115] font-bold shrink-0">P</div>
                    <div className="flex-grow">
                      <div className="font-bold text-white">Plin</div>
                    </div>
                  </div>
                  {formData.metodoPago === 'plin' && (
                    <div className="mt-4 pl-14 text-sm text-gray-400">
                      <p className="mb-3">Realiza el pago al número: <strong>948 833 385</strong> a nombre de FAV Tech.</p>
                    </div>
                  )}
                </label>

                <label className={`block cursor-pointer rounded-xl p-4 border-2 transition-all ${formData.metodoPago === 'mercadopago' ? 'border-cyan-500 bg-cyan-500/5' : 'border-white/10 bg-[#0f1115] hover:border-white/20'}`}>
                  <div className="flex items-center gap-4">
                    <input type="radio" name="pago" value="mercadopago" checked={formData.metodoPago === 'mercadopago'} onChange={e => setFormData({...formData, metodoPago: e.target.value})} className="hidden" />
                    <div className="w-10 h-10 bg-[#009EE3] rounded-lg flex items-center justify-center text-white shrink-0"><CreditCard className="w-6 h-6" /></div>
                    <div className="flex-grow">
                      <div className="font-bold text-white">Tarjetas de Débito / Crédito</div>
                    </div>
                  </div>
                  {formData.metodoPago === 'mercadopago' && (
                    <div className="mt-4 pl-14 text-sm text-gray-400">
                      Serás redirigido a MercadoPago para completar tu compra de forma segura.
                    </div>
                  )}
                </label>

                <label className={`block cursor-pointer rounded-xl p-4 border-2 transition-all ${formData.metodoPago === 'paypal' ? 'border-cyan-500 bg-cyan-500/5' : 'border-white/10 bg-[#0f1115] hover:border-white/20'}`}>
                  <div className="flex items-center gap-4">
                    <input type="radio" name="pago" value="paypal" checked={formData.metodoPago === 'paypal'} onChange={e => setFormData({...formData, metodoPago: e.target.value})} className="hidden" />
                    <div className="w-10 h-10 bg-[#003087] rounded-lg flex items-center justify-center text-white font-bold shrink-0">PP</div>
                    <div className="flex-grow">
                      <div className="font-bold text-white">PayPal</div>
                    </div>
                  </div>
                  {formData.metodoPago === 'paypal' && (
                    <div className="mt-4 pl-14 text-sm text-gray-400">
                      Paga con tu cuenta de PayPal. Las licencias se enviarán instantáneamente.
                    </div>
                  )}
                </label>
              </div>

              {/* 6. Checkbox obligatorio */}
              <div className="mb-8">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="mt-1">
                    <input 
                      type="checkbox" 
                      required
                      checked={formData.aceptaTerminos}
                      onChange={e => setFormData({...formData, aceptaTerminos: e.target.checked})}
                      className="w-5 h-5 rounded border-white/20 bg-[#0f1115] text-cyan-500 focus:ring-cyan-500 focus:ring-offset-[#1a1b23] transition-colors"
                    />
                  </div>
                  <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
                    He leído y estoy de acuerdo con los <a href="#" className="text-cyan-400 hover:underline">términos y condiciones</a> de la web. *
                  </span>
                </label>
              </div>

              {/* 7. Botón grande */}
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-[#0f1115] font-bold py-5 rounded-xl transition-all disabled:opacity-50 flex justify-center items-center gap-2 text-xl shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40"
              >
                {loading ? 'Procesando...' : `Realizar pedido ${formatPrice(totalFinal)}`}
              </button>
            </div>
          </form>
        </div>
        
        {/* 🟣 COLUMNA DERECHA (CONFIANZA) */}
        <div className="lg:w-1/3 space-y-6">
          
          {/* Caja "Compra con confianza" */}
          <div className="bg-[#1a1b23] rounded-2xl p-6 border border-white/5">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              Compra con confianza
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-gray-300">
                <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                <div>
                  <strong className="block text-white">Garantía 100%</strong>
                  Licencias originales y permanentes.
                </div>
              </li>
              <li className="flex items-start gap-3 text-sm text-gray-300">
                <Clock className="w-5 h-5 text-cyan-400 shrink-0" />
                <div>
                  <strong className="block text-white">Soporte 24/7</strong>
                  Te ayudamos en la instalación en cualquier momento.
                </div>
              </li>
              <li className="flex items-start gap-3 text-sm text-gray-300">
                <Lock className="w-5 h-5 text-purple-400 shrink-0" />
                <div>
                  <strong className="block text-white">Transacciones seguras</strong>
                  Tus datos están encriptados y protegidos.
                </div>
              </li>
            </ul>
          </div>

          {/* Testimonios */}
          <div className="bg-[#1a1b23] rounded-2xl p-6 border border-white/5">
            <h3 className="text-lg font-bold text-white mb-4">Lo que dicen nuestros clientes</h3>
            <div className="space-y-4">
              <div className="bg-[#0f1115] p-4 rounded-xl border border-white/5">
                <div className="flex text-yellow-400 mb-2">
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                </div>
                <p className="text-sm text-gray-300 italic mb-2">"Excelente servicio. La key de Windows 11 me llegó al instante y funcionó a la primera. Recomendado."</p>
                <p className="text-xs text-gray-500 font-medium">— Carlos Mendoza</p>
              </div>
              <div className="bg-[#0f1115] p-4 rounded-xl border border-white/5">
                <div className="flex text-yellow-400 mb-2">
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                </div>
                <p className="text-sm text-gray-300 italic mb-2">"Compré Office 365, tuve una duda con la instalación y me respondieron por WhatsApp en 5 minutos."</p>
                <p className="text-xs text-gray-500 font-medium">— Ana Torres</p>
              </div>
            </div>
          </div>

          {/* Badge de garantía */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-white/10 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-transparent"></div>
            <ShieldCheck className="w-12 h-12 text-cyan-400 mx-auto mb-3 relative z-10" />
            <h4 className="text-white font-bold text-lg mb-1 relative z-10">Garantía de Activación</h4>
            <p className="text-xs text-gray-400 relative z-10">Si tu licencia no funciona, te la cambiamos o devolvemos tu dinero.</p>
          </div>

        </div>
      </div>
    </div>
  );
}
