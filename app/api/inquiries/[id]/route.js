import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { updateInquiry } from "@/lib/store";

export const runtime = "nodejs";

export async function PATCH(request, { params }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const allowed = {};
  if (body.status) allowed.status = body.status;
  if (body.amount != null) allowed.amount = Number(body.amount) || 0;
  if (body.paymentType) allowed.paymentType = body.paymentType;
  const item = await updateInquiry(id, allowed);
  if (!item) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  return NextResponse.json(item);
}
