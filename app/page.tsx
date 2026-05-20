"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { store } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const user = await store.login(email, password);
    if (user) {
      router.push(user.role === "admin" ? "/admin" : "/vendedor");
    } else {
      setError("Correo o contraseña incorrectos");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-black text-white tracking-tight">Demo</h1>
          <p className="text-blue-200 mt-2 text-sm">Sistema de Pedidos</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-7">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Correo</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition text-gray-800 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition text-gray-800 text-sm"
                required
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-bg text-white font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60 mt-2"
            >
              {loading ? "Ingresando..." : "Ingresar"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Accesos demo</p>
            <div className="space-y-2">
              <button
                onClick={() => { setEmail("admin@demo.com"); setPassword("admin123"); }}
                className="w-full text-left px-3 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 transition text-sm"
              >
                <span className="font-bold text-blue-700">Admin</span>
                <span className="text-gray-500 ml-2 text-xs">admin@demo.com · admin123</span>
              </button>
              <button
                onClick={() => { setEmail("maria@demo.com"); setPassword("vendedor123"); }}
                className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition text-sm"
              >
                <span className="font-bold text-slate-700">Vendedor</span>
                <span className="text-gray-500 ml-2 text-xs">maria@demo.com · vendedor123</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
