"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, Package, ClipboardList, Users, ShoppingCart, LogOut } from "lucide-react";
import { store } from "@/lib/store";
import { User } from "@/lib/data";

interface NavbarProps {
  user: User;
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    store.logout();
    router.push("/");
  };

  const adminLinks = [
    { href: "/admin", label: "Panel", icon: <LayoutDashboard size={16} /> },
    { href: "/admin/productos", label: "Productos", icon: <Package size={16} /> },
    { href: "/admin/pedidos", label: "Pedidos", icon: <ClipboardList size={16} /> },
    { href: "/admin/clientes", label: "Clientes", icon: <Users size={16} /> },
  ];

  const sellerLinks = [
    { href: "/vendedor", label: "Nuevo Pedido", icon: <ShoppingCart size={16} /> },
    { href: "/vendedor/mis-pedidos", label: "Mis Pedidos", icon: <ClipboardList size={16} /> },
  ];

  const links = user.role === "admin" ? adminLinks : sellerLinks;

  return (
    <nav className="gradient-bg shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link href={user.role === "admin" ? "/admin" : "/vendedor"} className="flex items-center gap-2">
              <span className="text-white font-black text-xl tracking-tight">Demo</span>
            </Link>
            <div className="flex gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition select-none ${
                    pathname === link.href
                      ? "bg-white/25 text-white"
                      : "text-blue-100 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <span>{link.icon}</span>
                  <span className="hidden sm:block">{link.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-white text-sm font-semibold">{user.name}</p>
              <p className="text-blue-200 text-xs">{user.role === "admin" ? "Administrador" : "Vendedor"}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-white/20 hover:bg-white/30 text-white text-sm font-medium px-3 py-2 rounded-lg transition flex items-center gap-1.5"
            >
              <LogOut size={15} /> <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
