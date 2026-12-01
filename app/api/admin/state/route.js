import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { getAdminState } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [admin, state] = await Promise.all([currentAdmin(), getAdminState()]);
    if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    return NextResponse.json({ ...state, admin });
  } catch (error) {
    const raw = String(error?.message || "The desk could not load.").replace(/\s+/g, " ").trim();
    return NextResponse.json({ error: raw.startsWith("<") ? "The desk could not load." : raw.slice(0, 220) }, { status: 500 });
  }
}
