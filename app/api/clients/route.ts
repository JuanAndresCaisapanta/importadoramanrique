import { NextRequest, NextResponse } from "next/server";
import { db, DBClient, DBPago } from "@/lib/db";

export async function GET() {
  const clients = db.getClients();
  const pagos = db.getPagos();
  return NextResponse.json(clients.map(c => ({
    id: c.id, name: c.nombre, phone: c.telefono, totalDebt: Number(c.deuda_total),
    payments: pagos.filter(p => p.cliente_id === c.id).map(p => ({
      id: p.id, amount: Number(p.monto), date: p.fecha, note: p.nota,
    })),
  })));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const clients = db.getClients();
  const newClient: DBClient = { id: `c${Date.now()}`, nombre: body.name, telefono: body.phone, deuda_total: body.totalDebt || 0 };
  clients.push(newClient);
  db.saveClients(clients);
  return NextResponse.json({ ok: true, id: newClient.id });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  if (body.action === "payment") {
    const clients = db.getClients();
    const pagos = db.getPagos();
    const client = clients.find(c => c.id === body.clientId);
    if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
    client.deuda_total = Math.max(0, Number(client.deuda_total) - Number(body.amount));
    pagos.push({ id: `pay${Date.now()}`, cliente_id: body.clientId, monto: body.amount, fecha: new Date().toISOString().split("T")[0], nota: body.note || "Abono" });
    db.saveClients(clients);
    db.savePagos(pagos);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
