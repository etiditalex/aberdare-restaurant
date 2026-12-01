import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/session";
import { createAuthUser, listAuthUsers, supabaseAuthOn } from "@/lib/supabase-auth";

export const runtime = "nodejs";

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!supabaseAuthOn()) return NextResponse.json({ auth: "local", users: [] });
  try {
    const users = await listAuthUsers();
    return NextResponse.json({ auth: "supabase", users });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 502 });
  }
}

export async function POST(request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!supabaseAuthOn()) {
    return NextResponse.json({
      error: "Connect Supabase Auth before adding logins. Create the first admin under Authentication, Users.",
    }, { status: 503 });
  }
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const name = String(body.name || "").trim();
  if (!validEmail(email)) {
    return NextResponse.json({ error: "Enter an email address. That email is the username." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Use a password of at least 8 characters." }, { status: 400 });
  }
  try {
    const user = await createAuthUser({ email, password, name });
    return NextResponse.json({ user });
  } catch (error) {
    const taken = /already|registered|exists/i.test(error.message);
    return NextResponse.json({
      error: taken ? "That email already has a login." : "The login could not be created.",
    }, { status: taken ? 409 : 400 });
  }
}
