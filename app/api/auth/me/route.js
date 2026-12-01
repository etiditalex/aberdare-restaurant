import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  return NextResponse.json(admin);
}
