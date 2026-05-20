import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";

const DB_PATH = path.join(process.cwd(), "data/database.xlsx");

function readWB(): XLSX.WorkBook {
  const buffer = fs.readFileSync(DB_PATH);
  return XLSX.read(buffer, { type: "buffer" });
}

function writeWB(wb: XLSX.WorkBook) {
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  fs.writeFileSync(DB_PATH, buffer);
}

function getSheet<T>(wb: XLSX.WorkBook, name: string): T[] {
  const ws = wb.Sheets[name];
  if (!ws) return [];
  return XLSX.utils.sheet_to_json<T>(ws);
}

function setSheet<T>(wb: XLSX.WorkBook, name: string, data: T[]) {
  wb.Sheets[name] = XLSX.utils.json_to_sheet(data);
  if (!wb.SheetNames.includes(name)) wb.SheetNames.push(name);
}

export interface DBUser { id: string; nombre: string; email: string; password: string; rol: string; }
export interface DBProduct { id: string; codigo: string; nombre: string; categoria: string; precio: number; stock: number; emoji: string; imagen: string; descripcion: string; }
export interface DBClient { id: string; nombre: string; telefono: string; deuda_total: number; }
export interface DBPago { id: string; cliente_id: string; monto: number; fecha: string; nota: string; }
export interface DBPedido { id: string; cliente_id: string; cliente_nombre: string; total: number; fecha: string; estado: string; es_credito: boolean; vendedor_id: string; vendedor_nombre: string; }
export interface DBItem { id: string; pedido_id: string; producto_id: string; codigo: string; nombre: string; cantidad: number; precio: number; }

export const db = {
  getUsers: (): DBUser[] => getSheet<DBUser>(readWB(), "Usuarios"),
  getProducts: (): DBProduct[] => getSheet<DBProduct>(readWB(), "Productos"),
  getClients: (): DBClient[] => getSheet<DBClient>(readWB(), "Clientes"),
  getPagos: (): DBPago[] => getSheet<DBPago>(readWB(), "Pagos"),
  getPedidos: (): DBPedido[] => getSheet<DBPedido>(readWB(), "Pedidos"),
  getItems: (): DBItem[] => getSheet<DBItem>(readWB(), "Items_Pedido"),

  saveProducts: (data: DBProduct[]) => { const wb = readWB(); setSheet(wb, "Productos", data); writeWB(wb); },
  saveClients: (data: DBClient[]) => { const wb = readWB(); setSheet(wb, "Clientes", data); writeWB(wb); },
  savePagos: (data: DBPago[]) => { const wb = readWB(); setSheet(wb, "Pagos", data); writeWB(wb); },
  savePedidos: (data: DBPedido[]) => { const wb = readWB(); setSheet(wb, "Pedidos", data); writeWB(wb); },
  saveItems: (data: DBItem[]) => { const wb = readWB(); setSheet(wb, "Items_Pedido", data); writeWB(wb); },
};
