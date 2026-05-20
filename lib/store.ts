"use client";
import { User, Product, Client, Order } from "./data";

const userKey = "currentUser";

const saveUser = (u: User | null) => {
  if (typeof window === "undefined") return;
  if (u) localStorage.setItem(userKey, JSON.stringify(u));
  else localStorage.removeItem(userKey);
};

export const store = {
  getCurrentUser: (): User | null => {
    if (typeof window === "undefined") return null;
    const s = localStorage.getItem(userKey);
    return s ? JSON.parse(s) : null;
  },

  login: async (email: string, password: string): Promise<User | null> => {
    const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (!res.ok) return null;
    const user = await res.json() as User;
    saveUser(user);
    return user;
  },

  logout: () => saveUser(null),

  getProducts: async (): Promise<Product[]> => {
    const res = await fetch("/api/products");
    return res.json();
  },

  addProduct: async (p: Omit<Product, "id">) => {
    await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
  },

  updateProduct: async (p: Product) => {
    await fetch("/api/products", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
  },

  deleteProduct: async (id: string) => {
    await fetch("/api/products", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
  },

  getClients: async (): Promise<Client[]> => {
    const res = await fetch("/api/clients");
    return res.json();
  },

  addClient: async (c: Omit<Client, "payments"> & { payments?: Client["payments"] }) => {
    await fetch("/api/clients", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
  },

  addPayment: async (clientId: string, amount: number, note: string) => {
    await fetch("/api/clients", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "payment", clientId, amount, note }) });
  },

  getOrders: async (): Promise<Order[]> => {
    const res = await fetch("/api/orders");
    return res.json();
  },

  addOrder: async (order: Omit<Order, "id"> & { id?: string }) => {
    await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
  },
};
