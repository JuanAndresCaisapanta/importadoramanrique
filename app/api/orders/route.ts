import { NextRequest, NextResponse } from "next/server";
import { db, DBPedido, DBItem, DBClient } from "@/lib/db";

export async function GET() {
  const pedidos = db.getPedidos();
  const items = db.getItems();
  return NextResponse.json(
    pedidos.map(p => ({
      id: p.id, clientId: p.cliente_id, clientName: p.cliente_nombre,
      total: Number(p.total), date: p.fecha, status: p.estado,
      isCredit: p.es_credito === true || (p.es_credito as unknown) === "TRUE" || (p.es_credito as unknown) === 1,
      sellerId: p.vendedor_id, sellerName: p.vendedor_nombre,
      items: items.filter(i => i.pedido_id === p.id).map(i => ({
        productId: i.producto_id, productCode: i.codigo, productName: i.nombre,
        quantity: Number(i.cantidad), price: Number(i.precio),
      })),
    })).sort((a, b) => b.date.localeCompare(a.date))
  );
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const orderId = `ord${Date.now()}`;

  const pedidos = db.getPedidos();
  const itemsAll = db.getItems();

  const newPedido: DBPedido = {
    id: orderId, cliente_id: body.clientId, cliente_nombre: body.clientName,
    total: body.total, fecha: new Date().toISOString().split("T")[0],
    estado: "completado", es_credito: body.isCredit,
    vendedor_id: body.sellerId, vendedor_nombre: body.sellerName,
  };
  pedidos.push(newPedido);

  const newItems: DBItem[] = body.items.map((item: { productId: string; productCode: string; productName: string; quantity: number; price: number }, i: number) => ({
    id: `item${Date.now()}${i}`, pedido_id: orderId,
    producto_id: item.productId, codigo: item.productCode,
    nombre: item.productName, cantidad: item.quantity, precio: item.price,
  }));
  itemsAll.push(...newItems);

  db.savePedidos(pedidos);
  db.saveItems(itemsAll);

  if (body.isCredit) {
    const clients = db.getClients();
    const client = clients.find(c => c.id === body.clientId);
    if (client) {
      client.deuda_total = Number(client.deuda_total) + Number(body.total);
      db.saveClients(clients);
    }
  }

  return NextResponse.json({ ok: true, id: orderId });
}
