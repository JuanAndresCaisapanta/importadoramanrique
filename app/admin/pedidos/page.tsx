"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Eye, CreditCard } from "lucide-react";
import { store } from "@/lib/store";
import { User, Order } from "@/lib/data";
import Navbar from "@/components/Navbar";

export default function PedidosPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    const u = store.getCurrentUser();
    if (!u || u.role !== "admin") { router.push("/"); return; }
    setUser(u);
    store.getOrders().then(setOrders);
  }, [router]);

  if (!user) return null;

  const statusOptions = ["Todos", "pendiente", "completado", "cancelado"];
  const filtered = orders.filter(o => {
    const matchSearch = o.clientName.toLowerCase().includes(search.toLowerCase()) || o.id.includes(search);
    const matchStatus = statusFilter === "Todos" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = orders.filter(o => o.status === "completado").reduce((sum, o) => sum + o.total, 0);

  const statusClass = (s: string) =>
    s === "completado" ? "bg-green-100 text-green-700" :
    s === "pendiente" ? "bg-amber-100 text-amber-700" :
    "bg-red-100 text-red-700";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Pedidos</h1>
          <p className="text-gray-500 text-sm mt-1">{orders.length} pedidos · Ingresos: <span className="font-bold text-green-600">${totalRevenue.toFixed(2)}</span></p>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 mb-5">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por cliente o ID..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 bg-white text-gray-800 text-sm"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {statusOptions.map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${statusFilter === s ? "gradient-bg text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-blue-50"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile: cards */}
        <div className="flex flex-col gap-3 sm:hidden">
          {filtered.map(order => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold text-gray-800">{order.clientName}</p>
                  <p className="text-xs text-gray-400 font-mono">{order.id}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusClass(order.status)}`}>{order.status}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="text-xs text-gray-500 space-y-0.5">
                  <p>{order.date} · {order.sellerName}</p>
                  {order.isCredit && <span className="text-blue-600 font-medium flex items-center gap-1"><CreditCard size={11} /> Crédito</span>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-800">${order.total.toFixed(2)}</span>
                  <button onClick={() => setSelected(order)} className="gradient-bg text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1">
                    <Eye size={12} /> Ver
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: table */}
        <div className="hidden sm:block bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">ID</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Cliente</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Vendedor</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Total</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                <th className="px-5 py-4"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                  <td className="px-5 py-4 text-xs font-mono text-gray-400">{order.id}</td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800 text-sm">{order.clientName}</p>
                    {order.isCredit && <span className="text-xs text-blue-600 font-medium flex items-center gap-1"><CreditCard size={10} /> Crédito</span>}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{order.sellerName}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{order.date}</td>
                  <td className="px-5 py-4 font-bold text-gray-800">${order.total.toFixed(2)}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusClass(order.status)}`}>{order.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => setSelected(order)} className="text-blue-600 text-sm font-medium hover:text-blue-800 flex items-center gap-1">
                      <Eye size={14} /> Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-3">📋</p>
              <p>No se encontraron pedidos</p>
            </div>
          )}
        </div>

        {filtered.length === 0 && (
          <div className="sm:hidden text-center py-12 text-gray-400">
            <p className="text-4xl mb-3">📋</p>
            <p>No se encontraron pedidos</p>
          </div>
        )}
      </main>

      {/* Order detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 sm:p-6">
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">Pedido {selected.id}</h2>
                  <p className="text-gray-500 text-sm">{selected.date}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none w-8 h-8 flex items-center justify-center">×</button>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-1">
                <p className="text-sm text-gray-600"><span className="font-semibold">Cliente:</span> {selected.clientName}</p>
                <p className="text-sm text-gray-600"><span className="font-semibold">Vendedor:</span> {selected.sellerName}</p>
                <p className="text-sm text-gray-600"><span className="font-semibold">Pago:</span> {selected.isCredit ? "💳 Crédito" : "💵 Contado"}</p>
              </div>
              <h3 className="font-bold text-gray-700 mb-3 text-sm">Productos</h3>
              <div className="space-y-2 mb-4">
                {selected.items.map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{item.productName}</p>
                      <p className="text-xs text-gray-500">{item.productCode} · x{item.quantity}</p>
                    </div>
                    <p className="font-semibold text-gray-800 text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="font-bold text-gray-800">Total</span>
                <span className="text-xl font-bold text-blue-600">${selected.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
