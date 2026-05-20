"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ShoppingCart, Search, Plus, Minus, CheckCircle } from "lucide-react";
import { store } from "@/lib/store";
import { User, Product, Client, OrderItem } from "@/lib/data";
import Navbar from "@/components/Navbar";

interface CartItem extends OrderItem {
  emoji: string;
  image: string;
}

export default function VendedorPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("Todos");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedClient, setSelectedClient] = useState("");
  const [isCredit, setIsCredit] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");
  const [useNewClient, setUseNewClient] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const u = store.getCurrentUser();
    if (!u) { router.push("/"); return; }
    setUser(u);
    Promise.all([store.getProducts(), store.getClients()]).then(([prods, clts]) => {
      setProducts(prods);
      setClients(clts);
    });
  }, [router]);

  if (!user) return null;

  const cats = ["Todos", ...Array.from(new Set(products.map(p => p.category)))];
  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "Todos" || p.category === catFilter;
    return matchSearch && matchCat;
  });

  const addToCart = (p: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === p.id);
      if (existing) return prev.map(i => i.productId === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { productId: p.id, productCode: p.code, productName: p.name, quantity: 1, price: p.price, emoji: p.emoji, image: p.image }];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) setCart(prev => prev.filter(i => i.productId !== productId));
    else setCart(prev => prev.map(i => i.productId === productId ? { ...i, quantity: qty } : i));
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const handleOrder = async () => {
    if (cart.length === 0) return;

    let clientId = selectedClient;
    let clientName = "";

    if (useNewClient) {
      if (!newClientName || !newClientPhone) return;
      const newId = `c${Date.now()}`;
      await store.addClient({ id: newId, name: newClientName, phone: newClientPhone, totalDebt: isCredit ? cartTotal : 0, payments: [] });
      clientId = newId;
      clientName = newClientName;
    } else {
      const client = clients.find(c => c.id === selectedClient);
      if (!client) return;
      clientName = client.name;
    }

    await store.addOrder({
      id: `ord${Date.now()}`,
      clientId,
      clientName,
      items: cart.map(({ emoji, image, ...item }) => item),
      total: cartTotal,
      date: new Date().toISOString().split("T")[0],
      status: "completado",
      isCredit,
      sellerId: user.id,
      sellerName: user.name,
    });

    setCart([]);
    setSelectedClient("");
    setIsCredit(false);
    setShowCart(false);
    setOrderSuccess(true);
    store.getClients().then(setClients);
    setTimeout(() => setOrderSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Nuevo Pedido</h1>
            <p className="text-gray-500">Hola, {user.name} 👋</p>
          </div>
          <button
            onClick={() => setShowCart(true)}
            className="relative gradient-bg text-white font-bold px-5 py-2.5 rounded-xl hover:opacity-90 transition flex items-center gap-2"
          >
            <ShoppingCart size={18} /> Carrito
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-yellow-400 text-gray-900 text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {orderSuccess && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-2xl px-6 py-4 mb-6 flex items-center gap-3">
            <CheckCircle size={22} className="shrink-0" />
            <p className="font-semibold">¡Pedido registrado con éxito!</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nombre o código (ej: PRD001)..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 bg-white text-gray-800"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {cats.map(cat => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition ${catFilter === cat ? "gradient-bg text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-blue-50"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map(p => {
            const inCart = cart.find(i => i.productId === p.id);
            return (
              <div key={p.id} className="bg-white rounded-2xl shadow-sm overflow-hidden card-hover">
                <div className="relative h-36 bg-gray-100">
                  {!imgErrors[p.id] ? (
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      className="object-cover"
                      onError={() => setImgErrors(prev => ({ ...prev, [p.id]: true }))}
                      sizes="(max-width: 640px) 50vw, 20vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">{p.emoji}</div>
                  )}
                  <span className="absolute top-1.5 right-1.5 bg-white/90 text-gray-500 text-xs font-mono px-1.5 py-0.5 rounded shadow">
                    {p.code}
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-xs text-blue-600 font-semibold">{p.category}</p>
                  <h3 className="font-bold text-gray-800 text-sm mt-0.5 mb-2 line-clamp-2">{p.name}</h3>
                  <p className="font-bold text-blue-600 mb-3">${p.price.toFixed(2)}</p>
                  {inCart ? (
                    <div className="flex items-center justify-between gap-1">
                      <button onClick={() => updateQty(p.id, inCart.quantity - 1)} className="w-8 h-8 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center hover:bg-gray-200 transition">
                        <Minus size={14} />
                      </button>
                      <span className="font-bold text-gray-800 text-sm">{inCart.quantity}</span>
                      <button onClick={() => updateQty(p.id, inCart.quantity + 1)} className="w-8 h-8 rounded-xl gradient-bg text-white flex items-center justify-center hover:opacity-90 transition">
                        <Plus size={14} />
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => addToCart(p)} className="w-full gradient-bg text-white font-semibold py-2 rounded-xl text-sm hover:opacity-90 transition flex items-center justify-center gap-1.5">
                      <Plus size={14} /> Agregar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {showCart && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <ShoppingCart size={20} /> Carrito
                </h2>
                <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
              </div>

              {cart.length === 0 ? (
                <p className="text-center text-gray-400 py-8">El carrito está vacío</p>
              ) : (
                <>
                  <div className="space-y-3 mb-6">
                    {cart.map(item => (
                      <div key={item.productId} className="flex items-center gap-3 py-2 border-b border-gray-50">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                          {!imgErrors[item.productId] ? (
                            <Image src={item.image} alt={item.productName} fill className="object-cover" sizes="48px"
                              onError={() => setImgErrors(prev => ({ ...prev, [item.productId]: true }))} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl">{item.emoji}</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">{item.productName}</p>
                          <p className="text-xs text-gray-500">${item.price.toFixed(2)} c/u</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                            <Minus size={12} />
                          </button>
                          <span className="font-bold text-gray-800 w-5 text-center text-sm">{item.quantity}</span>
                          <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-7 h-7 rounded-lg gradient-bg text-white flex items-center justify-center hover:opacity-90">
                            <Plus size={12} />
                          </button>
                          <span className="font-bold text-gray-800 w-14 text-right text-sm">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 mb-5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-700">Total</span>
                      <span className="text-2xl font-bold text-blue-600">${cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="flex items-center gap-2 mb-3 cursor-pointer">
                      <input type="checkbox" checked={useNewClient} onChange={e => setUseNewClient(e.target.checked)} className="rounded" />
                      <span className="text-sm font-semibold text-gray-700">Cliente nuevo</span>
                    </label>
                    {useNewClient ? (
                      <div className="space-y-2">
                        <input value={newClientName} onChange={e => setNewClientName(e.target.value)} placeholder="Nombre del cliente *" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm" />
                        <input value={newClientPhone} onChange={e => setNewClientPhone(e.target.value)} placeholder="Teléfono *" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm" />
                      </div>
                    ) : (
                      <select value={selectedClient} onChange={e => setSelectedClient(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 text-sm">
                        <option value="">Seleccionar cliente...</option>
                        {clients.map(c => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
                      </select>
                    )}
                  </div>

                  <div className="mb-5">
                    <label className="flex items-center gap-3 cursor-pointer bg-slate-50 rounded-xl px-4 py-3 border border-slate-100"
                      onClick={() => setIsCredit(!isCredit)}>
                      <div className={`w-10 h-6 rounded-full transition-colors ${isCredit ? "bg-blue-500" : "bg-gray-200"} relative shrink-0`}>
                        <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${isCredit ? "translate-x-5" : "translate-x-1"}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-700 text-sm">Venta a crédito</p>
                        <p className="text-xs text-gray-500">El cliente paga después</p>
                      </div>
                    </label>
                  </div>

                  <button onClick={handleOrder} className="w-full gradient-bg text-white font-bold py-4 rounded-2xl hover:opacity-90 transition text-base">
                    Confirmar Pedido
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
