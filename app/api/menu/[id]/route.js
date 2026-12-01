import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { deleteMenuItem, updateMenuItem } from "@/lib/store";

export const runtime = "nodejs";

export async function PATCH(request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const item = await updateMenuItem(id, body);
  if (!item) return NextResponse.json({ error: "Dish not found." }, { status: 404 });
  return NextResponse.json(item);
}

export async function DELETE(_request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await params;
  await deleteMenuItem(id);
  return NextResponse.json({ ok: true });
}
