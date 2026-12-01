import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { createStaff, getAdminState } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const state = await getAdminState();
  return NextResponse.json({ staff: state.staff });
}

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = await request.json();
  if (!body.name) return NextResponse.json({ error: "A name is required." }, { status: 400 });
  const item = await createStaff(body);
  return NextResponse.json(item);
}
