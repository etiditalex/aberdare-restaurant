import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { saveSettings } from "@/lib/store";

export const runtime = "nodejs";

export async function PATCH(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = await request.json();
  await saveSettings(body);
  return NextResponse.json({ ok: true });
}
