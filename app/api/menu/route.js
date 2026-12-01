import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { createMenuItem, getMenuSections } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const sections = await getMenuSections();
  return NextResponse.json({ sections });
}

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = await request.json();
  if (!body.name || !body.price) {
    return NextResponse.json({ error: "Name and price are required." }, { status: 400 });
  }
  const item = await createMenuItem(body);
  return NextResponse.json(item);
}
