export type Role = "admin" | "seller";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  emoji: string;
  image: string;
  description: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  totalDebt: number;
  payments: Payment[];
}

export interface Payment {
  id: string;
  amount: number;
  date: string;
  note: string;
}

export interface OrderItem {
  productId: string;
  productCode: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  items: OrderItem[];
  total: number;
  date: string;
  status: "pendiente" | "completado" | "cancelado";
  isCredit: boolean;
  sellerId: string;
  sellerName: string;
}

export const USERS: User[] = [
  { id: "1", name: "Administrador", email: "admin@demo.com", password: "admin123", role: "admin" },
  { id: "2", name: "María García", email: "maria@demo.com", password: "vendedor123", role: "seller" },
  { id: "3", name: "Luis Torres", email: "luis@demo.com", password: "vendedor123", role: "seller" },
];

export const PRODUCTS: Product[] = [
  { id: "p001", code: "PRD001", name: "Producto A", category: "Categoría 1", price: 12.50, stock: 45, emoji: "📦", image: "https://picsum.photos/seed/prd001/300/300", description: "Descripción del producto A" },
  { id: "p002", code: "PRD002", name: "Producto B", category: "Categoría 1", price: 11.00, stock: 32, emoji: "📦", image: "https://picsum.photos/seed/prd002/300/300", description: "Descripción del producto B" },
  { id: "p003", code: "PRD003", name: "Producto C", category: "Categoría 1", price: 15.00, stock: 28, emoji: "📦", image: "https://picsum.photos/seed/prd003/300/300", description: "Descripción del producto C" },
  { id: "p004", code: "PRD004", name: "Producto D", category: "Categoría 2", price: 18.00, stock: 20, emoji: "🗂️", image: "https://picsum.photos/seed/prd004/300/300", description: "Descripción del producto D" },
  { id: "p005", code: "PRD005", name: "Producto E", category: "Categoría 2", price: 22.00, stock: 15, emoji: "🗂️", image: "https://picsum.photos/seed/prd005/300/300", description: "Descripción del producto E" },
  { id: "p006", code: "PRD006", name: "Producto F", category: "Categoría 2", price: 19.00, stock: 12, emoji: "🗂️", image: "https://picsum.photos/seed/prd006/300/300", description: "Descripción del producto F" },
  { id: "p007", code: "PRD007", name: "Producto G", category: "Categoría 3", price: 9.50, stock: 50, emoji: "🏷️", image: "https://picsum.photos/seed/prd007/300/300", description: "Descripción del producto G" },
  { id: "p008", code: "PRD008", name: "Producto H", category: "Categoría 3", price: 7.00, stock: 40, emoji: "🏷️", image: "https://picsum.photos/seed/prd008/300/300", description: "Descripción del producto H" },
  { id: "p009", code: "PRD009", name: "Producto I", category: "Categoría 3", price: 13.00, stock: 25, emoji: "🏷️", image: "https://picsum.photos/seed/prd009/300/300", description: "Descripción del producto I" },
  { id: "p010", code: "PRD010", name: "Producto J", category: "Categoría 4", price: 25.00, stock: 18, emoji: "⭐", image: "https://picsum.photos/seed/prd010/300/300", description: "Descripción del producto J" },
  { id: "p011", code: "PRD011", name: "Producto K", category: "Categoría 4", price: 30.00, stock: 22, emoji: "⭐", image: "https://picsum.photos/seed/prd011/300/300", description: "Descripción del producto K" },
  { id: "p012", code: "PRD012", name: "Producto L", category: "Categoría 4", price: 17.00, stock: 30, emoji: "⭐", image: "https://picsum.photos/seed/prd012/300/300", description: "Descripción del producto L" },
];

export const CLIENTS: Client[] = [
  {
    id: "c001", name: "Ana Martínez", phone: "0991234567", totalDebt: 800,
    payments: [
      { id: "pay1", amount: 200, date: "2026-05-10", note: "Abono inicial" },
    ],
  },
  {
    id: "c002", name: "Carmen López", phone: "0987654321", totalDebt: 0,
    payments: [],
  },
  {
    id: "c003", name: "Rosa Pérez", phone: "0976543210", totalDebt: 350,
    payments: [
      { id: "pay2", amount: 150, date: "2026-05-15", note: "Abono parcial" },
    ],
  },
  {
    id: "c004", name: "Sofía Ramírez", phone: "0965432109", totalDebt: 0,
    payments: [],
  },
];

export const ORDERS: Order[] = [
  {
    id: "ord001", clientId: "c002", clientName: "Carmen López",
    items: [
      { productId: "p001", productCode: "PRD001", productName: "Producto A", quantity: 2, price: 12.50 },
      { productId: "p007", productCode: "PRD007", productName: "Producto G", quantity: 1, price: 9.50 },
    ],
    total: 34.50, date: "2026-05-17", status: "completado", isCredit: false,
    sellerId: "2", sellerName: "María García",
  },
  {
    id: "ord002", clientId: "c001", clientName: "Ana Martínez",
    items: [
      { productId: "p004", productCode: "PRD004", productName: "Producto D", quantity: 1, price: 18.00 },
      { productId: "p010", productCode: "PRD010", productName: "Producto J", quantity: 1, price: 22.00 },
    ],
    total: 1000, date: "2026-05-12", status: "pendiente", isCredit: true,
    sellerId: "3", sellerName: "Luis Torres",
  },
  {
    id: "ord003", clientId: "c004", clientName: "Sofía Ramírez",
    items: [
      { productId: "p002", productCode: "PRD002", productName: "Producto B", quantity: 3, price: 11.00 },
      { productId: "p009", productCode: "PRD009", productName: "Producto I", quantity: 1, price: 13.00 },
    ],
    total: 46.00, date: "2026-05-18", status: "completado", isCredit: false,
    sellerId: "2", sellerName: "María García",
  },
];
