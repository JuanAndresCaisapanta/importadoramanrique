import * as XLSX from "xlsx";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "../data/database.xlsx");

const usuarios = [
  { id: "1", nombre: "Administrador", email: "admin@demo.com", password: "admin123", rol: "admin" },
  { id: "2", nombre: "María García", email: "maria@demo.com", password: "vendedor123", rol: "seller" },
  { id: "3", nombre: "Luis Torres", email: "luis@demo.com", password: "vendedor123", rol: "seller" },
];

const productos = [
  { id: "p001", codigo: "PRD001", nombre: "Producto A", categoria: "Categoría 1", precio: 12.50, stock: 45, emoji: "📦", imagen: "https://picsum.photos/seed/prd001/300/300", descripcion: "Descripción del producto A" },
  { id: "p002", codigo: "PRD002", nombre: "Producto B", categoria: "Categoría 1", precio: 11.00, stock: 32, emoji: "📦", imagen: "https://picsum.photos/seed/prd002/300/300", descripcion: "Descripción del producto B" },
  { id: "p003", codigo: "PRD003", nombre: "Producto C", categoria: "Categoría 1", precio: 15.00, stock: 28, emoji: "📦", imagen: "https://picsum.photos/seed/prd003/300/300", descripcion: "Descripción del producto C" },
  { id: "p004", codigo: "PRD004", nombre: "Producto D", categoria: "Categoría 2", precio: 18.00, stock: 20, emoji: "🗂️", imagen: "https://picsum.photos/seed/prd004/300/300", descripcion: "Descripción del producto D" },
  { id: "p005", codigo: "PRD005", nombre: "Producto E", categoria: "Categoría 2", precio: 22.00, stock: 15, emoji: "🗂️", imagen: "https://picsum.photos/seed/prd005/300/300", descripcion: "Descripción del producto E" },
  { id: "p006", codigo: "PRD006", nombre: "Producto F", categoria: "Categoría 2", precio: 19.00, stock: 12, emoji: "🗂️", imagen: "https://picsum.photos/seed/prd006/300/300", descripcion: "Descripción del producto F" },
  { id: "p007", codigo: "PRD007", nombre: "Producto G", categoria: "Categoría 3", precio: 9.50, stock: 50, emoji: "🏷️", imagen: "https://picsum.photos/seed/prd007/300/300", descripcion: "Descripción del producto G" },
  { id: "p008", codigo: "PRD008", nombre: "Producto H", categoria: "Categoría 3", precio: 7.00, stock: 40, emoji: "🏷️", imagen: "https://picsum.photos/seed/prd008/300/300", descripcion: "Descripción del producto H" },
  { id: "p009", codigo: "PRD009", nombre: "Producto I", categoria: "Categoría 3", precio: 13.00, stock: 25, emoji: "🏷️", imagen: "https://picsum.photos/seed/prd009/300/300", descripcion: "Descripción del producto I" },
  { id: "p010", codigo: "PRD010", nombre: "Producto J", categoria: "Categoría 4", precio: 25.00, stock: 18, emoji: "⭐", imagen: "https://picsum.photos/seed/prd010/300/300", descripcion: "Descripción del producto J" },
  { id: "p011", codigo: "PRD011", nombre: "Producto K", categoria: "Categoría 4", precio: 30.00, stock: 22, emoji: "⭐", imagen: "https://picsum.photos/seed/prd011/300/300", descripcion: "Descripción del producto K" },
  { id: "p012", codigo: "PRD012", nombre: "Producto L", categoria: "Categoría 4", precio: 17.00, stock: 30, emoji: "⭐", imagen: "https://picsum.photos/seed/prd012/300/300", descripcion: "Descripción del producto L" },
];

const clientes = [
  { id: "c001", nombre: "Ana Martínez", telefono: "0991234567", deuda_total: 800 },
  { id: "c002", nombre: "Carmen López", telefono: "0987654321", deuda_total: 0 },
  { id: "c003", nombre: "Rosa Pérez", telefono: "0976543210", deuda_total: 350 },
  { id: "c004", nombre: "Sofía Ramírez", telefono: "0965432109", deuda_total: 0 },
];

const pagos = [
  { id: "pay1", cliente_id: "c001", monto: 200, fecha: "2026-05-10", nota: "Abono inicial" },
  { id: "pay2", cliente_id: "c003", monto: 150, fecha: "2026-05-15", nota: "Abono parcial" },
];

const pedidos = [
  { id: "ord001", cliente_id: "c002", cliente_nombre: "Carmen López", total: 34.50, fecha: "2026-05-17", estado: "completado", es_credito: false, vendedor_id: "2", vendedor_nombre: "María García" },
  { id: "ord002", cliente_id: "c001", cliente_nombre: "Ana Martínez", total: 1000, fecha: "2026-05-12", estado: "pendiente", es_credito: true, vendedor_id: "3", vendedor_nombre: "Luis Torres" },
  { id: "ord003", cliente_id: "c004", cliente_nombre: "Sofía Ramírez", total: 46.00, fecha: "2026-05-18", estado: "completado", es_credito: false, vendedor_id: "2", vendedor_nombre: "María García" },
];

const items_pedido = [
  { id: "i1", pedido_id: "ord001", producto_id: "p001", codigo: "PRD001", nombre: "Producto A", cantidad: 2, precio: 12.50 },
  { id: "i2", pedido_id: "ord001", producto_id: "p007", codigo: "PRD007", nombre: "Producto G", cantidad: 1, precio: 9.50 },
  { id: "i3", pedido_id: "ord002", producto_id: "p004", codigo: "PRD004", nombre: "Producto D", cantidad: 1, precio: 18.00 },
  { id: "i4", pedido_id: "ord002", producto_id: "p010", codigo: "PRD010", nombre: "Producto J", cantidad: 1, precio: 22.00 },
  { id: "i5", pedido_id: "ord003", producto_id: "p002", codigo: "PRD002", nombre: "Producto B", cantidad: 3, precio: 11.00 },
  { id: "i6", pedido_id: "ord003", producto_id: "p009", codigo: "PRD009", nombre: "Producto I", cantidad: 1, precio: 13.00 },
];

const wb = XLSX.utils.book_new();

XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(usuarios), "Usuarios");
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(productos), "Productos");
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(clientes), "Clientes");
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pagos), "Pagos");
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pedidos), "Pedidos");
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(items_pedido), "Items_Pedido");

XLSX.writeFile(wb, DB_PATH);
console.log(`✅ Base de datos creada: ${DB_PATH}`);
console.log("   Hojas: Usuarios, Productos, Clientes, Pagos, Pedidos, Items_Pedido");
