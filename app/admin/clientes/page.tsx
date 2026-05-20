"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, UserPlus } from "lucide-react";
import { store } from "@/lib/store";
import { User, Client } from "@/lib/data";
import Navbar from "@/components/Navbar";

export default function ClientesPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [selected, setSelected] = useState<Client | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [showNewClient, setShowNewClient] = useState(false);
  const [newClient, setNewClient] = useState({ name: "", phone: "", totalDebt: 0 });
  const [search, setSearch] = useState("");

  useEffect(() => {
    const u = store.getCurrentUser();
    if (!u || u.role !== "admin") { router.push("/"); return; }
    setUser(u);
    store.getClients().then(setClients);
  }, [router]);

  const refresh = async () => {
    const updated = await store.getClients();
    setClients(updated);
    if (selected) setSelected(updated.find(c => c.id === selected.id) || null);
  };

  const handlePayment = async () => {
    const amount = parseFloat(paymentAmount);
    if (!selected || isNaN(amount) || amount <= 0) return;
    await store.addPayment(selected.id, amount, paymentNote || "Abono");
    setPaymentAmount("");
    setPaymentNote("");
    refresh();
  };

  const handleAddClient = async () => {
    if (!newClient.name || !newClient.phone) return;
    await store.addClient({ id: `c${Date.now()}`, name: newClient.name, phone: newClient.phone, totalDebt: newClient.totalDebt, payments: [] });
    setNewClient({ name: "", phone: "", totalDebt: 0 });
    setShowNewClient(false);
    refresh();
  };

  if (!user) return null;

  const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search));
  const totalDebt = clients.reduce((sum, c) => sum + c.totalDebt, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Clientes</h1>
            <p className="text-gray-500 text-sm mt-1">Total en créditos: <span className="font-bold text-red-500">${totalDebt.toFixed(2)}</span></p>
          </div>
          <button onClick={() => setShowNewClient(true)} className="gradient-bg text-white font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition flex items-center gap-2 text-sm">
            <UserPlus size={16} /> Nuevo Cliente
          </button>
        </div>

        <div className="relative mb-5 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o teléfono..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 bg-white text-gray-800 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(client => (
            <div
              key={client.id}
              onClick={() => setSelected(client)}
              className="bg-white rounded-2xl shadow-sm p-5 card-hover cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-lg">
                  {client.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{client.name}</h3>
                  <p className="text-sm text-gray-500">{client.phone}</p>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-400">Deuda actual</p>
                  <p className={`text-xl font-bold ${client.totalDebt > 0 ? "text-red-500" : "text-green-500"}`}>
                    ${client.totalDebt.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Pagos realizados</p>
                  <p className="text-sm font-semibold text-gray-600">{client.payments.length}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Client detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 sm:p-6">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-lg">
                    {selected.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">{selected.name}</h2>
                    <p className="text-gray-500 text-sm">{selected.phone}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
              </div>

              {/* Debt summary */}
              <div className={`rounded-2xl p-4 mb-6 ${selected.totalDebt > 0 ? "bg-red-50" : "bg-green-50"}`}>
                <p className="text-sm font-semibold text-gray-600 mb-1">Deuda actual</p>
                <p className={`text-3xl font-bold ${selected.totalDebt > 0 ? "text-red-500" : "text-green-500"}`}>
                  ${selected.totalDebt.toFixed(2)}
                </p>
              </div>

              {/* Register payment */}
              {selected.totalDebt > 0 && (
                <div className="bg-gray-50 rounded-2xl p-4 mb-6">
                  <h3 className="font-bold text-gray-700 mb-3">Registrar Abono</h3>
                  <div className="space-y-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={selected.totalDebt}
                      value={paymentAmount}
                      onChange={e => setPaymentAmount(e.target.value)}
                      placeholder={`Monto (máx. $${selected.totalDebt.toFixed(2)})`}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 bg-white"
                    />
                    <input
                      type="text"
                      value={paymentNote}
                      onChange={e => setPaymentNote(e.target.value)}
                      placeholder="Nota (opcional)"
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800 bg-white"
                    />
                    <button onClick={handlePayment} className="w-full gradient-bg text-white font-bold py-2.5 rounded-xl hover:opacity-90 transition">
                      Registrar Pago
                    </button>
                  </div>
                </div>
              )}

              {/* Payment history */}
              <h3 className="font-bold text-gray-700 mb-3">Historial de Pagos</h3>
              {selected.payments.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">Sin pagos registrados</p>
              ) : (
                <div className="space-y-2">
                  {selected.payments.map(pay => (
                    <div key={pay.id} className="flex justify-between items-center py-2 border-b border-gray-50">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{pay.note}</p>
                        <p className="text-xs text-gray-500">{pay.date}</p>
                      </div>
                      <span className="font-bold text-green-600">+${pay.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New client modal */}
      {showNewClient && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-md p-5 sm:p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Nuevo Cliente</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Nombre *</label>
                <input value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} placeholder="Nombre completo" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Teléfono *</label>
                <input value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} placeholder="0991234567" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Deuda inicial ($)</label>
                <input type="number" min="0" step="0.01" value={newClient.totalDebt} onChange={e => setNewClient({...newClient, totalDebt: parseFloat(e.target.value) || 0})} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-gray-800" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowNewClient(false)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition">Cancelar</button>
              <button onClick={handleAddClient} className="flex-1 gradient-bg text-white font-bold py-3 rounded-xl hover:opacity-90 transition">Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
