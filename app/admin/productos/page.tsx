"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Pencil, Trash2, Plus, Search, Package } from "lucide-react";
import { store } from "@/lib/store";
import { User, Product } from "@/lib/data";
import Navbar from "@/components/Navbar";

const CATEGORIAS = ["Categoría 1", "Categoría 2", "Categoría 3", "Categoría 4"];

const emptyForm = () => ({
  code: "", name: "", category: "Categoría 1", price: 0, stock: 0, emoji: "📦",
  image: `https://picsum.photos/seed/${Date.now()}/300/300`, description: "",
});

export default function ProductosPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("Todos");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const u = store.getCurrentUser();
    if (!u || u.role !== "admin") { router.push("/"); return; }
    setUser(u);
    store.getProducts().then(setProducts);
  }, [router]);

  const refresh = () => store.getProducts().then(setProducts);

  const openNew = () => { setEditingId(null); setForm(emptyForm()); setShowModal(true); };
  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({ code: p.code, name: p.name, category: p.category, price: p.price, stock: p.stock, emoji: p.emoji, image: p.image, description: p.description });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.code || !form.name) return;
    setSaving(true);
    if (editingId) {
      await store.updateProduct({ id: editingId, ...form });
    } else {
      await store.addProduct(form);
    }
    await refresh();
    setSaving(false);
    setShowModal(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await store.deleteProduct(deleteId);
    await refresh();
    setDeleteId(null);
  };

  const cats = ["Todos", ...Array.from(new Set(products.map(p => p.category)))];
  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "Todos" || p.category === catFilter;
    return matchSearch && matchCat;
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Productos</h1>
            <p className="text-gray-500 text-sm">{products.length} productos en catálogo</p>
          </div>
          <button onClick={openNew} className="gradient-bg text-white font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition flex items-center gap-2 text-sm">
            <Plus size={16} /> Nuevo Producto
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre o código..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 bg-white text-gray-800 text-sm" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {cats.map(cat => (
              <button key={cat} onClick={() => setCatFilter(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${catFilter === cat ? "gradient-bg text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-blue-50"}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filtered.map(p => (
            <div key={p.id} className="bg-white rounded-2xl shadow-sm overflow-hidden card-hover">
              <div className="relative h-36 sm:h-44 bg-gray-100">
                {!imgErrors[p.id] ? (
                  <Image src={p.image} alt={p.name} fill className="object-cover"
                    onError={() => setImgErrors(prev => ({ ...prev, [p.id]: true }))}
                    sizes="(max-width: 640px) 50vw, 25vw" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">{p.emoji}</div>
                )}
                <span className="absolute top-2 right-2 bg-white/90 text-gray-500 text-xs font-mono px-1.5 py-0.5 rounded shadow">{p.code}</span>
              </div>
              <div className="p-3 sm:p-4">
                <span className="text-xs text-blue-600 font-semibold">{p.category}</span>
                <h3 className="font-bold text-gray-800 mt-0.5 mb-1 text-sm line-clamp-1">{p.name}</h3>
                <p className="text-xs text-gray-400 mb-2 line-clamp-1 hidden sm:block">{p.description}</p>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-base sm:text-lg font-bold text-blue-600">${p.price.toFixed(2)}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${p.stock > 10 ? "bg-green-100 text-green-700" : p.stock > 0 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
                    {p.stock}u
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => openEdit(p)} className="flex-1 flex items-center justify-center gap-1 bg-blue-50 text-blue-700 font-semibold py-1.5 rounded-xl text-xs hover:bg-blue-100 transition">
                    <Pencil size={12} /> Editar
                  </button>
                  <button onClick={() => setDeleteId(p.id)} className="flex-1 flex items-center justify-center gap-1 bg-red-50 text-red-600 font-semibold py-1.5 rounded-xl text-xs hover:bg-red-100 transition">
                    <Trash2 size={12} /> Borrar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Package size={48} className="mx-auto mb-4 opacity-40" />
            <p className="font-medium">No se encontraron productos</p>
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 sm:p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-5">{editingId ? "Editar Producto" : "Nuevo Producto"}</h2>
              <div className="space-y-3">
                {form.image && (
                  <div className="relative h-32 rounded-xl overflow-hidden bg-gray-100">
                    <Image src={form.image} alt="preview" fill className="object-cover" sizes="100vw" />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">URL de imagen</label>
                  <input value={form.image} onChange={e => setForm({...form, image: e.target.value})} placeholder="https://..." className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Código *</label>
                    <input value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="PRD001" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Categoría</label>
                    <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm">
                      {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nombre *</label>
                  <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nombre del producto" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Precio ($)</label>
                    <input type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({...form, price: parseFloat(e.target.value) || 0})} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Stock</label>
                    <input type="number" min="0" value={form.stock} onChange={e => setForm({...form, stock: parseInt(e.target.value) || 0})} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Descripción</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 resize-none text-sm" />
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowModal(false)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition text-sm">Cancelar</button>
                <button onClick={handleSave} disabled={saving} className="flex-1 gradient-bg text-white font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60 text-sm">
                  {saving ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl p-7 max-w-sm w-full text-center">
            <Trash2 size={36} className="mx-auto mb-4 text-red-400" />
            <h3 className="text-lg font-bold text-gray-800 mb-2">¿Eliminar producto?</h3>
            <p className="text-gray-500 text-sm mb-6">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition text-sm">Cancelar</button>
              <button onClick={handleDelete} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl hover:bg-red-600 transition text-sm">Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
