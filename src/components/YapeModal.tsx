import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, UploadCloud, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import type { ChangeEvent, DragEvent } from 'react';
import { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { formatPrice } from '../lib/utils';

interface YapeModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  pedidoId: string;
  clienteNombre: string;
  metodoPago?: string;
  onSuccess: (comprobanteUrl: string) => void;
}

export default function YapeModal({ isOpen, onClose, total, pedidoId, clienteNombre, metodoPago = 'yape', onSuccess }: YapeModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copiado al portapapeles`);
  };

  const validateFile = (selectedFile: File) => {
    setError(null);
    
    // Validar tamaño (5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('El archivo excede el límite de 5MB.');
      return false;
    }

    // Validar tipo
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Solo se permiten imágenes (JPEG, PNG, WEBP).');
      return false;
    }

    return true;
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (validateFile(selectedFile)) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setFile(null);
      setPreview(null);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) return;

    if (validateFile(droppedFile)) {
      setFile(droppedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(droppedFile);
    } else {
      setFile(null);
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!preview) {
      setError('Por favor, sube una captura de pantalla.');
      return;
    }

    setIsUploading(true);
    try {
      const res = await fetch(`/api/pedidos/${pedidoId}/comprobante`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comprobanteUrl: preview })
      });

      if (!res.ok) throw new Error('Error al subir comprobante');
      
      onSuccess(preview);
    } catch (err) {
      toast.error('Hubo un problema al subir el comprobante.');
      setIsUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-4xl bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
          >
            {/* Botón Cerrar (Móvil) */}
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-black/50 rounded-full md:hidden z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Lado Izquierdo: QR */}
            <div className="w-full md:w-2/5 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/10 relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-purple-500"></div>
              
              <h3 className="text-2xl font-bold text-white mb-2">Pago con {metodoPago === 'plin' ? 'Plin' : 'Yape'}</h3>
              <p className="text-gray-400 text-sm text-center mb-8">Escanea el código QR desde tu app para realizar el pago.</p>
              
              <div className="bg-white p-4 rounded-xl shadow-lg mb-6 relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                <img 
                  src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=948833385&margin=10" 
                  alt={`QR ${metodoPago === 'plin' ? 'Plin' : 'Yape'}`} 
                  className="w-48 h-48 object-contain relative rounded-lg"
                />
              </div>

              <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 px-4 py-2 rounded-full">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span className="text-cyan-400 font-medium text-sm">Titular: Fran Vasquez</span>
              </div>
            </div>

            {/* Lado Derecho: Detalles y Dropzone */}
            <div className="w-full md:w-3/5 p-8 flex flex-col relative">
              {/* Botón Cerrar (Desktop) */}
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hidden md:block transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h4 className="text-lg font-semibold text-white mb-6">Detalles del Pago</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1 uppercase tracking-wider">Número {metodoPago === 'plin' ? 'Plin' : 'Yape'}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-white">948 833 385</span>
                    <button 
                      onClick={() => handleCopy('948833385', 'Número')}
                      className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                      title="Copiar número"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1 uppercase tracking-wider">Monto Total</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-cyan-400">{formatPrice(total)}</span>
                    <button 
                      onClick={() => handleCopy(total.toString(), 'Monto')}
                      className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                      title="Copiar monto"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <h4 className="text-lg font-semibold text-white mb-4">Sube tu comprobante</h4>
              
              {/* Dropzone */}
              <div 
                className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 transition-colors relative overflow-hidden ${
                  error ? 'border-red-500/50 bg-red-500/5' : 
                  preview ? 'border-cyan-500/50 bg-cyan-500/5' : 
                  'border-white/20 hover:border-white/40 bg-white/5'
                }`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => !preview && fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/jpeg, image/png, image/webp" 
                  className="hidden" 
                />
                
                {preview ? (
                  <div className="absolute inset-0 w-full h-full p-2">
                    <div className="relative w-full h-full rounded-lg overflow-hidden group">
                      <img src={preview} alt="Comprobante" className="w-full h-full object-contain bg-black/50" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setFile(null); setPreview(null); setError(null); }}
                          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium flex items-center gap-2"
                        >
                          <X className="w-4 h-4" /> Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                      <UploadCloud className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-white font-medium mb-1">Haz clic o arrastra tu imagen aquí</p>
                    <p className="text-gray-400 text-sm text-center">Solo JPG, PNG o WEBP. Máximo 5MB.</p>
                  </>
                )}
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                onClick={handleUpload}
                disabled={!preview || isUploading}
                className="mt-6 w-full py-4 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Enviando comprobante...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Confirmar Pago
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
