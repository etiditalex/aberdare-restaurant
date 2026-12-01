import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { deleteStaff } from "@/lib/store";

export const runtime = "nodejs";

export async function DELETE(_request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await params;
  await deleteStaff(id);
  return NextResponse.json({ ok: true });
}
