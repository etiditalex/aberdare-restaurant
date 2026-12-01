import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { getAdminState } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const state = await getAdminState();
  return NextResponse.json({ ...state, admin });
}
