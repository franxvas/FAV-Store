import type { FormEvent, ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  BarChart3,
  Edit3,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  Save,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { defaultTags, defaultTrustBadges, getLocalImageUrlByKey, localImageOptions, productCategories } from '../../data/catalogConfig';
import { getProducts, removeProduct, saveProduct } from '../../lib/products';
import { slugify } from '../../lib/slug';
import { getUsers, updateUserRole } from '../../lib/users';
import { formatPrice } from '../../lib/utils';
import type { Product, ProductFormValues, UserProfile, UserRole } from '../../types/product';

const emptyProduct: ProductFormValues = {
  name: '',
  slug: '',
  category: 'Microsoft Office',
  brand: '',
  price: 0,
  oldPrice: 0,
  stock: 1,
  shortDescription: '',
  longDescription: '',
  imageUrl: '',
  localImageKey: '',
  tags: ['Clave digital', 'Entrega inmediata'],
  duration: 'Permanente',
  devices: '1PC',
  licenseType: 'Clave digital',
  region: 'Global',
  trustBadges: ['100% Original', 'Entrega inmediata', 'Soporte 24/7'],
  rating: 4.7,
  reviewCount: 0,
  relatedProductIds: [],
  featured: true,
  active: true,
  immediateDelivery: true,
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'users'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormValues>(emptyProduct);
  const [customTag, setCustomTag] = useState('');
  const [loading, setLoading] = useState(true);
  const { logout, profile } = useAuth();
  const navigate = useNavigate();

  const stats = useMemo(() => ({
    activeProducts: products.filter((product) => product.active).length,
    featuredProducts: products.filter((product) => product.featured).length,
    stock: products.reduce((total, product) => total + Number(product.stock || 0), 0),
    users: users.length,
  }), [products, users]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [productList, userList] = await Promise.all([
        getProducts({ onlyActive: false }),
        getUsers(),
      ]);
      setProducts(productList);
      setUsers(userList);
    } catch (error: any) {
      toast.error(error.message || 'No se pudo cargar el dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyProduct);
    setCustomTag('');
  };

  const editProduct = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      slug: product.slug,
      category: product.category,
      brand: product.brand,
      price: product.price,
      oldPrice: product.oldPrice || 0,
      stock: product.stock,
      shortDescription: product.shortDescription,
      longDescription: product.longDescription,
      imageUrl: product.imageUrl,
      localImageKey: product.localImageKey || '',
      tags: product.tags || [],
      duration: product.duration || '',
      devices: product.devices || '',
      licenseType: product.licenseType || '',
      region: product.region || '',
      trustBadges: product.trustBadges || [],
      rating: product.rating || 0,
      reviewCount: product.reviewCount || 0,
      relatedProductIds: product.relatedProductIds || [],
      featured: Boolean(product.featured),
      active: Boolean(product.active),
      immediateDelivery: Boolean(product.immediateDelivery),
    });
    setActiveTab('products');
  };

  const updateForm = (key: keyof ProductFormValues, value: any) => {
    setForm((current) => ({
      ...current,
      [key]: value,
      ...(key === 'name' ? { slug: slugify(value) } : {}),
    }));
  };

  const toggleArrayValue = (key: 'tags' | 'trustBadges' | 'relatedProductIds', value: string) => {
    setForm((current) => {
      const values = new Set(current[key] || []);
      values.has(value) ? values.delete(value) : values.add(value);
      return { ...current, [key]: Array.from(values) };
    });
  };

  const selectLocalImage = (key: string) => {
    const selected = localImageOptions.find((image) => image.key === key);
    updateForm('localImageKey', key);
    updateForm('imageUrl', selected?.url || '');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!form.imageUrl) {
      toast.error('Selecciona una imagen local o pega una URL de imgbb.');
      return;
    }

    try {
      await saveProduct({
        ...form,
        rating: Math.min(5, Math.max(0, Number(form.rating || 0))),
        reviewCount: Math.max(0, Number(form.reviewCount || 0)),
      }, editingId || undefined);
      toast.success(editingId ? 'Producto actualizado' : 'Producto creado');
      resetForm();
      loadData();
    } catch (error: any) {
      toast.error(error.message || 'No se pudo guardar el producto');
    }
  };

  const handleRoleChange = async (user: UserProfile, role: UserRole) => {
    if (user.uid === profile?.uid && role !== 'admin') {
      toast.error('No puedes quitarte tu propio rol admin desde este panel.');
      return;
    }

    try {
      await updateUserRole(user.uid, role);
      toast.success('Rol actualizado');
      loadData();
    } catch (error: any) {
      toast.error(error.message || 'No se pudo actualizar el rol');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin');
  };

  if (loading) {
    return <div className="min-h-screen bg-[#060b13] flex items-center justify-center text-white">Cargando dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-[#060b13] text-white md:flex">
      <aside className="border-r border-white/10 bg-[#07111f] p-4 md:w-72">
        <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <h1 className="text-xl font-black">FAV Tech Admin</h1>
          <p className="mt-1 text-sm text-slate-400">{profile?.email}</p>
          <span className="mt-3 inline-flex rounded-full bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-300">admin</span>
        </div>
        <nav className="grid gap-2">
          {[
            { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
            { id: 'products', label: 'Productos', icon: Package },
            { id: 'users', label: 'Usuarios y roles', icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${activeTab === item.id ? 'bg-cyan-300/10 text-cyan-200' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
          <button onClick={handleLogout} className="mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-300 transition hover:bg-red-400/10">
            <LogOut className="h-5 w-5" />
            Cerrar sesion
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-4 md:p-8">
        {activeTab === 'dashboard' && (
          <section>
            <h2 className="mb-6 text-3xl font-black">Resumen general</h2>
            <div className="grid gap-4 md:grid-cols-4">
              {[
                { label: 'Productos activos', value: stats.activeProducts, icon: Package },
                { label: 'Destacados', value: stats.featuredProducts, icon: ShieldCheck },
                { label: 'Stock total', value: stats.stock, icon: BarChart3 },
                { label: 'Usuarios', value: stats.users, icon: Users },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                    <Icon className="mb-4 h-6 w-6 text-cyan-300" />
                    <p className="text-sm text-slate-400">{item.label}</p>
                    <p className="mt-2 text-3xl font-black">{item.value}</p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'products' && (
          <section className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-black">Productos</h2>
                  <p className="mt-1 text-sm text-slate-400">Crea y edita licencias digitales para catalogo, detalle y carrito.</p>
                </div>
                <button onClick={resetForm} className="rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-cyan-300 hover:bg-white/5">
                  Nuevo
                </button>
              </div>
              <div className="grid gap-3">
                {products.map((product) => (
                  <article key={product.id} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:flex-row sm:items-center">
                    <img src={getLocalImageUrlByKey(product.localImageKey) || product.imageUrl} alt={product.name} className="h-20 w-20 rounded-xl bg-white object-contain p-2" />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold">{product.name}</h3>
                        {product.featured && <span className="rounded-full bg-cyan-300/10 px-2 py-1 text-xs font-bold text-cyan-300">Destacado</span>}
                        {!product.active && <span className="rounded-full bg-red-400/10 px-2 py-1 text-xs font-bold text-red-300">Inactivo</span>}
                      </div>
                      <p className="mt-1 text-sm text-slate-400">{product.category} · {product.brand} · Stock {product.stock}</p>
                      <p className="mt-1 font-black text-cyan-300">{formatPrice(product.price)}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => editProduct(product)} className="rounded-xl border border-white/10 p-3 text-slate-300 hover:bg-white/5" aria-label="Editar producto">
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm(`Eliminar ${product.name}?`)) {
                            await removeProduct(product.id);
                            toast.success('Producto eliminado');
                            loadData();
                          }
                        }}
                        className="rounded-xl border border-red-400/20 p-3 text-red-300 hover:bg-red-400/10"
                        aria-label="Eliminar producto"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <h3 className="mb-5 text-xl font-black">{editingId ? 'Editar producto' : 'Nuevo producto'}</h3>
              <div className="grid gap-4">
                <Field label="Nombre"><input required value={form.name} onChange={(e) => updateForm('name', e.target.value)} className={inputClass} /></Field>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Categoria">
                    <select value={form.category} onChange={(e) => updateForm('category', e.target.value)} className={inputClass}>
                      {productCategories.map((category) => <option key={category.id}>{category.label}</option>)}
                      <option>Otros</option>
                    </select>
                  </Field>
                  <Field label="Marca"><input value={form.brand} onChange={(e) => updateForm('brand', e.target.value)} className={inputClass} /></Field>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <Field label="Precio actual"><input type="number" min="0" step="0.01" value={form.price} onChange={(e) => updateForm('price', e.target.value)} className={inputClass} /></Field>
                  <Field label="Precio anterior"><input type="number" min="0" step="0.01" value={form.oldPrice || 0} onChange={(e) => updateForm('oldPrice', e.target.value)} className={inputClass} /></Field>
                  <Field label="Stock"><input type="number" min="0" value={form.stock} onChange={(e) => updateForm('stock', e.target.value)} className={inputClass} /></Field>
                </div>
                <Field label="Descripcion corta"><input value={form.shortDescription} onChange={(e) => updateForm('shortDescription', e.target.value)} className={inputClass} /></Field>
                <Field label="Descripcion larga"><textarea rows={4} value={form.longDescription} onChange={(e) => updateForm('longDescription', e.target.value)} className={inputClass} /></Field>

                <div className="rounded-xl border border-white/10 bg-[#07111f] p-4">
                  <div className="mb-3 flex items-center gap-2 font-bold"><ImageIcon className="h-4 w-4 text-cyan-300" /> Imagen</div>
                  <p className="mb-3 text-xs text-slate-400">Recomendado: PNG o WebP, fondo transparente o blanco, minimo 800x800 px, ideal 1000x1000 px.</p>
                  <select value={form.localImageKey} onChange={(e) => selectLocalImage(e.target.value)} className={inputClass}>
                    <option value="">Seleccionar imagen local existente</option>
                    {localImageOptions.map((image) => <option key={image.key} value={image.key}>{image.label}</option>)}
                  </select>
                  <input value={form.imageUrl} onChange={(e) => updateForm('imageUrl', e.target.value)} placeholder="O pega una URL de imgbb https://i.ibb.co/..." className={`${inputClass} mt-3`} />
                  {form.imageUrl && <img src={form.imageUrl} alt="Preview producto" className="mt-4 h-36 w-36 rounded-xl bg-white object-contain p-3" />}
                </div>

                <div className="grid gap-4 md:grid-cols-4">
                  <Field label="Duracion"><input value={form.duration} onChange={(e) => updateForm('duration', e.target.value)} className={inputClass} /></Field>
                  <Field label="Dispositivos"><input value={form.devices} onChange={(e) => updateForm('devices', e.target.value)} className={inputClass} /></Field>
                  <Field label="Tipo licencia"><input value={form.licenseType} onChange={(e) => updateForm('licenseType', e.target.value)} className={inputClass} /></Field>
                  <Field label="Region"><input value={form.region} onChange={(e) => updateForm('region', e.target.value)} className={inputClass} /></Field>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Rating 0-5"><input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => updateForm('rating', e.target.value)} className={inputClass} /></Field>
                  <Field label="Resenas verificadas"><input type="number" min="0" value={form.reviewCount} onChange={(e) => updateForm('reviewCount', e.target.value)} className={inputClass} /></Field>
                </div>

                <ChoiceGroup title="Etiquetas visibles" values={defaultTags} selected={form.tags} onToggle={(value) => toggleArrayValue('tags', value)} />
                <div className="flex gap-2">
                  <input value={customTag} onChange={(e) => setCustomTag(e.target.value)} placeholder="Crear etiqueta nueva" className={inputClass} />
                  <button type="button" onClick={() => { if (customTag.trim()) { toggleArrayValue('tags', customTag.trim()); setCustomTag(''); } }} className="rounded-xl bg-white/10 px-4 font-bold hover:bg-white/20">Agregar</button>
                </div>
                <ChoiceGroup title="Badges de confianza" values={defaultTrustBadges} selected={form.trustBadges} onToggle={(value) => toggleArrayValue('trustBadges', value)} />
                <ChoiceGroup title="Productos relacionados manuales" values={products.filter((item) => item.id !== editingId).map((item) => item.id)} labels={Object.fromEntries(products.map((item) => [item.id, item.name]))} selected={form.relatedProductIds} onToggle={(value) => toggleArrayValue('relatedProductIds', value)} />

                <div className="grid gap-3 md:grid-cols-3">
                  <Toggle label="Activo" checked={form.active} onChange={(value) => updateForm('active', value)} />
                  <Toggle label="Destacado" checked={form.featured} onChange={(value) => updateForm('featured', value)} />
                  <Toggle label="Entrega inmediata" checked={form.immediateDelivery} onChange={(value) => updateForm('immediateDelivery', value)} />
                </div>

                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-black text-slate-950 hover:bg-cyan-300">
                  <Save className="h-4 w-4" />
                  Guardar producto
                </button>
              </div>
            </form>
          </section>
        )}

        {activeTab === 'users' && (
          <section>
            <h2 className="mb-6 text-3xl font-black">Usuarios y roles</h2>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-[#07111f] text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Usuario</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Rol</th>
                    <th className="px-5 py-4">Creado</th>
                    <th className="px-5 py-4">Accion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {users.map((user) => (
                    <tr key={user.uid}>
                      <td className="px-5 py-4 font-semibold">{user.displayName || 'Sin nombre'}</td>
                      <td className="px-5 py-4 text-slate-400">{user.email}</td>
                      <td className="px-5 py-4"><span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-300">{user.role}</span></td>
                      <td className="px-5 py-4 text-slate-400">{formatFirebaseDate(user.createdAt)}</td>
                      <td className="px-5 py-4">
                        <select value={user.role} onChange={(e) => handleRoleChange(user, e.target.value as UserRole)} className={inputClass}>
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

const inputClass = 'w-full rounded-xl border border-white/10 bg-[#0b1422] px-4 py-3 text-white outline-none transition focus:border-cyan-300';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-2 text-sm font-semibold text-slate-300"><span>{label}</span>{children}</label>;
}

function ChoiceGroup({ title, values, labels, selected, onToggle }: { title: string; values: string[]; labels?: Record<string, string>; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <div>
      <p className="mb-2 text-sm font-bold text-slate-300">{title}</p>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <button key={value} type="button" onClick={() => onToggle(value)} className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${selected.includes(value) ? 'border-cyan-300/30 bg-cyan-300/10 text-cyan-200' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'}`}>
            {labels?.[value] || value}
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0b1422] px-4 py-3 text-sm font-semibold text-slate-300">
      {label}
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-cyan-400" />
    </label>
  );
}

function formatFirebaseDate(value: unknown) {
  if (!value) return 'Sin fecha';
  if (typeof value === 'object' && value && 'toDate' in value && typeof (value as any).toDate === 'function') {
    return (value as any).toDate().toLocaleDateString('es-PE');
  }
  return 'Registrado';
}
