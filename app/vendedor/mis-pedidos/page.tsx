"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { store } from "@/lib/store";
import { User, Order } from "@/lib/data";
import Navbar from "@/components/Navbar";

export default function MisPedidosPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    const u = store.getCurrentUser();
    if (!u) { router.push("/"); return; }
    setUser(u);
    store.getOrders().then(allOrders => setOrders(allOrders.filter(o => o.sellerId === u.id)));
  }, [router]);

  if (!user) return null;

  const total = orders.filter(o => o.status === "completado").reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Mis Pedidos</h1>
          <p className="text-gray-500">{orders.length} pedidos · Total vendido: <span className="font-bold text-green-600">${total.toFixed(2)}</span></p>
        </div>

        <div className="space-y-3">
          {orders.map(order => (
            <div
              key={order.id}
              onClick={() => setSelected(order)}
              className="bg-white rounded-2xl shadow-sm p-5 card-hover cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center text-white font-bold text-lg">
                  {order.clientName.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-800">{order.clientName}</p>
                  <p className="text-sm text-gray-500">{order.date} · {order.items.length} productos</p>
                  {order.isCredit && <span className="text-xs text-purple-600 font-medium">💳 Crédito</span>}
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-gray-800">${order.total.toFixed(2)}</p>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  order.status === "completado" ? "bg-green-100 text-green-700" :
                  order.status === "pendiente" ? "bg-amber-100 text-amber-700" :
                  "bg-red-100 text-red-700"
                }`}>
                  {order.status}
                </span>
              </div>
            </div>
          ))}

          {orders.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-5xl mb-4">📋</p>
              <p className="text-lg font-medium">Aún no tienes pedidos</p>
              <p className="text-sm mt-2">Ve a Nuevo Pedido para registrar una venta</p>
            </div>
          )}
        </div>
      </main>

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Pedido {selected.id}</h2>
                  <p className="text-gray-500 text-sm">{selected.date}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <p className="text-sm text-gray-600"><span className="font-semibold">Cliente:</span> {selected.clientName}</p>
                <p className="text-sm text-gray-600"><span className="font-semibold">Pago:</span> {selected.isCredit ? "💳 Crédito" : "💵 Contado"}</p>
              </div>

              <h3 className="font-bold text-gray-700 mb-3">Productos</h3>
              <div className="space-y-2 mb-4">
                {selected.items.map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{item.productName}</p>
                      <p className="text-xs text-gray-500">{item.productCode} · x{item.quantity} · ${item.price.toFixed(2)} c/u</p>
                    </div>
                    <p className="font-semibold text-gray-800">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="font-bold text-gray-800">Total</span>
                <span className="text-xl font-bold text-pink-600">${selected.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
