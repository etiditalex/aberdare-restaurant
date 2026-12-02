import { NextResponse } from "next/server";
import { createInquiry, getAdminState } from "@/lib/store";
import { currentAdmin } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const state = await getAdminState();
  return NextResponse.json({ inquiries: state.inquiries });
}

function saveError(error) {
  const raw = String(error?.message || error?.code || "").replace(/\s+/g, " ").trim();
  if (/row-level security|Invalid API key|PGRST301|Expected 3 parts in JWT|Invalid JWT/i.test(raw)) {
    return "The database refused the message. On Vercel, SUPABASE_SERVICE_ROLE_KEY must be the sb_secret_ key.";
  }
  if (/schema cache|does not exist|PGRST205|Could not find the table/i.test(raw)) {
    return "The inquiries table is missing. Run supabase/schema.sql in the Supabase SQL editor.";
  }
  if (/EROFS|EPERM|read-only|ENOENT/i.test(raw)) {
    return "Supabase is not connected on the server, so the message could not be stored.";
  }
  if (!raw || raw.startsWith("<")) return "The message could not be saved. Please call the restaurant.";
  return raw.slice(0, 240);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.customerName || "").trim();
    if (!name) return NextResponse.json({ error: "A name is required." }, { status: 400 });
    const item = await createInquiry({
      kind: body.kind === "reservation" ? "reservation" : "contact",
      customerName: name,
      email: body.email,
      phone: body.phone,
      subject: body.subject,
      message: body.message,
      guests: body.guests,
      visitDate: body.visitDate,
      visitTime: body.visitTime,
      paymentType: body.paymentType,
    });
    return NextResponse.json({ ok: true, id: item.id });
  } catch (error) {
    console.error("inquiry save failed", error);
    return NextResponse.json({ error: saveError(error) }, { status: 500 });
  }
}
