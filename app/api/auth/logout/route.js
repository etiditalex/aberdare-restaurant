import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { logout } from "@/lib/store";
import { signOutAuth, supabaseAuthOn } from "@/lib/supabase-auth";

export const runtime = "nodejs";

export async function POST() {
  const jar = await cookies();
  const token = jar.get("aberdare_admin")?.value;
  if (supabaseAuthOn()) {
    await signOutAuth(token);
  } else {
    await logout(token);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set("aberdare_admin", "", { path: "/", maxAge: 0 });
  response.cookies.set("aberdare_refresh", "", { path: "/", maxAge: 0 });
  return response;
}
