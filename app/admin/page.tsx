"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, ClipboardList, Clock, CreditCard } from "lucide-react";
import { store } from "@/lib/store";
import { User, Product, Order, Client } from "@/lib/data";
import Navbar from "@/components/Navbar";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    const u = store.getCurrentUser();
    if (!u || u.role !== "admin") { router.push("/"); return; }
    setUser(u);
    Promise.all([store.getProducts(), store.getOrders(), store.getClients()])
      .then(([p, o, c]) => { setProducts(p); setOrders(o); setClients(c); });
  }, [router]);

  if (!user) return null;

  const totalDebt = clients.reduce((sum, c) => sum + c.totalDebt, 0);
  const pendingOrders = orders.filter(o => o.status === "pendiente").length;
  const today = new Date().toISOString().split("T")[0];
  const recentOrders = orders.slice(0, 5);

  const stats = [
    { label: "Productos", value: products.length, icon: <Package size={22} />, color: "from-blue-500 to-blue-700", sub: "en catálogo" },
    { label: "Pedidos hoy", value: orders.filter(o => o.date === today).length, icon: <ClipboardList size={22} />, color: "from-indigo-500 to-indigo-700", sub: "realizados hoy" },
    { label: "Pendientes", value: pendingOrders, icon: <Clock size={22} />, color: "from-amber-500 to-orange-600", sub: "por completar" },
    { label: "Créditos", value: `$${totalDebt.toFixed(2)}`, icon: <CreditCard size={22} />, color: "from-emerald-500 to-teal-600", sub: "por cobrar" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Panel de Administración</h1>
          <p className="text-gray-500 text-sm mt-1">Bienvenido de vuelta, {user.name}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className={`bg-linear-to-br ${stat.color} rounded-2xl p-4 sm:p-5 text-white shadow-lg`}>
              <div className="mb-3 opacity-90">{stat.icon}</div>
              <div className="text-xl sm:text-2xl font-bold">{stat.value}</div>
              <div className="text-xs sm:text-sm font-semibold opacity-90 mt-0.5">{stat.label}</div>
              <div className="text-xs opacity-70 mt-1 hidden sm:block">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6">
            <h2 className="text-base sm:text-lg font-bold text-gray-800 mb-4">Últimos Pedidos</h2>
            <div className="space-y-0">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <div className="min-w-0 flex-1 mr-3">
                    <p className="font-semibold text-gray-800 text-sm truncate">{order.clientName}</p>
                    <p className="text-xs text-gray-400">{order.date} · {order.sellerName}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-800 text-sm">${order.total.toFixed(2)}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      order.status === "completado" ? "bg-green-100 text-green-700" :
                      order.status === "pendiente" ? "bg-amber-100 text-amber-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {order.isCredit ? "💳 " : ""}{order.status}
                    </span>
                  </div>
                </div>
              ))}
              {recentOrders.length === 0 && <p className="text-gray-400 text-sm text-center py-4">Sin pedidos aún</p>}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6">
            <h2 className="text-base sm:text-lg font-bold text-gray-800 mb-4">Clientes con Crédito</h2>
            <div className="space-y-0">
              {clients.filter(c => c.totalDebt > 0).map((client) => (
                <div key={client.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {client.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{client.name}</p>
                      <p className="text-xs text-gray-400">{client.phone}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="font-bold text-red-500 text-sm">${client.totalDebt.toFixed(2)}</p>
                    <p className="text-xs text-gray-400">debe</p>
                  </div>
                </div>
              ))}
              {clients.filter(c => c.totalDebt > 0).length === 0 && (
                <p className="text-gray-400 text-sm text-center py-4">Sin créditos pendientes</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
