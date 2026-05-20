import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const users = db.getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 });
  return NextResponse.json({ id: user.id, name: user.nombre, email: user.email, role: user.rol });
}
