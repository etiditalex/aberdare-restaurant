import { NextResponse } from "next/server";
import { login } from "@/lib/store";
import { sessionCookie } from "@/lib/session";
import { signInWithPassword, supabaseAuthOn } from "@/lib/supabase-auth";

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json();
  const email = String(body.email || "").trim();
  const password = String(body.password || "");
  if (supabaseAuthOn()) {
    const result = await signInWithPassword(email, password);
    if (!result) {
      return NextResponse.json({ error: "Those details do not match an admin account." }, { status: 401 });
    }
    const response = NextResponse.json({ name: result.name, email: result.email });
    const access = sessionCookie("aberdare_admin", result.accessToken);
    const refresh = sessionCookie("aberdare_refresh", result.refreshToken);
    response.cookies.set(access.name, access.value, access.options);
    response.cookies.set(refresh.name, refresh.value, refresh.options);
    return response;
  }
  const result = await login(email, password);
  if (!result) {
    return NextResponse.json({ error: "Those details do not match an admin account." }, { status: 401 });
  }
  const response = NextResponse.json({ name: result.name, email: result.email });
  const cookie = sessionCookie("aberdare_admin", result.token);
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
