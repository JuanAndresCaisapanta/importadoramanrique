import { NextRequest, NextResponse } from "next/server";
import { db, DBProduct } from "@/lib/db";

export async function GET() {
  const products = db.getProducts();
  return NextResponse.json(products.map(p => ({
    id: p.id, code: p.codigo, name: p.nombre, category: p.categoria,
    price: Number(p.precio), stock: Number(p.stock), emoji: p.emoji,
    image: p.imagen, description: p.descripcion,
  })));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const products = db.getProducts();
  const newProduct: DBProduct = {
    id: `p${Date.now()}`, codigo: body.code, nombre: body.name,
    categoria: body.category, precio: body.price, stock: body.stock,
    emoji: body.emoji, imagen: body.image, descripcion: body.description,
  };
  products.push(newProduct);
  db.saveProducts(products);
  return NextResponse.json({ ok: true, id: newProduct.id });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const products = db.getProducts();
  const idx = products.findIndex(p => p.id === body.id);
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
  products[idx] = { id: body.id, codigo: body.code, nombre: body.name, categoria: body.category, precio: body.price, stock: body.stock, emoji: body.emoji, imagen: body.image, descripcion: body.description };
  db.saveProducts(products);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const products = db.getProducts().filter(p => p.id !== id);
  db.saveProducts(products);
  return NextResponse.json({ ok: true });
}
