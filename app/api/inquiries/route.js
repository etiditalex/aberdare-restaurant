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

export async function POST(request) {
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
}
